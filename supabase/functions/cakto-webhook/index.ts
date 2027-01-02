import { createClient } from "npm:@supabase/supabase-js@2.120.1";

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function getSecretKey() {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function sha256(value: string) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function verifySignature(
  rawBody: string,
  timestamp: string,
  signatureHeader: string,
  secret: string,
) {
  const seconds = Number(timestamp);
  if (!Number.isInteger(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300) {
    return false;
  }

  const signature = signatureHeader
    .split(",")
    .map((part) => part.trim())
    .find((part) => part.startsWith("v1=")) ?? "";
  if (!signature) return false;

  const prefix = new TextEncoder().encode(`${timestamp}.`);
  const body = new TextEncoder().encode(rawBody);
  const message = new Uint8Array(prefix.length + body.length);
  message.set(prefix, 0);
  message.set(body, prefix.length);

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign("HMAC", key, message);
  return constantTimeEqual(signature, `v1=${hex(digest)}`);
}

function isObject(value: unknown): value is Record<string, any> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }

  try {
    const webhookSecret = (Deno.env.get("CAKTO_WEBHOOK_SECRET") ?? "").trim();
    const productId = Deno.env.get("CAKTO_PRODUCT_ID") ?? "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();

    if (!webhookSecret || !productId || !supabaseUrl || !secretKey) {
      return json({ error: "server_not_configured" }, 503);
    }

    const rawBody = await request.text();
    let payload: Record<string, any>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return json({ error: "invalid_json" }, 400);
    }

    const timestamp = request.headers.get("x-cakto-timestamp") ?? "";
    const signature = request.headers.get("x-cakto-signature") ?? "";
    const hasTimestamp = timestamp.length > 0;
    const hasSignature = signature.length > 0;

    // Cakto documents two supported ways to authenticate a delivery:
    // the HMAC signature headers OR the shared secret in the JSON body.
    // Prefer HMAC when it validates, but do not reject a valid body secret
    // merely because the optional signature headers are absent or differ.
    const receivedBodySecret = typeof payload.secret === "string"
      ? payload.secret
      : "";
    const bodySecretPresent = receivedBodySecret.length > 0;
    const bodySecretValid = constantTimeEqual(
      receivedBodySecret,
      webhookSecret,
    );
    const signatureValid = hasTimestamp && hasSignature
      ? await verifySignature(rawBody, timestamp, signature, webhookSecret)
      : false;

    if (!bodySecretValid && !signatureValid) {
      // Diagnostic booleans only: never log the secret, its length, or a hash.
      console.warn("cakto-webhook authentication rejected", {
        bodySecretIsString: typeof payload.secret === "string",
        bodySecretPresent,
        bodySecretMatchesConfigured: bodySecretValid,
        timestampHeaderPresent: hasTimestamp,
        signatureHeaderPresent: hasSignature,
        configuredSecretPresent: webhookSecret.length > 0,
      });
      if (hasTimestamp !== hasSignature) {
        return json({ error: "invalid_signature_headers" }, 401);
      }
      if (hasTimestamp && hasSignature) {
        return json({ error: "invalid_signature" }, 401);
      }
      return json({ error: "invalid_webhook_secret" }, 401);
    }

    const event = String(payload.event ?? "");
    const acceptedEvents = new Set([
      "purchase_approved",
      "purchase_refused",
      "refund",
      "chargeback",
      "pix_gerado",
      "pix_expirado",
      "boleto_gerado",
      "picpay_gerado",
      "openfinance_nubank_gerado",
    ]);
    if (!acceptedEvents.has(event)) {
      return json({ received: true, ignored: true, reason: "event_not_used_for_access" });
    }

    const items = Array.isArray(payload.data)
      ? payload.data
      : isObject(payload.data) ? [payload.data] : [];
    if (items.length === 0) {
      return json({ received: true, ignored: true, reason: "no_order_data" });
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const payloadHash = await sha256(rawBody);
    let processed = 0;
    let ignored = 0;

    for (const item of items) {
      if (!isObject(item) || String(item.product?.id ?? "") !== productId) {
        ignored += 1;
        continue;
      }

      const orderId = String(item.id ?? "");
      const callback = String(item.callback ?? "");
      const email = String(item.customer?.email ?? "").trim().toLowerCase();
      const baseAmount = Number(item.baseAmount);
      const chargedAmount = item.amount == null ? null : Number(item.amount);
      const discount = Number(item.discount ?? 0);
      const currency = String(item.currency ?? "");
      const paymentMethod = String(item.paymentMethod ?? "");
      const orderStatus = String(item.status ?? "");

      // A signed webhook without our callback cannot be tied to a locally
      // initiated purchase, so it must never grant access.
      if (
        !orderId ||
        callback.length < 32 ||
        callback.length > 100 ||
        !email ||
        !Number.isFinite(baseAmount) ||
        !paymentMethod ||
        paymentMethod.length > 64
      ) {
        ignored += 1;
        continue;
      }

      // baseAmount is the configured offer price before discounts and payment
      // fees. The checkout product is fixed at R$ 23,00.
      if (baseAmount !== 23 || currency !== "BRL") {
        ignored += 1;
        continue;
      }

      // A aprovação precisa corresponder ao preço integral da oferta.
      // Não liberamos acesso quando houve desconto ou valor final abaixo de R$ 23.
      if (
        event === "purchase_approved" &&
        (
          chargedAmount === null ||
          !Number.isFinite(chargedAmount) ||
          chargedAmount < 23 ||
          !Number.isFinite(discount) ||
          discount !== 0
        )
      ) {
        ignored += 1;
        continue;
      }

      const eventId = `cakto:${event}:${orderId}:${payloadHash}`;
      const { data, error } = await admin.rpc("process_cakto_order_event", {
        p_event_id: eventId,
        p_event_type: event,
        p_payload_hash: payloadHash,
        p_order_id: orderId,
        p_order_status: orderStatus,
        p_amount: baseAmount,
        p_currency: currency,
        p_payment_method: paymentMethod,
        p_buyer_email: email,
        p_checkout_token_hash: await sha256(callback),
      });

      if (error) {
        if (error.code === "P0002") {
          // Cakto's generic webhook test has no active checkout callback.
          ignored += 1;
          continue;
        }
        console.error(
          "cakto-webhook database processing failed:",
          error.code ?? "database_error",
        );
        return json({ error: "order_event_processing_failed" }, 500);
      }

      processed += 1;
    }

    return json({
      received: true,
      processed,
      ignored,
    });
  } catch (error) {
    console.error(
      "cakto-webhook failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return json({ error: "internal_error" }, 500);
  }
});

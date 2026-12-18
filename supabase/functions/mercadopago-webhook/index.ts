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

async function verifySignature(
  signatureHeader: string,
  requestId: string,
  dataId: string,
  secret: string,
) {
  const parts = Object.fromEntries(signatureHeader.split(",").map((part) => {
    const [key, ...value] = part.trim().split("=");
    return [key, value.join("=")];
  }));
  const timestamp = parts.ts;
  const receivedHash = parts.v1?.toLowerCase();
  if (!timestamp || !receivedHash) return false;

  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(manifest),
  );
  return constantTimeEqual(hex(digest), receivedHash);
}

function cents(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) : Number.NaN;
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }

  try {
    const mode = Deno.env.get("MERCADOPAGO_MODE") ?? "production";
    const livePaymentsEnabled = Deno.env.get("MERCADOPAGO_LIVE_ENABLED") === "true" || mode === "production";
    if (mode !== "test" && mode !== "production") {
      return json({ error: "payment_mode_not_configured" }, 503);
    }
    if (mode === "production" && !livePaymentsEnabled) {
      return json({ error: "live_payments_not_enabled" }, 503);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();
    if (!supabaseUrl || !secretKey) {
      return json({ error: "server_not_configured" }, 503);
    }
    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: paymentConfig, error: paymentConfigError } = await admin.rpc("get_checkout_secrets");
    const accessToken = typeof paymentConfig?.MERCADOPAGO_ACCESS_TOKEN === "string"
      ? paymentConfig.MERCADOPAGO_ACCESS_TOKEN
      : "";
    const webhookSecret = typeof paymentConfig?.MERCADOPAGO_WEBHOOK_SECRET === "string"
      ? paymentConfig.MERCADOPAGO_WEBHOOK_SECRET
      : "";
    if (paymentConfigError || !accessToken.startsWith("APP_USR-") || !webhookSecret) {
      return json({ error: "payment_credentials_unavailable" }, 503);
    }

    const rawBody = await request.text();
    let notification: Record<string, any>;
    try {
      notification = JSON.parse(rawBody);
    } catch {
      return json({ error: "invalid_json" }, 400);
    }

    const notificationType = String(notification.type ?? notification.topic ?? "");
    const action = String(notification.action ?? "");
    if (notificationType !== "order" && !action.startsWith("order.")) {
      return json({ received: true, ignored: true });
    }

    const expectedLiveMode = mode === "production";
    if (notification.live_mode !== expectedLiveMode) {
      return json({ error: "notification_mode_mismatch" }, 400);
    }

    const url = new URL(request.url);
    const dataId = url.searchParams.get("data.id") ?? "";
    const queryType = url.searchParams.get("type");
    const requestId = request.headers.get("x-request-id") ?? "";
    const signature = request.headers.get("x-signature") ?? "";

    if (
      !dataId ||
      (queryType && queryType !== "order") ||
      String(notification.data?.id ?? "") !== dataId ||
      !requestId ||
      !signature
    ) {
      return json({ error: "missing_or_mismatched_signature_fields" }, 401);
    }

    if (!(await verifySignature(signature, requestId, dataId, webhookSecret))) {
      return json({ error: "invalid_signature" }, 401);
    }

    const providerResponse = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(dataId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!providerResponse.ok) {
      return json({ error: "order_lookup_failed" }, 502);
    }

    const order = await providerResponse.json();
    const isSandboxSmokeTest =
      String(order.external_reference ?? "") === "sua-prancheta-sandbox-smoke-v1";
    const expectedAmountCents = isSandboxSmokeTest ? 5000 : 2300;
    if (
      String(order.id ?? "") !== dataId ||
      order.country_code !== "BRA" ||
      cents(order.total_amount) !== expectedAmountCents ||
      !order.external_reference
    ) {
      return json({ error: "order_validation_failed" }, 400);
    }

    const payments = order.transactions?.payments;
    if (Array.isArray(payments) && payments.length > 1) {
      return json({ error: "unexpected_payment_count" }, 400);
    }
    const payment = Array.isArray(payments) ? payments[0] ?? null : null;
    if (payment) {
      if (
        payment.payment_method?.id !== "pix" ||
        payment.payment_method?.type !== "bank_transfer" ||
        cents(payment.amount) !== expectedAmountCents ||
        !payment.id
      ) {
        return json({ error: "pix_payment_validation_failed" }, 400);
      }
    } else if (!["failed", "canceled", "expired"].includes(String(order.status))) {
      return json({ error: "order_payment_not_available" }, 409);
    }

    // The official Pix sandbox smoke test uses a fixed BRL 50 order.
    // A matching signed webhook is acknowledged without writing purchase
    // records, changing entitlements, or granting product access.
    if (isSandboxSmokeTest && mode !== "test") {
      return json({ error: "sandbox_smoke_test_not_allowed_in_production" }, 400);
    }
    if (isSandboxSmokeTest) {
      return json({
        received: true,
        sandbox_smoke_test: true,
        order_id: String(order.id),
        order_status: String(order.status ?? ""),
        payment_status: payment?.status ? String(payment.status) : null,
        validated: true,
      });
    }

    const payloadHash = hex(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody)),
    );
    const eventId = String(
      notification.id ??
        `order:${order.id}:${order.last_updated_date ?? ""}:${order.status}:${payment?.status ?? "none"}`,
    );

    const { data: result, error } = await admin.rpc(
      "process_mercadopago_order_event",
      {
        p_event_id: eventId,
        p_event_type: action || notificationType,
        p_payload_hash: payloadHash,
        p_order_id: String(order.id),
        p_payment_id: payment?.id ? String(payment.id) : null,
        p_order_status: String(order.status ?? ""),
        p_payment_status: payment?.status ? String(payment.status) : null,
        p_total_amount: Number(order.total_amount),
        p_payment_amount: payment?.amount == null ? null : Number(payment.amount),
        p_country_code: String(order.country_code ?? ""),
        p_payment_method_id: payment?.payment_method?.id ?? null,
        p_payment_method_type: payment?.payment_method?.type ?? null,
        p_external_reference: String(order.external_reference ?? ""),
        p_live_mode: notification.live_mode,
      },
    );

    if (error) {
      console.error(
        "mercadopago-webhook database processing failed:",
        error.code ?? "database_error",
      );
      return json({ error: "order_event_processing_failed" }, 500);
    }
    return json({ received: true, result });
  } catch (error) {
    console.error(
      "mercadopago-webhook failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return json({ error: "internal_error" }, 500);
  }
});

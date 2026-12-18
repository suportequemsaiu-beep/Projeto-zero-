import { createClient } from "npm:@supabase/supabase-js@2.120.1";

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
function getSecretKey(): string {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY")
    ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}
function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}
async function verifySignature(signatureHeader: string, requestId: string, dataId: string, secret: string) {
  const parts = Object.fromEntries(signatureHeader.split(",").map((part) => {
    const [key, ...value] = part.trim().split("=");
    return [key, value.join("=")];
  }));
  const timestamp = parts.ts;
  const receivedHash = parts.v1?.toLowerCase();
  if (!timestamp || !receivedHash) return false;

  // Mercado Pago's documented HMAC-SHA256 manifest.
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest));
  return constantTimeEqual(hex(digest), receivedHash);
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    if (Deno.env.get("MERCADOPAGO_MODE") !== "test") return json({ error: "sandbox_only" }, 503);

    const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN") ?? "";
    const webhookSecret = Deno.env.get("MERCADOPAGO_WEBHOOK_SECRET") ?? "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();
    if (!accessToken.startsWith("APP_USR-") || !webhookSecret || !supabaseUrl || !secretKey) {
      return json({ error: "server_not_configured" }, 503);
    }

    const rawBody = await request.text();
    let notification: Record<string, any>;
    try { notification = JSON.parse(rawBody); }
    catch { return json({ error: "invalid_json" }, 400); }

    const notificationType = String(notification.type ?? notification.topic ?? "");
    if (notificationType !== "payment" && notification.action?.startsWith("payment.") !== true) {
      return json({ received: true, ignored: true });
    }

    const url = new URL(request.url);
    const dataId = url.searchParams.get("data.id") ?? String(notification.data?.id ?? "");
    const requestId = request.headers.get("x-request-id") ?? "";
    const signature = request.headers.get("x-signature") ?? "";
    if (!dataId || !requestId || !signature) return json({ error: "missing_signature_fields" }, 401);

    if (!(await verifySignature(signature, requestId, dataId, webhookSecret))) {
      return json({ error: "invalid_signature" }, 401);
    }

    const providerResponse = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!providerResponse.ok) return json({ error: "payment_lookup_failed" }, 502);

    const payment = await providerResponse.json();
    if (payment.live_mode !== false) return json({ error: "live_payment_rejected" }, 400);

    const payloadDigest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody));
    const payloadHash = hex(payloadDigest);
    const eventId = String(
      notification.id ?? `payment:${payment.id}:${payment.status}:${payment.date_last_updated ?? ""}`,
    );

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: result, error } = await admin.rpc("process_mercadopago_payment_event", {
      p_event_id: eventId,
      p_event_type: String(notification.action ?? notification.type ?? "payment"),
      p_payload_hash: payloadHash,
      p_payment_id: String(payment.id),
      p_payment_status: String(payment.status ?? ""),
      p_transaction_amount: Number(payment.transaction_amount),
      p_currency: String(payment.currency_id ?? ""),
      p_payment_method_id: String(payment.payment_method_id ?? ""),
      p_external_reference: String(payment.external_reference ?? ""),
      p_payer_email: String(payment.payer?.email ?? ""),
      p_live_mode: payment.live_mode,
    });

    if (error) {
      console.error("mercadopago-webhook database processing failed:", error.code ?? "database_error");
      return json({ error: "payment_event_processing_failed" }, 500);
    }
    return json({ received: true, result });
  } catch (error) {
    console.error("mercadopago-webhook failed:", error instanceof Error ? error.message : "unknown_error");
    return json({ error: "internal_error" }, 500);
  }
});

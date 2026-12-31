import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const DEFAULT_ORIGINS = ["http://localhost:5173","https://projeto-zero-beta-pessoal.vercel.app"];
const BRANCH_PREVIEW_ORIGIN =
  /^https:\/\/sua-prancheta-digital-git-[a-z0-9-]+-simplicioj960-3121\.vercel\.app$/i;
const DEPLOYMENT_PREVIEW_ORIGIN =
  /^https:\/\/sua-prancheta-digital-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;

function allowed(origin: string) {
  const configured = Deno.env.get("CHECKOUT_ALLOWED_ORIGINS");
  const list = configured
    ? configured.split(",").map((value) => value.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;
  const mercadoPagoMode = Deno.env.get("MERCADOPAGO_MODE") ?? "disabled";
  const caktoMode = Deno.env.get("CAKTO_MODE") ?? "disabled";
  const canonicalProductionOrigin = origin === "https://sua-prancheta-digital.vercel.app";
  const previewMode = mercadoPagoMode === "test" || caktoMode === "test";
  return list.includes(origin) || canonicalProductionOrigin || (previewMode && (
    BRANCH_PREVIEW_ORIGIN.test(origin) || DEPLOYMENT_PREVIEW_ORIGIN.test(origin)
  ));
}

function headers(origin: string) {
  return {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "content-type, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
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

async function hash(value: string) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (req.method === "OPTIONS") {
    return origin && allowed(origin)
      ? new Response("ok", { headers: headers(origin) })
      : new Response(null, { status: 403 });
  }
  if (req.method !== "POST") {
    return reply({ error: "method_not_allowed" }, 405, origin || "*");
  }
  if (!origin || !allowed(origin)) {
    return reply({ error: "origin_not_allowed" }, 403, "null");
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();
    if (!supabaseUrl || !secretKey) {
      return reply({ error: "server_not_configured" }, 503, origin);
    }

    const body = await req.json();
    const purchaseId = String(body.purchase_id ?? "");
    const checkoutToken = String(body.checkout_token ?? "");
    if (
      !/^[0-9a-f-]{36}$/i.test(purchaseId) ||
      checkoutToken.length < 40 ||
      checkoutToken.length > 100
    ) {
      return reply({ error: "invalid_checkout_reference" }, 400, origin);
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await admin.from("purchases")
      .select("id,status,total_amount,currency,updated_at,user_id")
      .eq("id", purchaseId)
      .eq("checkout_token_hash", await hash(checkoutToken))
      .maybeSingle();

    if (error) throw error;
    if (!data) return reply({ error: "checkout_not_found" }, 404, origin);

    return reply({
      purchase_id: data.id,
      status: data.status,
      amount: Number(data.total_amount),
      currency: data.currency,
      updated_at: data.updated_at,
      account_linked: data.user_id !== null,
      next_step: data.status === "paid"
        ? (data.user_id !== null ? "sign_in_with_same_email" : "create_account_with_same_email")
        : null,
    }, 200, origin);
  } catch (error) {
    console.error(
      "get-guest-purchase-status failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return reply({ error: "internal_error" }, 500, origin);
  }
});

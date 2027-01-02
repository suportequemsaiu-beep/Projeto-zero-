import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const DEFAULT_ORIGINS = [
  "https://sua-prancheta-digital.vercel.app",
  "https://projeto-zero-beta-pessoal.vercel.app",
];

const VERCEL_BRANCH_PREVIEW_ORIGIN =
  /^https:\/\/sua-prancheta-digital-git-[a-z0-9-]+-simplicioj960-3121\.vercel\.app$/i;
const VERCEL_DEPLOYMENT_PREVIEW_ORIGIN =
  /^https:\/\/sua-prancheta-digital-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;

function response(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "content-type, apikey, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
}

function allowedOrigins() {
  return (Deno.env.get("CAKTO_ALLOWED_ORIGINS") ?? DEFAULT_ORIGINS.join(","))
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function allowedOrigin(origin: string) {
  if (allowedOrigins().includes(origin)) return true;
  // Preview deployments are allowed only for non-production diagnostics.
  return Deno.env.get("CAKTO_MODE") === "test" && (
    VERCEL_BRANCH_PREVIEW_ORIGIN.test(origin) ||
    VERCEL_DEPLOYMENT_PREVIEW_ORIGIN.test(origin)
  );
}

function getSecretKey() {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";

  if (req.method === "OPTIONS") {
    return origin && allowedOrigin(origin)
      ? new Response("ok", {
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Headers": "content-type, apikey, x-client-info",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Vary": "Origin",
        },
      })
      : new Response(null, { status: 403 });
  }

  if (req.method !== "POST") {
    return response({ error: "method_not_allowed" }, 405, origin || "*");
  }
  if (!origin || !allowedOrigin(origin)) {
    return response({ error: "origin_not_allowed" }, 403, "null");
  }

  try {
    const enabled = Deno.env.get("CAKTO_CHECKOUT_ENABLED") === "true";
    const mode = Deno.env.get("CAKTO_MODE") ?? "disabled";
    if (!enabled || mode !== "production") {
      return response({
        error: "checkout_not_configured",
        message: "O checkout da Cakto ainda não foi ativado para produção.",
      }, 503, origin);
    }

    const checkoutUrlValue = Deno.env.get("CAKTO_CHECKOUT_URL") ?? "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();
    if (!checkoutUrlValue || !supabaseUrl || !secretKey) {
      return response({ error: "server_not_configured" }, 503, origin);
    }

    const checkoutUrl = new URL(checkoutUrlValue);
    if (
      checkoutUrl.protocol !== "https:" ||
      checkoutUrl.hostname !== "pay.cakto.com.br" ||
      checkoutUrl.username ||
      checkoutUrl.password
    ) {
      return response({ error: "invalid_checkout_configuration" }, 503, origin);
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return response({ error: "invalid_json" }, 400, origin);
    }

    if (body.guardian_consent !== true) {
      return response({
        error: "guardian_consent_required",
        message: "A compra deve ser realizada por um adulto responsável.",
      }, 400, origin);
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const accessEmail = String(body.access_email ?? email).trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.length < 3 || email.length > 320 || !emailPattern.test(email)) {
      return response({ error: "invalid_email" }, 400, origin);
    }
    if (accessEmail.length < 3 || accessEmail.length > 320 || !emailPattern.test(accessEmail)) {
      return response({ error: "invalid_access_email" }, 400, origin);
    }

    const checkoutToken = randomToken();
    const tokenHash = await sha256(checkoutToken);
    const emailHash = await sha256(email);

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await admin.rpc("create_cakto_guest_purchase_v2", {
      p_email: email,
      p_access_email: accessEmail,
      p_checkout_token_hash: tokenHash,
      p_guardian_attested_at: new Date().toISOString(),
      p_email_hash: emailHash,
    });

    if (error) {
      const conflict = error.code === "23505";
      return response({
        error: conflict ? "checkout_already_pending" : "checkout_creation_failed",
        message: conflict
          ? "Já existe uma tentativa de pagamento para este e-mail. Volte à página anterior e retome a tentativa salva neste navegador."
          : "Não foi possível preparar o checkout. Tente novamente mais tarde.",
      }, conflict ? 409 : 503, origin);
    }

    const purchase = Array.isArray(data) ? data[0] : data;
    if (!purchase?.purchase_id || !["created", "pending", "paid"].includes(purchase.status)) {
      return response({ error: "invalid_purchase_response" }, 503, origin);
    }

    const result: Record<string, unknown> = {
      purchase_id: purchase.purchase_id,
      checkout_token: checkoutToken,
      buyer_email: email,
      access_email: purchase.access_email ?? accessEmail,
      status: purchase.status,
      amount: Number(purchase.amount),
      currency: purchase.currency,
      account_linked: purchase.account_linked === true,
      next_step: purchase.status === "paid"
        ? (purchase.account_linked === true ? "sign_in_with_access_email" : "create_account_with_access_email")
        : "complete_cakto_checkout",
    };

    if (purchase.status !== "paid") {
      const target = new URL(checkoutUrl.toString());
      target.searchParams.set("callback", checkoutToken);
      result.checkout_url = target.toString();
    }

    return response(result, 200, origin);
  } catch (error) {
    console.error(
      "create-cakto-guest-checkout failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return response({ error: "internal_error" }, 500, origin || "*");
  }
});

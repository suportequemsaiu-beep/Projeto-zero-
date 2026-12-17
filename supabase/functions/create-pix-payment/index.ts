import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function getSecretKey(): string {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY")
    ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}
function getPublishableKey(): string {
  const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
  return keys.default ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "";
}
async function fetchPayment(paymentId: string, accessToken: string) {
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return null;
  return await response.json();
}
function paymentResponse(payment: Record<string, any>, purchaseId: string) {
  const transaction = payment.point_of_interaction?.transaction_data ?? {};
  if (!transaction.qr_code) return null;
  return {
    purchase_id: purchaseId,
    payment_id: String(payment.id),
    status: payment.status,
    qr_code: transaction.qr_code,
    qr_code_base64: transaction.qr_code_base64 ?? null,
    ticket_url: transaction.ticket_url ?? null,
    expires_at: payment.date_of_expiration ?? null,
  };
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  try {
    if (Deno.env.get("MERCADOPAGO_MODE") !== "test") {
      return reply({ error: "sandbox_only", message: "A integração está disponível somente em ambiente de testes." }, 503);
    }

    const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN") ?? "";
    if (!accessToken.startsWith("TEST-")) {
      return reply({ error: "sandbox_not_configured", message: "As credenciais de teste ainda não foram configuradas." }, 503);
    }

    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return reply({ error: "unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const publishableKey = getPublishableKey();
    const secretKey = getSecretKey();
    if (!supabaseUrl || !publishableKey || !secretKey) return reply({ error: "server_not_configured" }, 503);

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    const user = userData.user;
    if (userError || !user || !user.email || !user.email_confirmed_at) {
      return reply({ error: "confirmed_account_required", message: "Confirme seu e-mail e entre novamente para gerar o Pix." }, 401);
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: existingEntitlements, error: entitlementError } = await admin
      .from("entitlements")
      .select("id,starts_at,ends_at")
      .eq("user_id", user.id)
      .eq("resource_type", "planner_access")
      .eq("status", "active");
    if (entitlementError) throw entitlementError;

    const now = Date.now();
    const alreadyOwns = (existingEntitlements ?? []).some((item) => {
      const startsAt = new Date(item.starts_at).getTime();
      const endsAt = item.ends_at ? new Date(item.ends_at).getTime() : null;
      return Number.isFinite(startsAt) && startsAt <= now && (endsAt === null || endsAt > now);
    });
    if (alreadyOwns) return reply({ error: "already_has_access", message: "Esta conta já possui acesso à Prancheta." }, 409);

    // Reuse a pending Pix instead of producing a second charge for the same account.
    const recentSince = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { data: pendingPurchases, error: pendingError } = await admin
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("provider", "mercado_pago")
      .eq("status", "pending")
      .gte("created_at", recentSince)
      .order("created_at", { ascending: false })
      .limit(1);
    if (pendingError) throw pendingError;

    const pendingPurchase = pendingPurchases?.[0];
    if (pendingPurchase) {
      const { data: attempts, error: attemptError } = await admin
        .from("payment_attempts")
        .select("provider_payment_id")
        .eq("purchase_id", pendingPurchase.id)
        .eq("provider", "mercado_pago")
        .not("provider_payment_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(1);
      if (attemptError) throw attemptError;

      const existingPaymentId = attempts?.[0]?.provider_payment_id;
      if (existingPaymentId) {
        const existingPayment = await fetchPayment(existingPaymentId, accessToken);
        if (existingPayment?.status === "pending") {
          const reused = paymentResponse(existingPayment, pendingPurchase.id);
          if (reused) return reply(reused);
        }
      }
      return reply({
        error: "pending_purchase_exists",
        message: "Já existe uma compra aguardando confirmação nesta conta. Aguarde a atualização ou entre em contato com o suporte.",
      }, 409);
    }

    const { data: product, error: productError } = await admin
      .from("products")
      .select("id,sku,slug,name,current_price,currency,billing_interval,status")
      .eq("sku", "SUA-PRANCHETA-DIGITAL-001")
      .maybeSingle();
    if (productError) throw productError;

    const price = Number(product?.current_price);
    if (!product || product.status !== "published"
      || price !== 23 || product.currency !== "BRL" || product.billing_interval !== "one_time") {
      return reply({ error: "product_unavailable", message: "A oferta ainda não está disponível." }, 503);
    }

    const purchaseKey = crypto.randomUUID();
    const { data: purchase, error: purchaseError } = await admin
      .from("purchases")
      .insert({
        user_id: user.id,
        buyer_email: user.email.toLowerCase(),
        provider: "mercado_pago",
        idempotency_key: purchaseKey,
        status: "created",
        currency: "BRL",
        subtotal_amount: 23,
        discount_amount: 0,
        total_amount: 23,
      })
      .select("id")
      .single();
    if (purchaseError?.code === "23505") {
      return reply({
        error: "pending_purchase_exists",
        message: "Já existe uma solicitação de Pix em andamento para esta conta. Aguarde alguns instantes e atualize a página.",
      }, 409);
    }
    if (purchaseError) throw purchaseError;

    const { error: itemError } = await admin.from("purchase_items").insert({
      purchase_id: purchase.id,
      product_id: product.id,
      quantity: 1,
      unit_amount: 23,
      line_total: 23,
      currency: "BRL",
      product_snapshot: {
        sku: product.sku, slug: product.slug, name: product.name,
        price: 23, currency: "BRL", billing_interval: "one_time",
      },
    });
    if (itemError) throw itemError;

    const { data: attempt, error: createAttemptError } = await admin
      .from("payment_attempts")
      .insert({
        purchase_id: purchase.id,
        user_id: user.id,
        provider: "mercado_pago",
        amount: 23,
        currency: "BRL",
        status: "pending",
      })
      .select("id")
      .single();
    if (createAttemptError) throw createAttemptError;

    const webhookUrl = `${supabaseUrl}/functions/v1/mercadopago-webhook`;
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const mpResponse = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": purchaseKey,
      },
      body: JSON.stringify({
        transaction_amount: 23,
        description: "Sua Prancheta Digital",
        payment_method_id: "pix",
        payer: { email: user.email.toLowerCase() },
        external_reference: purchase.id,
        notification_url: webhookUrl,
        date_of_expiration: expiresAt,
        metadata: { purchase_id: purchase.id, product_sku: product.sku },
      }),
    });

    const payment = await mpResponse.json().catch(() => ({}));
    if (!mpResponse.ok || !payment.id) {
      await admin.from("payment_attempts")
        .update({ status: "failed", failed_at: new Date().toISOString() })
        .eq("id", attempt.id);
      await admin.from("purchases")
        .update({ status: "cancelled" })
        .eq("id", purchase.id);
      return reply({
        error: "payment_provider_error",
        message: "Não foi possível gerar o Pix de teste. Tente novamente mais tarde.",
      }, 502);
    }

    const { error: saveAttemptError } = await admin
      .from("payment_attempts")
      .update({ provider_payment_id: String(payment.id) })
      .eq("id", attempt.id);
    if (saveAttemptError) throw saveAttemptError;

    const { error: savePurchaseError } = await admin
      .from("purchases")
      .update({ status: "pending", provider_order_id: String(payment.id) })
      .eq("id", purchase.id);
    if (savePurchaseError) throw savePurchaseError;

    const response = paymentResponse(payment, purchase.id);
    if (!response) {
      return reply({
        error: "pix_details_unavailable",
        message: "O provedor criou a cobrança, mas não retornou os dados do QR Code. Não gere outra cobrança; solicite suporte.",
      }, 502);
    }
    return reply(response);
  } catch (error) {
    console.error("create-pix-payment failed:", error instanceof Error ? error.message : "unknown_error");
    return reply({ error: "internal_error", message: "Não foi possível iniciar o Pix de teste." }, 500);
  }
});

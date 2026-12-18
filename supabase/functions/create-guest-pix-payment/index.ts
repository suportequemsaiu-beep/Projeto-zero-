import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const DEFAULT_ORIGINS = ["http://localhost:5173","https://projeto-zero-beta-pessoal.vercel.app"];
const BRANCH_PREVIEW_ORIGIN =
  /^https:\/\/(?:projeto-zero-beta-pessoal|sua-prancheta-digital)-git-comm(?:ercial|erc)-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;
const DEPLOYMENT_PREVIEW_ORIGIN =
  /^https:\/\/sua-prancheta-digital-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;

// Preview defaults remain explicitly marked as drafts. Production must receive
// final, adult-approved document versions through server-side secrets.
const TERMS_VERSION = Deno.env.get("TERMS_VERSION") ?? "draft-2026-12-18";
const PRIVACY_VERSION = Deno.env.get("PRIVACY_VERSION") ?? "draft-2026-12-18";

const headers = (origin: string) => ({
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});

function response(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
}

function allowedOrigins() {
  const raw = Deno.env.get("CHECKOUT_ALLOWED_ORIGINS");
  return raw
    ? raw.split(",").map((value) => value.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;
}

function getSecretKey() {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}

function cents(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) : Number.NaN;
}

function findPixPayment(order: Record<string, any>) {
  const payments = order.transactions?.payments;
  if (!Array.isArray(payments) || payments.length !== 1) return null;
  const payment = payments[0];
  if (
    !payment.id ||
    payment.payment_method?.id !== "pix" ||
    payment.payment_method?.type !== "bank_transfer"
  ) return null;
  return payment;
}

function validateOrder(
  order: Record<string, any>,
  expectedOrderId: string | null,
  purchaseId: string,
) {
  if (expectedOrderId && String(order.id ?? "") !== expectedOrderId) {
    return "O Mercado Pago retornou uma ordem diferente da solicitada.";
  }
  if (String(order.external_reference ?? "") !== purchaseId) {
    return "A referência da ordem não corresponde à compra.";
  }
  if (order.country_code !== "BRA") {
    return "A ordem não pertence a uma aplicação brasileira.";
  }
  if (cents(order.total_amount) !== 2300) {
    return "O valor retornado pelo Mercado Pago não corresponde ao produto.";
  }
  const payments = order.transactions?.payments;
  const payment = findPixPayment(order);
  if (Array.isArray(payments) && payments.length > 0 && !payment) {
    return "A ordem retornada não contém exatamente um pagamento Pix válido.";
  }
  if (payment && cents(payment.amount) !== 2300) {
    return "O valor do pagamento não corresponde ao produto.";
  }
  return null;
}

async function fetchOrder(orderId: string, accessToken: string) {
  const result = await fetch(
    `https://api.mercadopago.com/v1/orders/${encodeURIComponent(orderId)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  const body = await result.json().catch(() => ({}));
  return { ok: result.ok, status: result.status, body };
}

async function createOrder(
  purchaseId: string,
  email: string,
  idempotencyKey: string,
  accessToken: string,
) {
  const result = await fetch("https://api.mercadopago.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      type: "online",
      total_amount: "23.00",
      external_reference: purchaseId,
      processing_mode: "automatic",
      transactions: {
        payments: [{
          amount: "23.00",
          payment_method: { id: "pix", type: "bank_transfer" },
          expiration_time: "PT30M",
        }],
      },
      payer: { email },
    }),
  });
  const body = await result.json().catch(() => ({}));
  return { ok: result.ok, status: result.status, body };
}

function pixResult(
  order: Record<string, any>,
  payment: Record<string, any>,
  purchaseId: string,
  checkoutToken: string,
) {
  const method = payment.payment_method ?? {};
  if (typeof method.qr_code !== "string" || !method.qr_code) return null;

  return {
    purchase_id: purchaseId,
    checkout_token: checkoutToken,
    order_id: String(order.id),
    payment_id: String(payment.id),
    status: order.status,
    status_detail: order.status_detail ?? null,
    qr_code: method.qr_code,
    qr_code_base64: method.qr_code_base64 ?? null,
    ticket_url: method.ticket_url ?? null,
    expires_at: payment.date_of_expiration ?? null,
  };
}

async function tokenPair() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const token = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
  return { token, hash };
}

async function emailHash(email: string, secret: string) {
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
    new TextEncoder().encode(email),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

async function finishOrder(
  order: Record<string, any>,
  purchaseId: string,
  checkoutToken: string,
  expectedOrderId: string | null,
  admin: any,
  attemptId: string,
  origin: string,
) {
  const mismatch = validateOrder(order, expectedOrderId, purchaseId);
  if (mismatch) return response({ error: "order_validation_failed", message: mismatch }, 409, origin);

  const payment = findPixPayment(order);
  if (
    ["failed", "canceled", "expired"].includes(String(order.status)) ||
    ["failed", "canceled"].includes(String(payment?.status))
  ) {
    const attemptStatus = payment?.status === "failed" ? "failed" : "cancelled";
    const { error: attemptError } = await admin.from("payment_attempts")
      .update({
        status: attemptStatus,
        ...(attemptStatus === "failed" ? { failed_at: new Date().toISOString() } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", attemptId);
    if (attemptError) throw attemptError;
    const { error: purchaseError } = await admin.from("purchases")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", purchaseId)
      .in("status", ["created", "pending"]);
    if (purchaseError) throw purchaseError;
    return response({
      error: "order_closed",
      message: "A tentativa anterior foi encerrada pelo Mercado Pago. Atualize a página para iniciar uma nova tentativa.",
    }, 409, origin);
  }

  if (
    order.status === "refunded" ||
    order.status === "charged_back" ||
    payment?.status === "refunded" ||
    payment?.status === "charged_back"
  ) {
    return response({
      error: "order_terminal",
      message: "A ordem anterior foi encerrada. Entre em contato com o suporte antes de solicitar outro pagamento.",
    }, 409, origin);
  }

  if (payment?.id) {
    const { error: attemptError } = await admin.from("payment_attempts")
      .update({ provider_payment_id: String(payment.id), updated_at: new Date().toISOString() })
      .eq("id", attemptId)
      .or(`provider_payment_id.is.null,provider_payment_id.eq.${String(payment.id)}`);
    if (attemptError) throw attemptError;
  }

  if (order.status === "processed" && payment?.status === "processed") {
    return response({
      error: "payment_confirmation_processing",
      message: "O Mercado Pago já processou esta ordem. Estamos aguardando a confirmação segura do webhook; não solicite outro Pix.",
    }, 409, origin);
  }

  const result = payment
    ? pixResult(order, payment, purchaseId, checkoutToken)
    : null;
  if (result) return response(result, 200, origin);

  return response({
    error: "order_processing",
    message: "O Mercado Pago ainda está preparando os dados do Pix. Aguarde um pouco e tente atualizar esta página; não será criada outra ordem.",
  }, 409, origin);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const mode = Deno.env.get("MERCADOPAGO_MODE") ?? "production";
  const origins = allowedOrigins();
  // Production accepts only explicitly configured canonical origins.
  // Flexible Vercel preview patterns are allowed only in test mode.
  const previewOriginAllowed = mode === "test" &&
    (BRANCH_PREVIEW_ORIGIN.test(origin) || DEPLOYMENT_PREVIEW_ORIGIN.test(origin));
  const originAllowed = Boolean(origin) && (origins.includes(origin) || previewOriginAllowed);

  if (req.method === "OPTIONS") {
    return originAllowed
      ? new Response("ok", { headers: headers(origin) })
      : new Response(null, { status: 403 });
  }
  if (req.method !== "POST") {
    return response({ error: "method_not_allowed" }, 405, origin || "*");
  }
  if (!originAllowed) {
    return response({ error: "origin_not_allowed" }, 403, "null");
  }

  try {
    const checkoutEnabled = Deno.env.get("CHECKOUT_ENABLED") === "true";
    const livePaymentsEnabled = Deno.env.get("MERCADOPAGO_LIVE_ENABLED") === "true";
    const supportedMode = mode === "test" || mode === "production";
    const productionReady = mode !== "production" || (
      livePaymentsEnabled && checkoutEnabled &&
      !TERMS_VERSION.startsWith("draft-") &&
      !PRIVACY_VERSION.startsWith("draft-")
    );
    if (!supportedMode || !checkoutEnabled || !productionReady) {
      return response({
        error: "checkout_not_configured",
        message: "O checkout permanece bloqueado. A ativação exige configuração explícita do ambiente, dos documentos finais e das credenciais pelo adulto titular. Nenhuma cobrança foi criada.",
      }, 503, origin);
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
        message: "A compra deve ser realizada por um adulto responsável que aceite os documentos da oferta.",
      }, 400, origin);
    }
    const guardianConsentAt = new Date().toISOString();
    const email = String(body.email ?? "").trim().toLowerCase();
    if (
      email.length < 3 ||
      email.length > 320 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return response({
        error: "invalid_email",
        message: "Informe um e-mail válido do responsável pela compra.",
      }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = getSecretKey();
    if (!supabaseUrl || !secretKey) {
      return response({ error: "server_not_configured" }, 503, origin);
    }
    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: paymentConfig, error: paymentConfigError } = await admin.rpc("get_checkout_secrets");
    const accessToken = typeof paymentConfig?.MERCADOPAGO_ACCESS_TOKEN === "string"
      ? paymentConfig.MERCADOPAGO_ACCESS_TOKEN
      : "";
    if (paymentConfigError || !accessToken.startsWith("APP_USR-")) {
      return response({ error: "payment_credentials_unavailable" }, 503, origin);
    }

    const { data: paidRows, error: paidError } = await admin.from("purchases")
      .select("id,user_id,total_amount,currency")
      .eq("provider", "mercado_pago")
      .eq("buyer_email", email)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(1);
    if (paidError) throw paidError;

    if (paidRows?.[0]) {
      const purchase = paidRows[0];
      if (purchase.user_id) {
        return response({
          error: "already_purchased",
          message: "Este e-mail já possui uma compra vinculada. Entre na sua conta para acessar a Prancheta.",
        }, 409, origin);
      }
      const pair = await tokenPair();
      const { error } = await admin.from("purchases")
        .update({
          checkout_token_hash: pair.hash,
          buyer_guardian_attested_at: guardianConsentAt,
          buyer_terms_version: TERMS_VERSION,
          buyer_privacy_version: PRIVACY_VERSION,
          updated_at: guardianConsentAt,
        })
        .eq("id", purchase.id)
        .is("user_id", null);
      if (error) throw error;
      return response({
        purchase_id: purchase.id,
        checkout_token: pair.token,
        status: "paid",
        amount: Number(purchase.total_amount),
        currency: purchase.currency,
        next_step: "create_account_with_same_email",
      }, 200, origin);
    }

    const { data: product, error: productError } = await admin.from("products")
      .select("id,sku,slug,name,current_price,currency,billing_interval,status")
      .eq("sku", "SUA-PRANCHETA-DIGITAL-001")
      .maybeSingle();
    if (productError) throw productError;
    const draftSandbox = mode === "test" && product?.status === "draft";
    if (
      !product ||
      (product.status !== "published" && !draftSandbox) ||
      Number(product.current_price) !== 23 ||
      product.currency !== "BRL" ||
      product.billing_interval !== "one_time"
    ) {
      return response({ error: "product_unavailable", message: "A oferta ainda não está disponível." }, 503, origin);
    }

    const { data: activeRows, error: activeError } = await admin.from("purchases")
      .select("id,status,provider_order_id,idempotency_key")
      .eq("provider", "mercado_pago")
      .eq("buyer_email", email)
      .in("status", ["created", "pending"])
      .order("created_at", { ascending: false })
      .limit(1);
    if (activeError) throw activeError;

    let purchaseId: string;
    let orderId: string | null;
    let idempotencyKey: string;
    let attemptId: string;
    let checkoutToken: string;

    if (activeRows?.[0]) {
      const active = activeRows[0];
      purchaseId = active.id;
      orderId = active.provider_order_id;
      idempotencyKey = active.idempotency_key;

      const { data: attempts, error: attemptsError } = await admin.from("payment_attempts")
        .select("id,provider_payment_id")
        .eq("purchase_id", purchaseId)
        .eq("provider", "mercado_pago")
        .order("created_at", { ascending: false })
        .limit(1);
      if (attemptsError) throw attemptsError;
      if (!attempts?.[0]) {
        return response({
          error: "pending_reconciliation",
          message: "Existe uma tentativa anterior em verificação. Não solicite outro Pix; entre em contato com o suporte.",
        }, 409, origin);
      }
      attemptId = attempts[0].id;

      const pair = await tokenPair();
      checkoutToken = pair.token;
      const { error: tokenError } = await admin.from("purchases")
        .update({
          checkout_token_hash: pair.hash,
          buyer_guardian_attested_at: guardianConsentAt,
          buyer_terms_version: TERMS_VERSION,
          buyer_privacy_version: PRIVACY_VERSION,
          updated_at: guardianConsentAt,
        })
        .eq("id", purchaseId);
      if (tokenError) throw tokenError;

      let order: Record<string, any>;
      if (orderId) {
        const fetched = await fetchOrder(orderId, accessToken);
        if (!fetched.ok) {
          return response({
            error: "order_status_unavailable",
            message: "Não foi possível consultar a ordem anterior. Não gere outro Pix até confirmar o estado dela.",
          }, 409, origin);
        }
        order = fetched.body;
      } else {
        if (!idempotencyKey) {
          return response({
            error: "pending_reconciliation",
            message: "A tentativa anterior ainda não tem uma referência segura. Não gere outro Pix; entre em contato com o suporte.",
          }, 409, origin);
        }
        const created = await createOrder(purchaseId, email, idempotencyKey, accessToken);
        if (!created.ok) {
          if (created.status >= 500 || created.status === 429) {
            return response({
              error: "order_creation_uncertain",
              message: "O Mercado Pago ainda não confirmou a criação da ordem. Atualize a página mais tarde; a mesma chave de segurança será reutilizada para evitar duplicidade.",
            }, 503, origin);
          }
          const { error: attemptError } = await admin.from("payment_attempts")
            .update({ status: "failed", failed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
            .eq("id", attemptId);
          if (attemptError) throw attemptError;
          const { error: purchaseError } = await admin.from("purchases")
            .update({ status: "cancelled", checkout_token_hash: null, updated_at: new Date().toISOString() })
            .eq("id", purchaseId);
          if (purchaseError) throw purchaseError;
          return response({
            error: "order_creation_failed",
            message: "O Mercado Pago recusou a solicitação. Nenhum Pix ficou disponível; tente novamente mais tarde.",
          }, 502, origin);
        }
        order = created.body;
        orderId = String(order.id ?? "") || null;
        if (!orderId) {
          return response({
            error: "order_creation_uncertain",
            message: "O Mercado Pago recebeu a solicitação, mas ainda não retornou o identificador da ordem. Atualize a página mais tarde; não será criada uma nova solicitação.",
          }, 503, origin);
        }
        const { error: saveOrderError } = await admin.from("purchases")
          .update({
            provider_order_id: orderId,
            status: "pending",
            updated_at: new Date().toISOString(),
          })
          .eq("id", purchaseId);
        if (saveOrderError) throw saveOrderError;
      }

      if (!findPixPayment(order)) {
        const refreshed = await fetchOrder(orderId, accessToken);
        if (refreshed.ok) order = refreshed.body;
      }
      return await finishOrder(
        order,
        purchaseId,
        checkoutToken,
        orderId,
        admin,
        attemptId,
        origin,
      );
    }

    const idempotency = crypto.randomUUID();
    const pair = await tokenPair();
    checkoutToken = pair.token;

    const { data: purchase, error: purchaseError } = await admin.from("purchases")
      .insert({
        user_id: null,
        buyer_email: email,
        provider: "mercado_pago",
        idempotency_key: idempotency,
        checkout_token_hash: pair.hash,
        buyer_guardian_attested_at: guardianConsentAt,
        buyer_terms_version: TERMS_VERSION,
        buyer_privacy_version: PRIVACY_VERSION,
        status: "created",
        currency: "BRL",
        subtotal_amount: 23,
        discount_amount: 0,
        total_amount: 23,
      })
      .select("id")
      .single();
    if (purchaseError?.code === "23505") {
      return response({
        error: "checkout_conflict",
        message: "Já existe uma solicitação em andamento para este e-mail. Atualize a página para recuperar a mesma ordem.",
      }, 409, origin);
    }
    if (purchaseError) throw purchaseError;
    purchaseId = purchase.id;
    idempotencyKey = idempotency;

    const { error: itemError } = await admin.from("purchase_items").insert({
      purchase_id: purchaseId,
      product_id: product.id,
      quantity: 1,
      unit_amount: 23,
      line_total: 23,
      currency: "BRL",
      product_snapshot: {
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        price: 23,
        currency: "BRL",
        billing_interval: "one_time",
      },
    });
    if (itemError) throw itemError;

    const { data: attempt, error: attemptError } = await admin.from("payment_attempts")
      .insert({
        purchase_id: purchaseId,
        user_id: null,
        provider: "mercado_pago",
        amount: 23,
        currency: "BRL",
        status: "pending",
      })
      .select("id")
      .single();
    if (attemptError) throw attemptError;
    attemptId = attempt.id;

    const created = await createOrder(purchaseId, email, idempotencyKey, accessToken);
    if (!created.ok) {
      if (created.status >= 500 || created.status === 429) {
        return response({
          error: "order_creation_uncertain",
          message: "O Mercado Pago ainda não confirmou a criação da ordem. Atualize a página mais tarde; a mesma chave de segurança será reutilizada para evitar duplicidade.",
        }, 503, origin);
      }
      const { error: failedAttemptError } = await admin.from("payment_attempts")
        .update({ status: "failed", failed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("id", attemptId);
      if (failedAttemptError) throw failedAttemptError;
      const { error: failedPurchaseError } = await admin.from("purchases")
        .update({ status: "cancelled", checkout_token_hash: null, updated_at: new Date().toISOString() })
        .eq("id", purchaseId);
      if (failedPurchaseError) throw failedPurchaseError;
      return response({
        error: "order_creation_failed",
        message: "O Mercado Pago recusou a solicitação. Nenhum Pix ficou disponível; tente novamente mais tarde.",
      }, 502, origin);
    }

    let order = created.body;
    orderId = String(order.id ?? "") || null;
    if (!orderId) {
      return response({
        error: "order_creation_uncertain",
        message: "O Mercado Pago recebeu a solicitação, mas ainda não retornou o identificador da ordem. Atualize a página mais tarde; não será criada uma nova solicitação.",
      }, 503, origin);
    }

    const { error: saveOrderError } = await admin.from("purchases")
      .update({
        provider_order_id: orderId,
        status: "pending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", purchaseId);
    if (saveOrderError) throw saveOrderError;

    if (!findPixPayment(order)) {
      const refreshed = await fetchOrder(orderId, accessToken);
      if (refreshed.ok) order = refreshed.body;
    }

    return await finishOrder(
      order,
      purchaseId,
      checkoutToken,
      orderId,
      admin,
      attemptId,
      origin,
    );
  } catch (error) {
    console.error(
      "create-guest-pix-payment failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return response({
      error: "internal_error",
      message: "Não foi possível preparar o Pix. Nenhuma confirmação de pagamento foi registrada.",
    }, 500, origin || "*");
  }
});

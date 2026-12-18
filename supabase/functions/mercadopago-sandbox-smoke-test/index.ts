const IDEMPOTENCY_KEY = "00000000-0000-4000-8000-000000000051";
const EXTERNAL_REFERENCE = "sua-prancheta-sandbox-smoke-v1";
const TEST_AMOUNT = "50.00";

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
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
    const mode = Deno.env.get("MERCADOPAGO_MODE") ?? "";
    const accessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN") ?? "";
    if (mode !== "test" || !accessToken.startsWith("APP_USR")) {
      return json({
        error: "sandbox_not_configured",
        message: "O teste exige o ambiente de teste e um Access Token de teste.",
      }, 503);
    }

    // This isolated smoke test follows Mercado Pago's official Pix test
    // payload. It does not create rows in purchases/payment_attempts and
    // cannot grant access to the planner.
    const created = await fetch("https://api.mercadopago.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": IDEMPOTENCY_KEY,
      },
      body: JSON.stringify({
        type: "online",
        external_reference: EXTERNAL_REFERENCE,
        total_amount: TEST_AMOUNT,
        payer: {
          email: "test_payer@example.com",
          first_name: "APRO",
        },
        transactions: {
          payments: [{
            amount: TEST_AMOUNT,
            payment_method: {
              id: "pix",
              type: "bank_transfer",
            },
          }],
        },
      }),
    });

    const createdOrder = await created.json().catch(() => ({}));
    if (!created.ok) {
      return json({
        error: "mercadopago_order_creation_failed",
        provider_status: created.status,
        provider_message: String(createdOrder.message ?? "A API recusou a ordem de teste."),
        provider_cause: Array.isArray(createdOrder.cause)
          ? createdOrder.cause.map((item: Record<string, unknown>) => ({
            code: item.code,
            description: item.description,
          }))
          : [],
      }, 502);
    }

    const orderId = String(createdOrder.id ?? "");
    if (
      !orderId ||
      String(createdOrder.external_reference ?? "") !== EXTERNAL_REFERENCE ||
      createdOrder.country_code !== "BRA" ||
      cents(createdOrder.total_amount) !== 5000
    ) {
      return json({
        error: "mercadopago_order_response_invalid",
        message: "A API respondeu, mas os dados da ordem não passaram na validação.",
      }, 502);
    }

    const payment = Array.isArray(createdOrder.transactions?.payments)
      ? createdOrder.transactions.payments[0]
      : null;
    if (
      !payment ||
      payment.payment_method?.id !== "pix" ||
      payment.payment_method?.type !== "bank_transfer" ||
      cents(payment.amount) !== 5000 ||
      !payment.id
    ) {
      return json({
        error: "mercadopago_pix_response_invalid",
        message: "A ordem foi criada, mas a resposta não contém o pagamento Pix esperado.",
        order_id: orderId,
      }, 502);
    }

    const checked = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(orderId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    const verifiedOrder = await checked.json().catch(() => ({}));
    if (
      !checked.ok ||
      String(verifiedOrder.id ?? "") !== orderId ||
      String(verifiedOrder.external_reference ?? "") !== EXTERNAL_REFERENCE ||
      verifiedOrder.country_code !== "BRA" ||
      cents(verifiedOrder.total_amount) !== 5000
    ) {
      return json({
        error: "mercadopago_order_verification_failed",
        provider_status: checked.status,
        order_id: orderId,
      }, 502);
    }

    const verifiedPayment = Array.isArray(verifiedOrder.transactions?.payments)
      ? verifiedOrder.transactions.payments[0]
      : null;

    return json({
      success: true,
      test_environment: true,
      order_id: orderId,
      order_status: String(verifiedOrder.status ?? ""),
      status_detail: String(verifiedOrder.status_detail ?? ""),
      payment_status: verifiedPayment?.status
        ? String(verifiedPayment.status)
        : null,
      payment_status_detail: verifiedPayment?.status_detail
        ? String(verifiedPayment.status_detail)
        : null,
      amount: TEST_AMOUNT,
      currency: "BRL",
      payment_method: "pix",
      has_qr_code: typeof verifiedPayment?.payment_method?.qr_code === "string",
      has_ticket_url: typeof verifiedPayment?.payment_method?.ticket_url === "string",
      external_reference: EXTERNAL_REFERENCE,
      note: "Teste isolado do sandbox; nenhum registro de compra ou acesso ao produto foi criado.",
    });
  } catch (error) {
    console.error(
      "mercadopago-sandbox-smoke-test failed:",
      error instanceof Error ? error.message : "unknown_error",
    );
    return json({
      error: "internal_error",
      message: "Não foi possível concluir a verificação do sandbox.",
    }, 500);
  }
});

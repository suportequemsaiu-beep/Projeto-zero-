# Mercado Pago — Orders API | Sua Prancheta Digital

## Escopo

Integração do **Checkout Transparente** com a **API de Orders**, usando Pix. Este documento descreve somente o ambiente de teste da branch `commercial/login-pix-v1`.

O checkout permanece desligado (`VITE_CHECKOUT_ENABLED=false`). O produto continua como `draft`. Nenhuma compra deve ser iniciada nesta etapa.

## Fluxo técnico

1. O comprador informa o e-mail do responsável na rota `/checkout`.
2. A Edge Function `create-guest-pix-payment` cria uma ordem por `POST https://api.mercadopago.com/v1/orders`.
3. O método é `pix`, tipo `bank_transfer`, com valor fixo de `23.00` BRL e uma chave `X-Idempotency-Key`.
4. O backend guarda o ID da order em `purchases.provider_order_id` e o ID da transação Pix em `payment_attempts.provider_payment_id`.
5. O webhook recebe notificações do tipo `order`, valida HMAC e consulta `GET /v1/orders/{id}` antes de atualizar o banco.
6. A migration `20261218160000_mercadopago_orders_api.sql` aplica as validações e concede `planner_access` somente quando order e pagamento estiverem processados.
7. Depois da confirmação, o comprador cria a conta com o mesmo e-mail da compra.

A interface só recebe QR Code e Pix Copia e Cola. O Access Token nunca é enviado ao navegador.

## URL do webhook

`https://wgqndgogxmkfnfifmxdh.supabase.co/functions/v1/mercadopago-webhook`

No painel da aplicação Mercado Pago, a responsável deve configurar a URL no ambiente **Teste** e selecionar o tópico **Order**. O Mercado Pago envia `data.id`, `type=order`, `x-request-id` e `x-signature`; a Edge Function valida a assinatura e consulta a order diretamente na API.

## Secrets do Supabase

Na conta do projeto de desenvolvimento, a responsável deve adicionar em **Edge Functions > Secrets**:

- `MERCADOPAGO_MODE` = `test`
- `MERCADOPAGO_ACCESS_TOKEN` = Access Token copiado do ambiente Teste da aplicação.
- `MERCADOPAGO_WEBHOOK_SECRET` = assinatura secreta mostrada na configuração do webhook de Teste.

Não enviar esses valores no chat. Não inserir em `VITE_*`, GitHub, repositório ou frontend. A configuração deve ser realizada pela responsável na própria conta.

## Controles de segurança

- O backend exige `MERCADOPAGO_MODE=test` e token com prefixo `APP_USR-`.
- O webhook exige assinatura HMAC válida e `live_mode=false`.
- O processamento valida ID da ordem, referência externa, valor, BRL, país BRA, Pix e e-mail.
- Repetições de webhook são tratadas de forma idempotente.
- O endpoint legado `create-pix-payment`, baseado em `/v1/payments`, está aposentado.
- O produto continua em `draft` e o frontend mantém `VITE_CHECKOUT_ENABLED=false`.

## O que ainda não foi validado

Build e testes automatizados não substituem uma validação ponta a ponta. Ainda é necessário confirmar a configuração de webhook e dos secrets pela responsável e, somente depois de autorização expressa, executar um teste de sandbox. Nenhum pagamento real deve ser criado, e nada deve ser promovido para Produção nesta etapa.

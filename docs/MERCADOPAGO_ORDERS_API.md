# Mercado Pago — Checkout Transparente / Orders API
## Sua Prancheta Digital — ambiente de teste

Este guia descreve a branch `commercial/login-pix-v1`. O checkout permanece desativado por padrão e nenhum pagamento real deve ser iniciado nesta etapa.

## 1. Fluxo comercial implementado

1. O comprador informa o e-mail do responsável em `/checkout`.
2. A Edge Function `create-guest-pix-payment` cria uma order com `POST /v1/orders`.
3. A order comercial usa o preço do produto (R$ 23,00), `external_reference`, `processing_mode=automatic`, uma transação Pix (`pix` / `bank_transfer`) e vencimento de 30 minutos.
4. O backend guarda o ID da order em `purchases.provider_order_id` e o ID da transação Pix em `payment_attempts.provider_payment_id`.
5. O webhook recebe notificações do tipo `order`, valida HMAC e consulta `GET /v1/orders/{id}` antes de alterar o banco.
6. A função `process_mercadopago_order_event` valida referência externa, ID da order, país da aplicação (`BRA`), valor, meio de pagamento e ambiente de teste.
7. O acesso ao planner só é liberado quando a order e a transação ficam em `processed`. O comprador então cria a conta com o mesmo e-mail informado no checkout.

## 2. Teste isolado oficial de Pix (R$ 50,00)

A documentação oficial do Mercado Pago determina um payload de teste específico para Pix pela Orders API:
- `total_amount = "50.00"` e `payments[].amount = "50.00"`;
- `payer.email = "test_payer@example.com"`;
- `payer.first_name = "APRO"`;
- `payment_method.id = "pix"` e `payment_method.type = "bank_transfer"`.

O primeiro nome `APRO` aciona o cenário predefinido de teste. A resposta esperada inicialmente é uma order em `action_required` / `waiting_transfer`; a documentação informa que o pagamento é atualizado automaticamente para aprovado. A order pode ser consultada em `GET /v1/orders/{id}`.

A função `mercadopago-sandbox-smoke-test` implementa esse teste isolado. Usa um valor e referência fixos, uma chave de idempotência fixa para impedir ordens duplicadas e exige `MERCADOPAGO_MODE=test` com Access Token iniciado por `APP_USR`. A função apenas cria e consulta a order de teste; não grava em `purchases`, `payment_attempts` ou `entitlements`, e não libera acesso ao produto.

## 3. Webhook

URL:
`https://wgqndgogxmkfnfifmxdh.supabase.co/functions/v1/mercadopago-webhook`

No painel da aplicação Mercado Pago, a responsável configura essa URL no ambiente **Teste** e seleciona **Order**. O webhook valida `x-signature`, `x-request-id` e o parâmetro `data.id`, consulta a order na API e valida país, valor, referência externa e transação Pix. Para a referência exclusiva do smoke test (`sua-prancheta-sandbox-smoke-v1`), valida o valor fixo de R$ 50,00 e confirma o webhook sem chamar o processador comercial, sem criar compras e sem liberar acesso. Orders comerciais continuam validadas em R$ 23,00.

## 4. Secrets do Supabase

Em **Edge Functions > Secrets**, a responsável deve cadastrar:
- `MERCADOPAGO_MODE` = `test`
- `MERCADOPAGO_ACCESS_TOKEN` = Access Token da aplicação no ambiente Teste.
- `MERCADOPAGO_WEBHOOK_SECRET` = assinatura secreta do webhook de Teste.

Não enviar esses valores pelo chat. Não inserir em `VITE_*`, GitHub, repositório, frontend ou capturas de tela.

## 5. Controles de segurança

- O teste isolado exige `MERCADOPAGO_MODE=test` e Access Token com prefixo `APP_USR`.
- As Edge Functions do projeto usam validação JWT quando a função não é webhook público.
- O webhook exige assinatura HMAC válida e `live_mode=false`.
- O teste de R$ 50,00 é reconhecido por referência fixa e nunca grava nos registros comerciais nem concede entitlements.
- O fluxo comercial continua com o preço de R$ 23,00, idempotência por compra, validações de ordem/pagamento e liberação de acesso somente após confirmação segura.
- O endpoint legado `create-pix-payment`, baseado em Payments API, está aposentado.
- O produto permanece em `draft` e o frontend mantém `VITE_CHECKOUT_ENABLED=false`.

## 6. Estado de validação

Build, checagem de tipos e testes de regressão não substituem a chamada real ao sandbox. Para concluir o teste de ponta a ponta, a função isolada deve ser invocada no ambiente de desenvolvimento usando uma sessão autorizada no Dashboard do Supabase. Nenhum pagamento real deve ser criado e nada deve ser promovido para Produção nesta etapa.

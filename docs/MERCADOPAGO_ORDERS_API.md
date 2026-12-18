# Mercado Pago — Checkout Transparente / Orders API
## Sua Prancheta Digital — ambiente de teste

Este guia descreve o Preview da branch `commercial/login-pix-v1`. O checkout fica desativado por padrão e nenhum pagamento deve ser iniciado até a responsável concluir a configuração e autorizar os testes de sandbox.

## 1. Fluxo implementado

1. O comprador informa o e-mail do responsável em `/checkout`.
2. A Edge Function `create-guest-pix-payment` cria uma order com `POST /v1/orders`.
3. A order usa `type=online`, `total_amount=23.00`, `external_reference`, `processing_mode=automatic`, uma transação Pix (`pix` / `bank_transfer`) com vencimento de 30 minutos e o e-mail do pagador.
4. O backend guarda o ID da order em `purchases.provider_order_id` e o ID da transação Pix em `payment_attempts.provider_payment_id`.
5. O webhook recebe notificações do tipo `order`, valida HMAC e consulta `GET /v1/orders/{id}` antes de alterar o banco.
6. A função `process_mercadopago_order_event` valida referência externa, ID da order, país da aplicação (`BRA`), valor, meio de pagamento e ambiente de teste.
7. O acesso ao planner só é liberado quando a order e a transação ficam em `processed`. O comprador então cria a conta com o mesmo e-mail informado no checkout.

## 2. Payload Pix

A ordem é criada no backend, com Access Token somente em variável secreta do Supabase. A transação segue a estrutura documentada pelo Mercado Pago:

- `payment_method.id = pix`
- `payment_method.type = bank_transfer`
- `expiration_time = PT30M`
- `payer.email` obrigatório para Pix.

A resposta contém `transactions.payments[].payment_method.qr_code`, `qr_code_base64` e `ticket_url`. Esses dados são apresentados ao comprador, mas o Access Token nunca vai ao navegador.

## 3. Webhook

URL:

`https://wgqndgogxmkfnfifmxdh.supabase.co/functions/v1/mercadopago-webhook`

No painel da aplicação Mercado Pago, a responsável deve configurar essa URL no ambiente **Teste** e selecionar **Order**. O webhook valida `x-signature`, `x-request-id` e o parâmetro `data.id`, consulta a order na API e valida os campos que a documentação garante na resposta, incluindo `country_code`, `total_amount`, `external_reference` e a transação Pix. A consulta de order não depende de `payer.email` ou de um campo `currency` que não é garantido nesse objeto.

## 4. Secrets do Supabase

Na conta do projeto de desenvolvimento, a responsável deve cadastrar em **Edge Functions > Secrets**:

- `MERCADOPAGO_MODE` = `test`
- `MERCADOPAGO_ACCESS_TOKEN` = Access Token copiado do ambiente Teste da aplicação.
- `MERCADOPAGO_WEBHOOK_SECRET` = assinatura secreta mostrada na configuração do webhook de Teste.

Não enviar esses valores pelo chat. Não inserir em `VITE_*`, GitHub, repositório, frontend ou capturas de tela. A configuração deve ser feita pela responsável na própria conta.

## 5. CORS do Preview

As Edge Functions aceitam a URL de desenvolvimento local, o alias da branch comercial e os domínios aleatórios de Preview emitidos para o projeto Vercel. O padrão de host é limitado a `sua-prancheta-digital-<id>-simplicioj960-3121.vercel.app`; não é usado um curinga aberto para qualquer site.

## 6. Controles de segurança

- O backend exige `MERCADOPAGO_MODE=test` e token com prefixo `APP_USR-`.
- O webhook exige assinatura HMAC válida e `live_mode=false`.
- O processamento é idempotente e impede liberar acesso por ordem/pagamento de outro valor ou referência.
- O endpoint legado `create-pix-payment`, baseado em `/v1/payments`, está aposentado.
- O produto continua em `draft` e o frontend mantém `VITE_CHECKOUT_ENABLED=false`.

## 7. O que ainda não foi validado

Build, teste de tipos e testes de regressão não substituem um teste de integração ponta a ponta. Ainda é necessário que a responsável configure o webhook e os secrets e, depois, autorize expressamente um teste de sandbox. Nenhum pagamento real deve ser criado e nada deve ser promovido para Produção nesta etapa.

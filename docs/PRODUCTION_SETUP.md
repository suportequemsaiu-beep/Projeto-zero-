# Configuração de produção — Sua Prancheta Digital

**Status atual: preparada no código, ainda não ativada.** Este documento é destinado ao adulto titular da operação. Não compartilhe credenciais, CPF, documentos ou dados de acesso em mensagens.

## 1. Infraestrutura isolada

1. Criar um projeto Supabase exclusivo para produção, separado de `Projeto Zero - Desenvolvimento`.
2. Antes de confirmar a criação, conferir o orçamento exibido pelo Supabase. Se houver qualquer custo, não avançar sem a aprovação expressa do titular. A organização de destino deve ser escolhida no painel pelo adulto.
3. Preferir a região `sa-east-1` para manter a base no Brasil.
4. Aplicar em ordem todas as migrations versionadas da pasta `supabase/migrations/`, incluindo `20261218222000_allow_production_order_events.sql`. Não copiar dados de teste nem reaproveitar o banco de desenvolvimento.
5. Verificar as tabelas, RLS, políticas, funções, índices e catálogo de produto antes de publicar.

## 2. Credenciais do backend (Supabase Vault)

As chaves `MERCADOPAGO_ACCESS_TOKEN` e `MERCADOPAGO_WEBHOOK_SECRET` ficam no Supabase Vault, criptografadas e acessíveis apenas à função interna `public.get_checkout_secrets()` pelo papel `service_role`. Não gravar segredos no GitHub, navegador, Vercel `VITE_*` ou chat. Os flags operacionais continuam no backend e devem permanecer desligados até aprovação:

| Secret | Valor / regra |
|---|---|
| `MERCADOPAGO_MODE` | `production` |
| `MERCADOPAGO_LIVE_ENABLED` | começar como `false`; só mudar para `true` após validação e aprovação final do adulto titular |
| `CHECKOUT_ENABLED` | começar como `false`; só mudar para `true` no lançamento aprovado |
| `MERCADOPAGO_ACCESS_TOKEN` | Access Token de Produção copiado diretamente da conta Mercado Pago do fornecedor |
| `MERCADOPAGO_WEBHOOK_SECRET` | assinatura secreta criada na configuração do webhook de Produção |
| `CHECKOUT_ALLOWED_ORIGINS` | origem HTTPS exata do domínio oficial, sem curingas ou domínios de Preview |
| `TERMS_VERSION` | versão identificável dos Termos finais aprovados, sem prefixo `draft-` |
| `PRIVACY_VERSION` | versão identificável da Política de Privacidade final aprovada, sem prefixo `draft-` |

O Supabase fornece à função as variáveis internas de URL e chave de serviço. Não colocar essas chaves em variáveis públicas.

## 3. Mercado Pago (conta do fornecedor)

O adulto titular deve entrar em sua própria conta, abrir a aplicação da Prancheta, escolher o ambiente Produção em Credenciais, ativar o ambiente, preencher o setor de atuação e o site do negócio e aceitar os termos do provedor. Depois, guardar o Access Token no secret do backend.

Configurar o webhook de produção para o tópico **Order**, usando:

```
https://<PROJECT_REF_DE_PRODUCAO>.supabase.co/functions/v1/mercadopago-webhook
```

Copiar a assinatura secreta diretamente para `MERCADOPAGO_WEBHOOK_SECRET`. Não colar o segredo em issues, logs públicos ou conversas.

## 4. Vercel

Depois de criar o projeto Supabase e concluir as migrations, cadastrar no ambiente de Production:

- `VITE_SUPABASE_URL`: URL do projeto Supabase de produção.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: chave publicável do projeto de produção.
- `VITE_CHECKOUT_ENABLED`: manter `false` até todos os testes e aprovações.

Apenas o domínio oficial deve ser associado ao domínio de produção e incluído em `CHECKOUT_ALLOWED_ORIGINS`. Os domínios aleatórios de Preview não devem ser permitidos no backend de produção.

## 5. Testes obrigatórios antes de liberar checkout

Executar em sandbox, sem pagamento real:

- Pedido Pix aprovado com pagador de teste e liberação de exatamente um entitlement.
- Repetição do mesmo webhook e notificação fora de ordem, sem duplicar entitlement.
- Assinatura inválida ou notificação divergente, rejeitada.
- Valor, moeda, país, ID de ordem e referência externa divergentes, rejeitados.
- Cancelamento, expiração, reembolso e contestação, com mudança correta do estado e revogação quando aplicável.
- Conta existente e compra já vinculada, sem duplicar compra.
- Duas contas no mesmo aparelho, recuperação de senha e fluxo de backup/restauração.

O endpoint de sandbox deve continuar usando credenciais e ambiente de teste. O pedido de fumaça isolado de R$50 não concede acesso e não substitui uma compra sandbox real aprovada.

## 6. Sequência de ativação

1. Manter `CHECKOUT_ENABLED=false` e `MERCADOPAGO_LIVE_ENABLED=false`.
2. Concluir todos os testes sandbox e confirmar no banco o entitlement esperado.
3. Confirmar os dados públicos do fornecedor na landing page, checkout e documentos finais.
4. O adulto titular aprova domínio, oferta, documentos, termos do Mercado Pago e custos de infraestrutura.
5. Fazer deploy das Edge Functions na produção separada e verificar o webhook antes de abrir o site.
6. Somente com autorização expressa do adulto titular: habilitar `MERCADOPAGO_LIVE_ENABLED=true`, depois habilitar checkout no backend e `VITE_CHECKOUT_ENABLED=true` na Vercel Production.
7. Conferir imediatamente uma compra real autorizada pelo comprador e monitorar os eventos. Não fazer compra de teste com dinheiro real.

## Travas mantidas no projeto atual

- O Supabase atual é apenas Desenvolvimento.
- As Edge Functions atualmente implantadas continuam em sandbox; as alterações com suporte ao modo Production estão somente no código da branch.
- O Preview Vercel permanece sem checkout.
- Produto em `draft`.
- Credenciais do provedor guardadas no Vault; checkout desativado; nenhuma cobrança real iniciada.


## Estado atual da preparação (18/12/2026)

O projeto separado de produção já existe: `pdlvtnumhdsxymuyycli` (sa-east-1). A estrutura do banco foi aplicada e verificada, o produto foi cadastrado como `draft`, e as três Edge Functions de checkout/status/webhook foram implantadas. A Vercel Production já tem URL/chave publicável deste projeto, mas `VITE_CHECKOUT_ENABLED=false` permanece.

As credenciais de produção já foram armazenadas no Supabase Vault. A função `public.get_checkout_secrets()` só pode ser executada por `service_role`; `anon` e `authenticated` não têm permissão. As três Edge Functions foram atualizadas para ler essas chaves no Vault. O modo padrão é produção, mas `MERCADOPAGO_LIVE_ENABLED` e `CHECKOUT_ENABLED` continuam efetivamente `false`; a Vercel Production mantém `VITE_CHECKOUT_ENABLED=false`. A origem atualmente associada ao projeto é `https://projeto-zero-beta-pessoal.vercel.app`.

O webhook de Orders deve apontar para:

```
https://pdlvtnumhdsxymuyycli.supabase.co/functions/v1/mercadopago-webhook
```

Selecionar o evento `Order` em Produção, salvar e copiar a assinatura secreta gerada diretamente para o secret do backend. Confirmar a recepção via simulação do Mercado Pago antes de qualquer pagamento real.

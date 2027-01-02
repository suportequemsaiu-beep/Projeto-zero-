# Homologação da Cakto — Sua Prancheta Digital

**Destinatário:** titular adulto da conta Cakto e do negócio.  
**Status:** roteiro de pré-lançamento; não autoriza ativação de vendas.

## 1. Endereço do webhook

Cadastrar no painel da Cakto, por HTTPS, o endpoint do Supabase de produção:

`https://pdlvtnumhdsxymuyycli.supabase.co/functions/v1/cakto-webhook`

Selecionar os eventos utilizados pelo processador:

- `purchase_approved`
- `purchase_refused`
- `refund`
- `chargeback`
- `pix_gerado`
- `pix_expirado`
- `boleto_gerado`
- `picpay_gerado`
- `openfinance_nubank_gerado`

A função aceita `data` como objeto e como lista. Ela só processa pedidos que correspondem ao Product ID configurado e ao callback opaco de uma compra pendente criada pelo próprio checkout.

## 2. Não confundir os identificadores

A Cakto usa dois identificadores diferentes:

- **URL hospedada do checkout:** link da oferta, no formato `https://pay.cakto.com.br/{id_da_oferta}`.
- **Product ID:** identificador do produto Cakto, normalmente UUID, enviado no objeto `data.product.id` do webhook.

Não substituir um pelo outro. Copiar ambos diretamente do painel/entrega da própria conta; não inventar valores.

## 2.1 Link de acesso enviado por e-mail

O cadastro do produto Cakto oferece o campo `emailAccessLink`, descrito pela Cakto como o link enviado por e-mail para acesso ao conteúdo depois da compra. Configurar esse campo com o endereço público da tela de cadastro:

`https://sua-prancheta-digital.vercel.app/?mode=signup`

Esse endereço é fixo por produto, não é um token de compra e não confirma pagamento. A segurança continua no Supabase: o comprador informa separadamente o **e-mail de acesso** antes de pagar; o webhook confirma o pedido pelo e-mail do pagador e pelo callback; a licença só é vinculada depois que uma conta com o e-mail de acesso confirma o próprio endereço. Se a compra for um presente, o responsável encaminha o link da Cakto à pessoa que usará a Prancheta e informa qual e-mail foi escolhido para receber a licença.

O e-mail digitado no checkout hospedado da Cakto deve continuar sendo igual ao **e-mail do responsável pela compra** informado na página da Prancheta. O **e-mail de acesso** pode ser diferente.

## 3. Configurações no Supabase

No projeto de produção `pdlvtnumhdsxymuyycli`, acessar **Edge Functions → Secrets** e o titular adulto cadastrar:

| Nome | Valor |
|---|---|
| `CAKTO_MODE` | `production` |
| `CAKTO_CHECKOUT_URL` | URL hospedada exata da oferta em `pay.cakto.com.br` |
| `CAKTO_PRODUCT_ID` | Product ID exato da Cakto |
| `CAKTO_WEBHOOK_SECRET` | segredo gerado pela Cakto ao cadastrar o webhook |

O segredo deve ser inserido diretamente no Dashboard pelo titular adulto. Não enviar por chat, e-mail comum, commit, arquivo, captura de tela ou variável `VITE_*`.

O Supabase fornece suas variáveis de runtime padrão. Não copiar service-role keys para o frontend.

A confirmação de e-mail do Supabase Auth precisa continuar ligada. Antes do lançamento, o titular adulto deve confirmar que o projeto tem um SMTP próprio ou Send Email Hook apto a enviar mensagens para endereços de clientes. O SMTP padrão do Supabase Free é restrito a endereços da equipe da organização e tem limite baixo; não é adequado para cadastro público.

## 4. Callback e confirmação

O checkout gera um token aleatório opaco e acrescenta `?callback=<token>` ao link hospedado. O webhook deve devolver esse valor em `data.callback`. A Edge Function compara o hash com a compra pendente correspondente e nunca libera acesso apenas porque o navegador retornou da Cakto.

A documentação da Cakto informa que o recurso de redirecionamento pós-pagamento pode exigir liberação individual pelo Compliance. Se o titular desejar esse retorno automático ao site, deve solicitar a liberação à Cakto e cadastrar a URL HTTPS com o placeholder exato `{{callback}}`. Mesmo com o redirect habilitado, a confirmação de pagamento deve continuar vindo do webhook.

## 5. Homologação: limite importante

A documentação atual da Cakto informa que staging não é liberado a contas de produtores/integradores. O evento genérico **Enviar evento de teste** usa dados fictícios, não cria pedido nem cobrança e serve para testar conectividade e a verificação do segredo; não comprova o fluxo de uma compra real.

A homologação ponta a ponta recomendada pela Cakto ocorre na conta de produção: o titular adulto cria uma oferta temporária de baixo valor, realiza uma compra real e depois reembolsa a venda pelo painel. Isso movimenta dinheiro real. Essa etapa deve ser executada exclusivamente pelo titular adulto, com autorização consciente, e nunca pelo menor ou por esta sessão.

Antes de ativar qualquer cobrança, verificar:
- o webhook recebe o evento com assinatura HMAC válida;
- `data.product.id` corresponde ao Product ID cadastrado;
- `data.callback` corresponde a uma compra pendente;
- aprovação libera acesso somente após o evento assinado;
- recusa/expiração não libera acesso;
- reembolso e chargeback revogam o acesso;
- eventos duplicados não duplicam efeitos;
- a compra pode ser vinculada à conta usando o e-mail de acesso escolhido, mesmo quando for diferente do e-mail do pagador;
- o e-mail de acesso foi confirmado pelo próprio Supabase Auth.

A Cakto informa que respostas HTTP não-2xx não geram retentativa automática. O titular precisa acompanhar o histórico de entregas e reenviar manualmente eventos que falharem.

## 6. Guardas obrigatórias de release

Manter desativados:
- `CAKTO_CHECKOUT_ENABLED`
- `VITE_CAKTO_CHECKOUT_ENABLED`

Não mesclar o PR, não promover a prévia para Production e não alterar o checkout atual até que:
1. backup externo completo e verificável do banco esteja guardado;
2. produto Cakto esteja aprovado/publicado e URL/Product ID estejam confirmados;
3. webhook/segredo estejam configurados com segurança pelo titular adulto;
4. documentos legais e dados comerciais estejam revisados e aprovados pelo responsável adulto;
5. homologação ponta a ponta tenha sido aprovada.

## Referências oficiais

- Webhooks: https://docs.cakto.com.br/conceitos/webhooks
- Ambientes e homologação: https://docs.cakto.com.br/conceitos/ambientes
- Redirect pós-pagamento: https://docs.cakto.com.br/conceitos/redirect-pos-pagamento

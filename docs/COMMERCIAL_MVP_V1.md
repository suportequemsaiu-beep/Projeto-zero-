# Sua Prancheta Digital — escopo comercial inicial

**Status:** preparação técnica; ainda não habilitado para vendas.  
**Branch de trabalho:** `commercial/login-pix-v1`

## Decisões aprovadas

- Produto: **Sua Prancheta Digital**.
- Preço inicial: **R$ 23,00**, pagamento único.
- Meio de pagamento inicial: **somente Pix**.
- Conta do comprador: cadastro e login com e-mail e senha.
- Sem sincronização entre aparelhos na primeira versão.
- Dados do planner permanecem no armazenamento local do aparelho/navegador.
- Exportação e importação manual de backup devem continuar disponíveis.
- Os três botões comerciais da landing page apontarão para o mesmo fluxo de compra, depois de o checkout estar pronto.

## Experiência esperada do comprador

1. A pessoa cria uma conta ou entra antes de iniciar a compra.
2. O servidor cria uma compra pendente vinculada ao usuário autenticado e uma cobrança Pix individual.
3. O cliente paga R$ 23,00.
4. O servidor recebe e valida a notificação do Mercado Pago.
5. A confirmação é processada uma única vez, mesmo que o provedor repita a notificação.
6. A compra aprovada concede o direito de acesso ao planner.
7. A pessoa cria uma conta ou entra com o e-mail associado à compra.
8. O app consulta o direito de acesso no servidor antes de abrir o planner.

A página de retorno do pagamento, um print ou um comprovante enviado pelo comprador **nunca** podem liberar o acesso por conta própria.

## Login e dados locais

- Implementar cadastro, login, logout e recuperação de senha com Supabase Auth.
- Não guardar senhas no app nem no armazenamento local.
- Não habilitar sincronização ou armazenamento em nuvem para os registros do planner nesta versão.
- Separar o armazenamento local por identificador autenticado do usuário, para evitar que duas contas no mesmo navegador compartilhem os mesmos registros.
- Backup exportado deve pertencer ao usuário e a importação deve avisar que pode substituir os dados locais atuais.
- Mostrar aviso claro: os dados ficam neste aparelho/navegador; entrar em outro aparelho não os transfere. Limpar os dados do navegador pode apagá-los se não houver backup.

## Requisitos do pagamento

- Cobrança Pix individual e identificável por compra.
- Criar a cobrança exclusivamente no servidor.
- Guardar o Access Token do Mercado Pago somente em variável secreta de backend.
- Validar assinatura/autenticidade do webhook segundo a documentação atual do Mercado Pago.
- Idempotência por evento e por pagamento, com reconciliação do estado consultado na API do provedor.
- Tratar pagamentos pendentes, aprovados, recusados, expirados, reembolsados e contestados.
- Não confiar em parâmetros de URL, estado do navegador ou dados fornecidos pelo cliente para conceder acesso.
- Os botões **Adquirir Prancheta**, **Quero minha Prancheta** e **Comprar agora** usarão a mesma oferta, preço e fluxo.

## Restrições para não gerar custos

- Manter a organização Supabase no plano Free.
- Não criar projetos ou branches de banco adicionais.
- Não migrar para Pro/Team nem ativar add-ons pagos.
- Não contratar SMTP, domínio, serviço de e-mail, armazenamento ou automação paga.
- Não publicar cobrança real nem colocar Access Token de produção antes da revisão com a responsável.
- Usar ambiente de teste do Mercado Pago durante desenvolvimento.
- Antes de usar funções, banco ou tráfego em produção, conferir os limites incluídos no Free. Não configurar cobrança por excedente nem upgrade automático.

## Bloqueios técnicos atuais

- A restauração do projeto Supabase existente foi aceita, mas a última consulta ainda retornou `COMING_UP`. Não executar consultas ou migrações no banco até o estado `ACTIVE_HEALTHY`.
- A lista de Edge Functions retornou vazia.
- A implantação comercial ainda não tem autenticação conectada à interface, verificação de compra ou webhook.
- O esquema real de compras e entitlements deve ser inspecionado no banco ativo antes de escrever qualquer consulta ou função; não inventar nomes de tabelas/RPCs.
- Acesso à configuração do projeto Vercel não foi confirmado; nenhuma variável de ambiente foi criada.

## Critérios mínimos antes de vender

- Conta nova, login, logout e recuperação de senha testados.
- Usuários diferentes não compartilham dados locais no mesmo aparelho.
- Conta sem compra aprovada não abre o planner.
- Compra de teste aprovada libera acesso uma única vez.
- Webhook inválido, repetido ou fora de ordem não libera acesso indevido.
- Pagamento pendente/recusado/expirado não libera acesso.
- Reembolso/chargeback segue a política de acesso definida.
- Backup exporta e restaura os dados do usuário.
- Os três botões levam ao checkout correto.
- Oferta, limitações do armazenamento local, termos, privacidade e suporte estão claros na página antes de aceitar pagamentos.


## Implementação parcial — autenticação e acesso (16/12/2026)

- Projeto Supabase restaurado e ativo no plano Free da organização.
- Banco inspecionado sem alterar as nove migrations já aplicadas.
- Confirmados: trigger `auth.users` → `private.handle_new_auth_user()`, política de leitura própria em `public.entitlements` e privilégio SELECT para `authenticated`.
- O código comercial usa Supabase Auth para cadastro, login, saída e recuperação de senha.
- A consulta de acesso exige entitlement `planner_access` ativo e dentro do período válido, retornado por `public.entitlements` sob RLS.
- Dados locais separados por identificador autenticado; os dados legados da beta são migrados uma única vez para a primeira conta usada no aparelho.
- Produto de lançamento cadastrado como rascunho: SKU `SUA-PRANCHETA-DIGITAL-001`, R$ 23,00, BRL, pagamento único e entitlement `planner_access`.
- Status do produto permanece `draft`; não aparece no catálogo público e não cria cobranças.
- Pendências: variáveis de ambiente na hospedagem, teste de autenticação, Pix sandbox, webhook validado/idempotente e teste ponta a ponta.
- Nenhum Access Token de produção foi configurado; nenhum pagamento real ou serviço pago foi ativado.


## Nota de isolamento entre contas

O componente principal é remontado ao trocar de usuário e o estado de acesso é associado ao UUID da sessão consultada. Isso evita reutilizar em outra conta o estado React da conta anterior. O armazenamento local usa uma chave por UUID; não há sincronização nem leitura de registros de outro usuário.


## Limite importante do acesso na versão local

A checagem de entitlement no navegador impede o fluxo normal de uso por contas sem compra e consulta o banco sob RLS. Porém, como o planner é entregue como JavaScript ao navegador e seus dados ficam no aparelho, isso não é proteção anticópia absoluta: um usuário tecnicamente experiente pode alterar código executado no próprio navegador. Não anunciar esse mecanismo como DRM ou garantia contra cópias. Para recursos que precisem de proteção forte, a regra deve ser aplicada em operações atendidas pelo servidor.

## Estado de validação

- O seed foi executado duas vezes; a consulta confirmou exatamente um produto e um mapeamento `planner_access`.
- A aplicação ainda não foi compilada nem publicada neste branch. Não há teste de login real porque as variáveis do ambiente de hospedagem ainda não foram configuradas.
- Não há Edge Functions no projeto Supabase; o checkout e o webhook do Mercado Pago continuam pendentes.


## Backend Pix sandbox preparado

- Migration `process_mercadopago_payment_event` aplicada ao Supabase de desenvolvimento como nova migration, sem reescrever as migrations anteriores. A função é `SECURITY DEFINER`, tem `search_path` fixo e EXECUTE concedido somente a `service_role`.
- A migração confere pagamento, referência da compra, valor, moeda, método Pix, e-mail do pagador e modo de teste; processa o evento de forma idempotente; concede `planner_access` apenas após status aprovado; revoga acesso em reembolso, chargeback ou disputa.
- Criadas no repositório as Edge Functions `create-pix-payment` (JWT obrigatório, apenas token `TEST-`) e `mercadopago-webhook` (JWT desligado, mas exige HMAC do Mercado Pago e consulta o pagamento à API antes de atualizar o banco).
- A interface agora tem espaço para mostrar QR Code e Pix Copia e Cola, mas fica escondida/desativada por padrão. Ativar `VITE_CHECKOUT_ENABLED=true` somente após configurar as credenciais e testar tudo em sandbox.
- Os CTAs da landing page agora levam ao fluxo do aplicativo. O usuário cria ou acessa a conta antes de iniciar o pagamento.
- As funções ainda não foram publicadas e não têm secrets configurados; nenhum Pix foi criado.

## Configuração pendente com a responsável

No Supabase Edge Function Secrets, somente após a responsável obter as credenciais de teste:
- `MERCADOPAGO_MODE=test`
- `MERCADOPAGO_ACCESS_TOKEN=TEST-...`
- `MERCADOPAGO_WEBHOOK_SECRET=...`

Na Vercel, no ambiente Preview desta branch:
- `VITE_SUPABASE_URL=https://wgqndgogxmkfnfifmxdh.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...`
- `VITE_CHECKOUT_ENABLED=true` (somente durante os testes de sandbox).

Não inserir Access Token, Webhook Secret ou Supabase secret key no GitHub, em variáveis `VITE_*` ou no código do navegador. O token de produção permanece fora do escopo atual.

## Limitações antes de produção

- O projeto está no plano Free. Monitorar limites de banco, armazenamento, Auth e invocações de Edge Functions; não ativar upgrade, add-ons ou cobrança por excedente.
- O envio de confirmação de cadastro e recuperação de senha depende da configuração de e-mail do Supabase. O serviço padrão tem limites baixos; revisar a configuração e a política de envio antes de abrir para clientes.
- O gate de entitlement no app é controle de acesso para o fluxo comercial, não DRM inviolável: o código e os dados locais são executados no dispositivo do comprador.
- O ambiente atual é de desenvolvimento/teste. Não publicar nem anunciar vendas até revisar termos, privacidade, suporte, reembolso, e-mails e todos os testes de pagamento.


## Dados locais da versão beta

A primeira entrada com uma conta não migra automaticamente dados antigos. Quando houver dados da versão beta neste aparelho, a tela pede uma escolha explícita antes de associá-los a uma conta. A importação só ocorre depois da confirmação; se a pessoa escolher começar sem importar, o conteúdo antigo permanece na chave local compartilhada e não é anexado a essa conta.


## Situação verificada em 17/12/2026

- O workflow `Commercial branch validation` passou nos dois jobs: `npm run build` e `deno check` das duas funções.
- As Edge Functions `create-pix-payment` e `mercadopago-webhook` estão publicadas e ACTIVE no Supabase de desenvolvimento. A primeira exige JWT; a segunda exige a assinatura HMAC do Mercado Pago.
- A criação de Pix exige `MERCADOPAGO_MODE=test`, token com prefixo `TEST-`, conta autenticada e e-mail confirmado, além do produto publicado. O produto continua em `draft`; portanto a função não cria pagamento agora.
- As credenciais Mercado Pago ainda não foram configuradas. Nenhum pagamento de teste ou real foi solicitado.
- O projeto Vercel está associado a uma equipe no plano Hobby, mas as operações de leitura/deployment retornaram 403 (sem permissão). Variáveis de ambiente e preview deployment não foram configurados.
- O checkout do front-end continua desligado por padrão (`VITE_CHECKOUT_ENABLED=false`).

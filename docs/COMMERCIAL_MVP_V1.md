# Sua Prancheta Digital — escopo comercial inicial

**Status:** preparação técnica; ainda não habilitado para vendas.  
**Branch de trabalho:** `commercial/login-pix-v1`

## Decisões aprovadas

- Produto: **Sua Prancheta Digital**.
- Preço inicial: **R$ 23,00**, pagamento único.
- Meio de pagamento inicial: **somente Pix**.
- Conta do comprador: cadastro depois da confirmação do Pix ou login em conta existente, sempre com o mesmo e-mail da compra.
- Sem sincronização entre aparelhos na primeira versão.
- Dados do planner permanecem no armazenamento local do aparelho/navegador.
- Exportação e importação manual de backup devem continuar disponíveis.
- Os três botões comerciais da landing page levam para `/checkout`, sem exigir cadastro antes da compra.

## Experiência esperada do comprador

1. A pessoa informa o e-mail do responsável pela compra na página de checkout.
2. O servidor cria uma compra pendente vinculada ao e-mail, sem exigir conta prévia.
3. O comprador paga R$ 23,00 via Pix.
4. O webhook valida a assinatura e consulta o pagamento diretamente ao Mercado Pago.
5. A confirmação é processada uma única vez, mesmo que o provedor repita a notificação.
6. Somente o status aprovado marca a compra como paga e registra o direito de acesso pendente de vínculo.
7. Depois da aprovação, a pessoa cria uma conta ou entra com o mesmo e-mail confirmado usado na compra; o servidor vincula a compra e libera o acesso.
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

- O Supabase de desenvolvimento está `ACTIVE_HEALTHY` no plano Free.
- As Edge Functions `create-pix-payment` e `mercadopago-webhook` estão publicadas e `ACTIVE`, mas ainda sem credenciais de sandbox do Mercado Pago.
- O produto permanece em `draft`, o checkout está desligado e nenhum pagamento foi criado.
- O Preview da branch comercial está publicado na Vercel; as variáveis públicas de Supabase foram configuradas somente para Preview.
- A configuração de Redirect URLs do Preview foi concluída. O usuário confirmou o fluxo manual de autenticação; a captura de tela mostrou a conta identificada e corretamente bloqueada por ainda não ter compra aprovada.
- A responsável ainda precisa configurar as credenciais de sandbox no Supabase Edge Function Secrets. Não colocar segredos em GitHub, na Vercel como `VITE_*` ou no chat.
- Não alterar as nove migrations históricas; as mudanças de pagamento estão em uma migration nova já aplicada.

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

- Projeto Supabase ativo (`ACTIVE_HEALTHY`) e organização no plano Free.
- Banco inspecionado sem alterar as nove migrations já aplicadas.
- Confirmados: trigger `auth.users` → `private.handle_new_auth_user()`, política de leitura própria em `public.entitlements` e privilégio SELECT para `authenticated`.
- O código comercial usa Supabase Auth para cadastro, login, saída e recuperação de senha.
- A consulta de acesso exige entitlement `planner_access` ativo e dentro do período válido, retornado por `public.entitlements` sob RLS.
- Dados locais separados por identificador autenticado; dados legados da beta só são vinculados após confirmação explícita da pessoa.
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
- O build e o type-check passaram no GitHub Actions. Existe preview READY na Vercel; ainda não houve teste manual de cadastro, confirmação de e-mail e recuperação de senha.
- As duas Edge Functions estão publicadas e ACTIVE no projeto de desenvolvimento. O checkout segue desativado e as credenciais Mercado Pago de sandbox ainda não foram configuradas.


## Backend Pix sandbox preparado

- Migration `process_mercadopago_payment_event` aplicada ao Supabase de desenvolvimento como nova migration, sem reescrever as migrations anteriores. A função é `SECURITY DEFINER`, tem `search_path` fixo e EXECUTE concedido somente a `service_role`.
- A migração confere pagamento, referência da compra, valor, moeda, método Pix, e-mail do pagador e modo de teste; processa o evento de forma idempotente; concede `planner_access` apenas após status aprovado; revoga acesso em reembolso, chargeback ou disputa.
- Criadas no repositório as Edge Functions `create-pix-payment` (JWT obrigatório, apenas token `APP_USR-`) e `mercadopago-webhook` (JWT desligado, mas exige HMAC do Mercado Pago e consulta o pagamento à API antes de atualizar o banco).
- A interface agora tem espaço para mostrar QR Code e Pix Copia e Cola, mas fica escondida/desativada por padrão. Ativar `VITE_CHECKOUT_ENABLED=true` somente após configurar as credenciais e testar tudo em sandbox.
- Os três CTAs da landing page levam a `/checkout`. O comprador informa o e-mail e paga primeiro; a criação/entrada na conta acontece somente depois da aprovação do Pix.
- As funções foram publicadas no Supabase de desenvolvimento. Nenhum secret do Mercado Pago foi configurado; nenhum Pix foi criado.

## Configuração pendente com a responsável

No Supabase Edge Function Secrets, somente após a responsável obter as credenciais de teste:
- `MERCADOPAGO_MODE=test`
- `MERCADOPAGO_ACCESS_TOKEN=APP_USR-...`
- `MERCADOPAGO_WEBHOOK_SECRET=...`

Na Vercel, no ambiente Preview da branch comercial, já estão configurados:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_CHECKOUT_ENABLED=false`

A flag deve permanecer `false` até a responsável configurar as credenciais de sandbox e todos os testes serem aprovados.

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
- O endpoint legado `create-pix-payment` exige conta autenticada e e-mail confirmado. O endpoint atual de visitante `create-guest-pix-payment` permite criar Pix apenas com `MERCADOPAGO_MODE=test`, token de teste com prefixo `APP_USR-` e produto em `draft` (modo sandbox). O webhook também exige `MERCADOPAGO_MODE=test`, token `APP_USR-`, assinatura HMAC válida e rejeita notificações de pagamentos com `live_mode` diferente de `false`.
- As credenciais Mercado Pago ainda não foram configuradas. Nenhum pagamento de teste ou real foi solicitado.
- O projeto Vercel está no plano Hobby. As variáveis públicas de Supabase e a flag de checkout desligada foram configuradas somente para o Preview da branch comercial. O preview foi publicado e está READY.
- O checkout do front-end continua desligado por padrão (`VITE_CHECKOUT_ENABLED=false`).


## Estado atual e próximo passo manual

**Ambiente publicado para testes (não produção):**
- Preview Vercel: `https://projeto-zero-beta-pessoal-git-commerc-8977b6-simplicioj960-3121.vercel.app`
- Branch: `commercial/login-pix-v1`
- As três variáveis de Preview foram verificadas. `VITE_CHECKOUT_ENABLED=false`.
- Supabase: `ACTIVE_HEALTHY`, organização `Free`; duas Edge Functions `ACTIVE`.
- Produto ainda `draft`; consulta confirmou zero compras, zero tentativas de pagamento, zero eventos de pagamento e zero entitlements desse produto.

**Configuração do Supabase Auth (concluída em 17/12/2026):**
- O padrão de Preview `https://*-simplicioj960-3121.vercel.app/**` foi adicionado à lista de Redirect URLs permitidas.
- O endereço temporário de Preview não foi definido como Site URL de produção.
- O usuário informou que concluiu os testes manuais de cadastro, confirmação/retorno de e-mail, login e recuperação. A tela de conta identificada sem compra aprovada foi observada e corresponde ao bloqueio esperado.

**Configuração do Mercado Pago pela responsável, somente em sandbox:**
- Adicionar no Supabase Edge Function Secrets: `MERCADOPAGO_MODE=test`, `MERCADOPAGO_ACCESS_TOKEN=APP_USR-...` e `MERCADOPAGO_WEBHOOK_SECRET=...`.
- As credenciais não devem ser enviadas por chat, colocadas no GitHub ou armazenadas em variáveis `VITE_*`.
- Depois, fazer testes com contas de sandbox próprias do provedor. Não publicar o produto, ativar o checkout ou usar credenciais de produção até concluir os testes.

**Revisão de segurança do Supabase:**
- O linter sinaliza quatro funções antigas de notas/sincronização por serem `SECURITY DEFINER` executáveis por usuários autenticados. Elas foram inspecionadas: usam `auth.uid()`, validam propriedade do registro/dispositivo e têm `search_path` vazio; não foram bloqueadas para não quebrar recursos existentes. A função nova de processamento de pagamento é executável somente por `service_role`.
- A proteção contra senhas vazadas está desativada. A documentação atual do Supabase indica que esse recurso exige plano Pro ou superior; mantivemos o plano Free, sem upgrade ou cobrança.
- Não há alertas de performance ou saúde no resultado atual do Supabase Issues.

**Critérios ainda não concluídos:** testar duas contas diferentes no mesmo aparelho; executar o fluxo Pix completo em sandbox; testar eventos repetidos/fora de ordem e reembolso/disputa; definir canal de suporte; revisar termos, privacidade e política de reembolso para o público infantil com a responsável; manter o inventário das artes próprias dos temas atualizado e guardar os arquivos-fonte originais.


## Proteção adicional contra compras Pix simultâneas (17/12/2026)

- Aplicada a migration `20261217170951_enforce_single_active_pix_purchase_per_user`.
- O índice único parcial `purchases_one_active_mercado_pago_per_user` permite no máximo uma compra Mercado Pago por usuário nos estados `created` ou `pending`. A proteção é aplicada no banco, inclusive quando duas solicitações chegam ao mesmo tempo.
- A Edge Function `create-pix-payment` está na versão 2 e responde com HTTP 409 e uma mensagem específica quando outra solicitação já reservou uma compra em andamento.
- A existência do índice e a publicação da versão 2 foram verificadas. A concorrência ainda não foi simulada por um teste real de pagamento, pois o produto continua em `draft` e não há credenciais sandbox.
- Nenhum pagamento ou tentativa de pagamento foi criado por essa mudança.


## Reconciliação de Pix pendente (17/12/2026)

- A Edge Function `create-pix-payment` está na versão 3.
- A consulta de compras pendentes não expira mais após 30 minutos; isso mantém o fluxo alinhado ao índice único parcial que protege compras em `created` ou `pending`.
- Quando o Mercado Pago confirma que o pagamento anterior foi `rejected`, `cancelled` ou `expired`, o backend atualiza a tentativa e encerra a compra anterior antes de permitir nova tentativa.
- Quando o provedor ainda informa `pending`, está indisponível ou retorna estado não terminal, o backend mantém o bloqueio e não cria outra cobrança. Se o prazo do QR venceu mas o status ainda consta pendente, a interface recebe uma explicação para aguardar a reconciliação.
- Os estados e detalhes possíveis foram conferidos na documentação oficial do Mercado Pago. A reconciliação ainda precisa de teste em sandbox; não há credenciais configuradas e não foi criada nenhuma cobrança.


## Ajustes de produto e identidade visual (17/12/2026)

- A experiência infantil deixa de exibir a seção Financeiro na navegação lateral e no menu móvel. O código e os dados antigos não foram apagados; a função fica fora do caminho principal enquanto o produto é direcionado a crianças.
- A identidade visível do aplicativo, das exportações e da instalação PWA foi alinhada ao nome comercial **Sua Prancheta Digital**. As chaves internas de armazenamento foram preservadas para não perder dados já salvos.
- A informação detalhada sobre armazenamento local permanece na área de Privacidade e uso e nas orientações de backup, em vez de ser repetida nas telas de login e conta identificada.

- A landing page mostra R$ 23,00 como pagamento único, sem mensalidade. Os três CTAs levam ao checkout de visitante (`/checkout`); o Pix permanece desativado no Preview até os testes com a responsável.
- O cache do shell PWA foi atualizado para `projeto-zero-shell-v13` para que instalações existentes busquem o novo manifesto e os arquivos atualizados.


## Auditoria de prontidão da branch comercial (17/12/2026)

### Itens confirmados

- A execução GitHub Actions `Commercial branch validation` run `50122952567` terminou com sucesso. Os jobs `Build the web app` e `Type-check Supabase Edge Functions` passaram.
- A implantação Vercel da branch `commercial/login-pix-v1` para o commit `d2400a3b4f07391cda038d0ad261db3d2ef911de` está `READY`; o Preview usa somente variáveis direcionadas à branch e ao ambiente Preview.
- A variável `VITE_CHECKOUT_ENABLED` permanece `false`; o projeto não recebeu configuração de produção e a página de compra continua sem gerar pagamentos.
- O manifesto e o shell PWA usam o nome comercial. O cache do service worker foi elevado para `projeto-zero-shell-v13` para forçar atualização dos arquivos instalados.
- O código contém exatamente 23 temas; o número divulgado na landing page confere com o catálogo da aplicação.
- A landing page contém três CTAs para o checkout de visitante e mostra R$ 23,00 como pagamento único. No Preview, a tela é apenas de preparação porque o Pix segue desativado.
- O produto `SUA-PRANCHETA-DIGITAL-001` permanece em `draft`, com preço 23.00 BRL e intervalo `one_time`. A consulta de banco confirmou zero compras, zero tentativas de pagamento e zero eventos de pagamento.
- As Edge Functions `create-pix-payment` (versão 3), `create-guest-pix-payment` (versão 3), `get-guest-purchase-status` (versão 2) e `mercadopago-webhook` (versão 1, assinatura HMAC) estão `ACTIVE`.
- As migrations novas de processamento Pix e prevenção de cobranças simultâneas constam no histórico do banco; as nove migrations antigas foram preservadas.
- As verificações Supabase de performance e saúde não retornaram findings. O linter de segurança mantém um aviso de proteção contra senhas comprometidas desativada e quatro funções antigas `SECURITY DEFINER`; estas quatro foram inspecionadas anteriormente e não foram alteradas para evitar regressão.

### Pendências que ainda bloqueiam venda

- Não existe teste de integração ponta a ponta com Mercado Pago sandbox registrado. A compilação e o type-check não substituem esse teste.
- O checkout deve continuar desligado e o produto em rascunho até a responsável configurar credenciais de teste, executar a compra de sandbox e validar confirmação, repetição de webhook, expiração, reembolso e disputa.
- A landing page ainda não apresenta páginas/links finais para termos de uso, política de privacidade, reembolso e contato de suporte. Esses documentos e o canal de atendimento precisam ser definidos e revisados pela responsável antes de qualquer venda.
- A imagem atualmente incorporada ao tema Mundo dos Carros em `src/car-character-data.js` foi inspecionada visualmente: é um carro vermelho antropomórfico genérico, sem logotipos, número de corrida ou elementos identificadores evidentes do Relâmpago McQueen. O usuário confirmou que o personagem anterior foi retirado e substituído por um carro próprio criado para o produto. A antiga pendência de autorização do McQueen foi, portanto, removida desta auditoria.
- Foi adicionado um teste de regressão com Node.js para a rota `/checkout`, os três CTAs, o rewrite da Vercel e o checkout Pix desativado por padrão. Ainda não há teste automatizado de navegador/interface nem integração real com Supabase/Mercado Pago; as interações de tela continuam exigindo teste manual em aparelhos reais.
- O recurso de leaked-password protection no Supabase permanece desativado; sua habilitação exigiria mudança de plano, que não foi feita para evitar custos. Os avisos das quatro funções antigas permanecem registrados para revisão futura.

### Decisão de estado

O status `draft` do produto e `VITE_CHECKOUT_ENABLED=false` são intencionais e corretos para a etapa atual. Não publicar o produto, não ativar checkout, não configurar chaves de produção e não promover a branch Preview para produção nesta fase.


- Correção da auditoria do tema Carros (17/12/2026): a imagem ativa foi aberta e conferida, e o registro de risco referente ao McQueen foi retirado. A arte ativa corresponde ao carro próprio informado pelo usuário.

## Integração Mercado Pago pela Orders API (18/12/2026)

- A aplicação foi criada no Mercado Pago com **Checkout Transparente** e **API de Orders**. A integração usa `POST /v1/orders`, consulta por `GET /v1/orders/{id}) e notificações do tipo `order`.
- O fluxo de visitante cria uma ordem Pix com método `pix` / `bank_transfer`, valor fixo de R$ 23,00, vencimento de 30 minutos e chave de idempotência. A retomada de uma tentativa reutiliza a mesma ordem ou a mesma chave de idempotência para evitar duplicidade.
- O webhook valida a assinatura HMAC, consulta novamente a ordem no Mercado Pago e confere a referência externa, o ID da ordem, o valor, o país brasileiro e o meio de pagamento. A validação usa os campos documentados na resposta da Orders API; não depende de um campo `currency` ou de `payer.email` no objeto retornado pela consulta.
- A migration `20261218202025_mercadopago_orders_api.sql` cria a função inicial `process_mercadopago_order_event`. A migration `20261218202922_mercadopago_orders_response_contract.sql` ajusta sua assinatura ao contrato documentado da resposta Orders API. A migration `20261218203030_mercadopago_orders_preserve_status_reference.sql` mantém a referência de consulta para que a interface mostre o estado de ordens encerradas. A função é restrita a `service_role` e processa eventos idempotentemente; só concede `planner_access` quando a ordem e o pagamento estão em `processed`.
- O endpoint legado `create-pix-payment`, baseado na antiga Payments API, foi aposentado com resposta HTTP 410. O fluxo comercial usa `create-guest-pix-payment`.
- O CORS das funções reconhece o alias da branch e os domínios aleatórios de deploy do Preview da Vercel, limitados ao sufixo do projeto.

### Configuração manual ainda necessária pela responsável

1. No painel da aplicação Mercado Pago, selecionar o ambiente **Teste** e configurar Webhooks para o tópico **Order**.
2. Usar como URL de notificação: `https://wgqndgogxmkfnfifmxdh.supabase.co/functions/v1/mercadopago-webhook`.
3. Depois de salvar, copiar a assinatura secreta mostrada e inseri-la diretamente em **Supabase > Edge Functions > Secrets**.
4. Na mesma área do Supabase, cadastrar `MERCADOPAGO_MODE=test`, o Access Token obtido no ambiente Teste como `MERCADOPAGO_ACCESS_TOKEN` e a assinatura do webhook como `MERCADOPAGO_WEBHOOK_SECRET`.

O Access Token e a assinatura secreta devem ficar somente nos secrets do backend. Nunca devem ir para o GitHub, variáveis `VITE_*`, código do navegador, capturas de tela ou mensagens de chat.

### Estado de segurança

- `VITE_CHECKOUT_ENABLED=false) deve permanecer assim.
- O produto permanece `draft`; a branch é somente Preview e não deve ser mesclada em `main` nem promovida para produção.
- Nenhum pagamento real foi autorizado. Não usar credenciais de Produção, não ativar o checkout e não executar compras. A validação ponta a ponta em sandbox ainda está pendente.
- A tela do Mercado Pago “Já fiz isso” só deve ser marcada depois da implementação e da configuração do webhook terem sido verificadas; não instala o SDK automaticamente.
- Build e testes automatizados não substituem um teste de integração ponta a ponta. Ele ainda depende das configurações da responsável e de autorização expressa para um teste de sandbox sem dinheiro real.

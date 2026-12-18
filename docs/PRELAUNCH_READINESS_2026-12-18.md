# Auditoria de prontidão comercial — 18/12/2026

## Resultado

A versão comercial está tecnicamente preparada em ambiente de teste, mas **não está pronta para receber compradores nem deve ser anunciada como disponível para venda**.

## O que foi confirmado

- Branch de trabalho: `commercial/login-pix-v1`, commit `7c9f2209174c306a3a21b14ceaf806e6c53eb1e4`.
- GitHub Actions, execução 82: compilação do app e verificação de tipos das Edge Functions concluídas com sucesso.
- Vercel: Preview da branch comercial em estado `READY`.
- O Preview tem somente as variáveis públicas do Supabase e `VITE_CHECKOUT_ENABLED=false`.
- O único projeto Supabase conectado é `Projeto Zero - Desenvolvimento`; não há projeto separado de produção na conta conectada.
- Edge Functions de sandbox e webhook estão ativas no projeto de desenvolvimento.
- Um pedido Pix de sandbox foi criado e consultado. O Mercado Pago enviou uma notificação real de teste ao webhook e recebeu HTTP 200.
- Esse pedido continua em `action_required`; não houve confirmação de pagamento aprovado.
- As tabelas `purchases`, `payment_attempts`, `payment_events` e `entitlements` continuam com zero registros.
- Produto `SUA-PRANCHETA-DIGITAL-001`: R$ 23,00, pagamento único, status `draft`.

## Bloqueios para o lançamento

1. **Backend de produção:** criar e configurar um ambiente Supabase de produção separado, sem reutilizar o banco de desenvolvimento. Antes de qualquer criação, verificar o custo e o plano para não gerar cobranças.
2. **Credenciais de produção:** a responsável pela conta deverá configurar as credenciais de produção do Mercado Pago diretamente nos segredos do backend, nunca no navegador, GitHub ou chat.
3. **Pagamento aprovado ponta a ponta:** ainda falta validar, em sandbox, que um pagamento aprovado libera exatamente um acesso; também testar notificações repetidas, assinatura inválida, cancelamento, expiração e reembolso.
4. **Autenticação e dados:** ainda falta concluir o teste de duas contas diferentes no mesmo aparelho e validar exportação/restauração do backup.
5. **Informações comerciais e proteção infantil:** a landing page não contém links ou textos de Termos, Política de Privacidade, reembolso/cancelamento ou contato/suporte. Esses materiais devem ser definidos e revisados com a responsável antes de coletar dados ou vender a crianças.
6. **Publicação:** a implantação de produção atual continua vinculada ao commit antigo da branch `main`; a branch comercial está somente em Preview. A publicação comercial deve ocorrer apenas depois de todos os itens acima.

## Travas que devem permanecer

- `VITE_CHECKOUT_ENABLED=false`.
- Produto em `draft`.
- Nenhum Access Token de produção configurado.
- Nenhuma cobrança real, anúncio pago ou ativação comercial.
- Não mesclar `commercial/login-pix-v1` para `main` nem publicar a versão comercial em produção sem autorização explícita da responsável e validação completa.

## Próxima ordem de trabalho

1. Concluir os testes que podem ser feitos no ambiente atual sem pagamento real.
2. Preparar os textos comerciais e de privacidade para revisão da responsável.
3. Só então planejar a separação/configuração de produção, depois de conferir custos e disponibilidade do plano.
4. Fazer a publicação e ativação comercial apenas quando os critérios de lançamento estiverem satisfeitos.


## Atualização de pré-lançamento — revisão de 18/12/2026

### Trabalho concluído nesta revisão

- O checkout e o cadastro após compra agora exigem declaração afirmativa de adulto maior de 18 anos que seja pai, mãe ou responsável legal pela criança.
- A função `create-guest-pix-payment` valida essa declaração e registra no pedido o horário da declaração e as versões dos documentos apresentados.
- Migration `record_guardian_commerce_consent` aplicada somente ao Supabase de desenvolvimento; as três colunas foram verificadas no catálogo do banco.
- A Edge Function `create-guest-pix-payment` foi atualizada para a versão 8 no ambiente de desenvolvimento.
- A apresentação, checkout e tela de cadastro passaram a apontar para páginas de Termos, Privacidade, Reembolso e Suporte.
- As quatro páginas foram criadas como **rascunhos visivelmente marcados**. Os campos individuais de identificação do fornecedor foram retirados temporariamente das páginas públicas a pedido do usuário; a identificação completa continua pendente para a versão final. Não são documentos finais.
- A nota de privacidade dentro do aplicativo foi atualizada para esclarecer armazenamento local, ausência de sincronização/backup automático e uso do e-mail do adulto na conta e compra.
- GitHub Actions, execução 98, passou nos dois jobs: build + testes de regressão, e verificação de tipos das Edge Functions.
- O Preview do commit `266d78bd889821d71575b57021a5c3b81649469e` está `READY`; as páginas legais e o checkout retornaram HTTP 200.

### Pendências reais antes de abrir vendas

1. **Identificação do fornecedor e atendimento:** o adulto titular deve preencher nome civil/empresarial, CPF/CNPJ quando aplicável, endereço físico, e-mail de suporte e e-mail de privacidade, além de definir um horário e prazo real de atendimento. Não preencher esses dados com informações presumidas.
2. **Revisão jurídica e proteção infantil:** os documentos são rascunhos e precisam de revisão pelo adulto titular, inclusive sobre a base legal e a forma adequada de autorização parental, avisos claros e melhor interesse da criança. A declaração no checkout é apenas uma camada de segurança; não substitui a análise jurídica/LGPD.
3. **Direitos de imagem e marcas:** antes de monetizar, inventariar imagens, personagens e marcas de terceiros usados nos temas. Obter licença escrita ou substituir por ilustrações originais os materiais sem autorização comercial comprovada.
4. **Produção e pagamentos:** ainda não existe projeto Supabase de produção separado/configurado; o ambiente ativo é de desenvolvimento e usa token/segredo sandbox. O webhook e a função de criação continuam em modo de teste. É necessário projeto/backend de produção, segredos reais configurados pelo adulto titular e verificação do plano/custos antes de qualquer criação ou ativação.
5. **Teste de compra aprovada:** o pedido sandbox criado anteriormente permanece em estado pendente (`action_required`). Portanto, ainda não foi verificada a transição de pagamento aprovado até entitlement/acesso. Também faltam testes de repetição/ordem de eventos, cancelamento, expiração, reembolso e disputa.
6. **Autenticação e recuperação:** concluir o teste de isolamento entre duas contas no mesmo aparelho, exportação/restauração de backup e envio confiável de confirmação de e-mail e recuperação de senha. O SMTP padrão pode ter limites; não contratar SMTP nem mudar plano sem análise prévia de custos e autorização do adulto titular.

### Controles que seguem obrigatórios

- `VITE_CHECKOUT_ENABLED=false` no Preview.
- Produto `SUA-PRANCHETA-DIGITAL-001` permanece `draft`.
- Nenhum segredo/token de produção configurado.
- Nenhuma cobrança real iniciada e nenhum serviço pago contratado.
- A branch comercial não foi mesclada em `main` e não foi promovida para produção.
- Os documentos legais continuam com aviso de rascunho e placeholders; não remover os avisos nem apresentar as páginas como políticas finais.


## Atualização após confirmação do responsável — 18/12/2026

O usuário informou que os itens de revisão de privacidade/documentos e os direitos comerciais das artes (itens 2 e 3 da lista anterior) já foram concluídos com o adulto responsável. Esta auditoria registra essa confirmação e não solicita que esses mesmos itens sejam refeitos. O titular deve manter os registros de revisão/licenças arquivados para sua própria documentação.

### Preparação técnica adicional para produção

- O código-fonte agora prevê os modos `test` e `production`, mas produção exige simultaneamente `MERCADOPAGO_MODE=production`, `MERCADOPAGO_LIVE_ENABLED=true`, `CHECKOUT_ENABLED=true`, versões finais de Termos e Privacidade, credencial do backend e origem exata cadastrada.
- A função de criação de Pix nega a solicitação por padrão quando `CHECKOUT_ENABLED` não é exatamente `true`; produção também é bloqueada se qualquer versão legal ainda começar com `draft-`.
- Em produção, CORS aceita somente origens canônicas explicitamente cadastradas; padrões flexíveis de domínios Preview são aceitos somente em teste.
- O webhook confere `notification.live_mode` com o modo configurado. O teste isolado do sandbox é recusado em modo de produção.
- A migration `20261218222000_allow_production_order_events.sql` prepara a função idempotente do banco para aceitar eventos de ambos os modos, mas rejeita `live_mode` nulo e mantém execução somente por `service_role`. Ela ainda não foi aplicada em nenhum banco.
- Essas alterações estão apenas no código da branch e no Preview. Não foram implantadas nas Edge Functions do Supabase e não há produção criada ou configurada.

### O que ainda depende de ações fora do código

1. **Projeto Supabase separado:** ainda não há ambiente de produção. Não foi criado, porque a criação pode alterar a cobrança e exige escolher explicitamente a organização de destino. A organização conectada atualmente aparece no plano Free e há somente um projeto de desenvolvimento listado.
2. **Credenciais Mercado Pago:** o adulto titular precisa ativar o ambiente Produção em sua própria conta, preencher os dados do negócio e aceitar os termos do provedor. O Access Token e a chave secreta do webhook devem ser inseridos diretamente nos secrets do Supabase de produção, nunca compartilhados no chat. O Mercado Pago informa que a ativação de produção exige preencher setor de atuação e site do negócio.
3. **Domínio oficial:** ainda não existe domínio próprio verificado neste projeto; o endereço final deve ser definido antes de preencher `CHECKOUT_ALLOWED_ORIGINS` e ativar produção.
4. **Teste ponta a ponta:** não foi simulado pagamento real. O teste de compra aprovada/entitlement deve ocorrer primeiro em sandbox com um pagador de teste do Mercado Pago e aprovação do adulto titular. O webhook e a reconciliação de pagamento não foram implantados em produção.

### Travas obrigatórias

- A variável de frontend `VITE_CHECKOUT_ENABLED` permanece `false`.
- O produto continua `draft`.
- Não há credenciais de produção nem projeto Supabase de produção.
- Não houve cobrança real nem contratação de serviço pago.
- Não mesclar a branch comercial nem publicar em produção até a implantação separada, validação ponta a ponta e aprovação do adulto titular.


## Atualização — canal público de atendimento

- E-mail de atendimento informado: simplicioj960@gmail.com.
- E-mail inserido na apresentação, checkout, Termos, Privacidade, Reembolso e Suporte da branch comercial.
- O endereço residencial não foi inserido nem publicado.
- Os documentos continuam identificados como rascunhos enquanto os demais dados obrigatórios do fornecedor e a revisão final não estiverem resolvidos. O checkout continua desativado.


## Atualização operacional — 18/12/2026 (produção isolada)

- Projeto Supabase de produção criado e ativo na região São Paulo: `pdlvtnumhdsxymuyycli`.
- Estrutura de banco copiada sem dados pessoais ou dados de usuários: 68 tabelas públicas, todas com RLS; 69 políticas; 58 funções; 90 gatilhos; 106 índices secundários; constraints e permissões reproduzidas.
- Funções `create-guest-pix-payment`, `get-guest-purchase-status` e `mercadopago-webhook` implantadas na produção (versão 1, status ACTIVE).
- Produto `SUA-PRANCHETA-DIGITAL-001` cadastrado em produção: R$ 23,00, BRL, pagamento único, status `draft`.
- Variáveis Vercel Production `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` apontam para o Supabase de produção. `VITE_CHECKOUT_ENABLED=false` foi mantida deliberadamente.
- As credenciais e a assinatura secreta de produção do Mercado Pago ainda não foram configuradas no Supabase. Sem elas, o endpoint de criação não pode gerar Pix; o webhook não pode validar eventos reais.
- A validação sandbox aprovada ponta a ponta ainda não foi executada no novo ambiente. O produto continua `draft`; nenhum pedido, pagamento ou entitlement de produção foi criado.
- O branch comercial permanece separado de `main`; o deployment validado está em Preview, não como site comercial de produção.
- Termos, Privacidade, Reembolso e Suporte continuam exibindo aviso de rascunho. Os campos individuais de identificação do fornecedor foram retirados temporariamente das páginas públicas a pedido do usuário; o e-mail público de atendimento foi mantido. A identificação completa segue pendente e deverá ser incluída pelo titular antes de qualquer venda. Não remover os avisos nem apresentar os documentos como finais enquanto a identificação exigida pelo regime aplicável não estiver resolvida.
- O Decreto nº 7.962/2013, art. 2º, determina divulgação em local de destaque de identificação do fornecedor (CPF/CNPJ quando aplicável) e endereço físico e eletrônico. A publicação só com e-mail, mantendo demais dados disponíveis apenas após solicitação, não foi validada como suficiente para contratação online.
- A auditoria de Supabase concluiu; permanecem 5 alertas de segurança para funções `SECURITY DEFINER` acessíveis a usuários autenticados. As permissões foram ajustadas para corresponder às permissões de produção do banco de desenvolvimento; não foram ampliadas.

### Regra de encerramento do trabalho

Consultar `docs/LAUNCH_PRIORITY_REMINDER.md` antes de encerrar cada trabalho. Priorizar concluir tarefas executáveis, registrar bloqueios externos com clareza e nunca declarar pronto sem validação real.

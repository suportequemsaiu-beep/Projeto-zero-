# Projeto Zero — Decisões pendentes v0.6

O pacote é uma base de desenvolvimento. Os itens abaixo precisam ser resolvidos antes de produção.

## A. Execução e validação do banco

1. Aplicar migrations 001–007 em Supabase PostgreSQL 15+ isolado.
2. Guardar logs completos e corrigir erros de compilação/execução.
3. Executar `tests/001_schema_preflight.sql`.
4. Executar o fluxo de notas com dois usuários em `tests/002_notes_rpc_flow.sql`.
5. Testar RLS e privilégios com usuários A/B, `anon`, `authenticated` e `service_role`.
6. Validar constraints, triggers comuns e constraint triggers diferidos.
7. Testar rollback, backup e restauração.
8. Fazer revisão independente das RPCs `SECURITY DEFINER` e das permissões.

## B. Camada de servidor ainda não implementada

1. Endpoints/serviços para criação e confirmação de compra e ativação de conta.
2. Processamento de webhooks de pagamento com assinatura, idempotência e reconciliação.
3. Criação/revogação dos entitlements quando compra, reembolso parcial, chargeback ou assinatura mudarem de estado.
4. No reembolso parcial, revogar somente itens que foram efetivamente reembolsados; não conceder novo entitlement a partir de pedido parcialmente reembolsado.
5. Operações financeiras atômicas para receita, despesa, transferência, ajuste, reembolso, compra parcelada e pagamento de fatura.
6. Implementar `client_operation_id`/idempotência em todas as operações offline e multi-registro.
7. Consultas oficiais para saldo atual, saldo histórico, previsão de caixa, orçamento e resumo do Dashboard.
8. Serviço para gerar ocorrências recorrentes de Agenda, Tarefas e Finanças em janela limitada.
9. Serviço de envio de lembretes e notificações, com fila, retry e prevenção de duplicidade.
10. Rotinas de exportação de dados e exclusão/anonimização da conta.

## C. Catálogo, temas e produtos

1. Definir os quatro temas-base e inserir seeds revisados para Luxury, Coquette, Dark Academia e Botanical.
2. Definir os produtos comerciais iniciais e suas matrizes de direito (`product_entitlement_items`).
3. Definir campos e tela de personalização por tema; `user_theme_preferences` ainda não existe no banco.
4. Definir se os temas incluídos no Planner Essencial também terão entitlements próprios, ou se serão parte do entitlement geral do planner. A arquitetura atual permite que o produto planner conceda `planner_access` e temas individuais.
5. Definir processo para publicar e versionar novos temas; produtos já vendidos não podem mudar de matriz de direito.
6. Definir preço, SKU, moeda, tributação e política de reembolso somente após validação comercial, jurídica e do provedor.

## D. Financeiro

1. Aplicar e testar operações atômicas e constraints diferidas em PostgreSQL real.
2. Definir consulta oficial de saldo e tratar contas com data-base histórica.
3. Definir ciclos de fatura para dia 29–31, meses curtos, virada de ano e regras do emissor.
4. Implementar atribuição automática de parcelas às faturas.
5. Implementar distribuição de centavos em parcelas e provar soma exata.
6. Definir quando uma parcela passa de `scheduled` para `posted` e rotina de fechamento de fatura.
7. Definir consumo de orçamento para compra no cartão (competência da parcela ou data da compra), reembolsos e pagamentos parciais.
8. Definir limites/alertas de crédito como indicador, não bloqueio automático na v1 (proposta atual).
9. Definir política de estornos, cancelamento de compra parcelada e reembolsos no cartão para expansão.
10. Definir retenção, exportação e exclusão/anônimização de dados financeiros sem violar histórico e obrigações legais.
11. Validar arredondamento, moedas futuras e precisão monetária.

## E. Notificações e sincronização

1. Criar migrations para `notifications`, `notification_jobs` e `push_subscriptions`.
2. Criar tabela/estrutura para `sync_operations`, idempotência e versão de registros.
3. Definir política de notificações vencidas, agrupamento, silêncio e mensagens essenciais.
4. Definir retenção da central de notificações e da lixeira de notas.
5. Definir estratégia de conflito offline por domínio; notas usam CAS, outros módulos precisam de estratégia equivalente.

## F. Privacidade, segurança e operação

1. Aprovar termos, política de privacidade e avisos de tratamento de dados conforme LGPD.
2. Definir retenção e exclusão/anonimização por tipo de registro.
3. Resolver o fluxo de exclusão de Auth user: transações financeiras confirmadas são históricas/imutáveis e bloqueiam cascata simples.
4. Rever privilégios efetivos e RLS após aplicação real, incluindo views, RPCs, funções e papéis.
5. Definir backup, restauração, monitoramento e resposta a incidentes.
6. Definir limites de upload, tamanho de nota, quantidade de registros e políticas antiabuso.
7. Para contratação de provedor, hospedagem, pagamento e Open Finance, cumprir os requisitos de idade e envolver responsável quando exigido; não contornar restrições contratuais.

## G. Escopo e custos

1. Confirmar o escopo final da primeira versão com cartões básicos, parcelamentos e faturas.
2. Estimar custo de banco, armazenamento, tráfego, funções, e-mail e push.
3. Não iniciar Open Finance antes de validar fornecedor, cobertura, consentimentos, preço e custo recorrente por usuário.
4. Definir planos de contingência e exportação se o serviço for encerrado.
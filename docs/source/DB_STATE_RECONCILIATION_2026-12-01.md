# Projeto Zero — reconciliação do banco de dados (2026-12-01)

## Resultado executivo

O projeto Supabase correto foi identificado e consultado em modo de leitura:

- Projeto: **Projeto Zero - Desenvolvimento**
- Project ref: `wgqndgogxmkfnfifmxdh`
- Região: `sa-east-1`
- PostgreSQL: `17.12.0.002`
- Estado observado: `ACTIVE_HEALTHY`

**Conclusão:** o pacote `projeto_zero_migrations.zip` corresponde às nove migrations registradas no banco. As migrations 001–008 do pacote Banco de Dados v0.7 têm o mesmo conteúdo SQL executável do pacote aplicado, após remover comentários e normalizar espaços em branco. A migration 009 é um ajuste posterior de função e está registrada no banco.

Nenhuma tabela, migration, dado, função ou permissão foi alterada durante esta revisão.

## 1. Histórico de migrations

A tabela de histórico do Supabase retornou as nove versões abaixo. O MD5 calculado sobre o conteúdo de cada arquivo do ZIP 001–009 coincide com o MD5 do conteúdo registrado no histórico do banco.

| Migration | Versão registrada | MD5 confirmado |
|---|---:|---|
| 001_core_identity | 20261129233855 | `e4f7553ba7d5c204d1a10837d99fd9af` |
| 002_catalog_commerce | 20261129234220 | `b29db00a61f32eca6832588c96ba35f8` |
| 003_agenda_tasks | 20261129234306 | `5326f4c93dac2e5b0893236762add3bf` |
| 004_habits_goals | 20261129234354 | `d0868144e4680f97705cf4ab6f0239c0` |
| 005_notes | 20261129234426 | `5693beec8198a0a9d6de50a5b561d239` |
| 006_finance | 20261129234836 | `3ae4e6756ad6ecb5828727b90179d5a9` |
| 007_integrity_security_fixes | 20261129234904 | `1e9f34fec8e54428d1b468212d84f892` |
| 008_notifications_jobs_sync | 20261129234920 | `d617ed5de73717585f2be230341392bf` |
| 009_notifications_delivery_claim_fix | 20261129235501 | `e30bea05c89ee05e72c703ca4d3237e4` |

### Comparação entre os dois pacotes

- O ZIP Banco de Dados v0.7 contém migrations 001–008, três scripts de teste, documentação e `tools/static_audit.py`.
- O ZIP `projeto_zero_migrations.zip` contém as migrations 001–009 com os nomes prefixados pelas versões do histórico.
- Nas oito migrations em comum, o conteúdo executável é equivalente após remover comentários SQL e normalizar espaços em branco. A diferença visível da 002 é um comentário removido; as demais diferenças são de formatação/linhas em branco.
- A 009 substitui `public.claim_notification_deliveries`, corrigindo a ambiguidade entre a coluna de saída `delivery_id` e a coluna retornada pelo INSERT em `notification_delivery_attempts`. Ela também restringe a execução ao worker `service_role`.
- **Referência do estado aplicado:** o conjunto 001–009 do ZIP separado. Para documentação e testes auxiliares, o pacote v0.7 continua sendo a referência de apoio para 001–008.

Não editar retroativamente os arquivos de migrations já aplicados. Correções futuras devem entrar em novas migrations.

## 2. Estado estrutural encontrado

| Verificação | Resultado |
|---|---:|
| Tabelas em `public` | 67 |
| Tabelas com RLS habilitada | 67/67 |
| Políticas RLS registradas | 69 |
| Tabelas sem política RLS | 7 |
| Triggers não internos em `public` | 89 |
| Funções em `public` | 9 |
| Funções públicas `SECURITY DEFINER` | 9 |

As sete tabelas sem política RLS são:

- `notification_deliveries`
- `notification_delivery_attempts`
- `notification_jobs`
- `payment_events`
- `product_entitlement_items`
- `push_subscriptions`
- `sync_mutation_receipts`

A verificação de privilégios confirmou que `anon` e `authenticated` não têm acesso direto a essas sete tabelas. Esse desenho é compatível com tabelas internas de worker/servidor; a ausência de políticas, isoladamente, não foi tratada como falha. O schema `private` também não concede `USAGE` a esses dois papéis.

## 3. Funções privilegiadas e alertas de segurança

O linter do Supabase reportou quatro funções `SECURITY DEFINER` executáveis por `authenticated`:

- `advance_sync_cursor`
- `purge_note_with_version`
- `set_note_deleted_with_version`
- `update_note_with_version`

A inspeção de suas definições confirmou `auth.uid()` e verificações de propriedade/versão nos caminhos examinados. Todas as nove funções públicas têm `search_path` fixado. As cinco funções de fila/worker e registro de sincronização são restritas ao papel `service_role`.

Esses quatro avisos não foram classificados automaticamente como vulnerabilidades: as funções parecem ser RPCs intencionais para operações autenticadas. Ainda assim, como `SECURITY DEFINER` executa com privilégios elevados, os testes de isolamento entre usuários e revisão independente do corpo completo das funções permanecem obrigatórios antes de produção.

## 4. Alertas de desempenho

O linter reportou:

- **80 chaves estrangeiras sem índice de cobertura**;
- **54 índices sem uso registrado**.

Não remover nem criar índices em massa com base apenas nesses números. Parte dos índices pode não ter sido usada porque o banco ainda não recebeu carga representativa. A lista de FKs deve ser analisada considerando índices compostos já existentes, consultas reais e custo de escrita.

## 5. Auditorias executadas

### Auditor estático do pacote v0.7

Executado localmente a partir do ZIP:

- 8 migrations;
- 67 tabelas declaradas;
- RLS detectável em 67/67;
- 16 declarações `SECURITY DEFINER`;
- delimitadores e wrappers transacionais verificados;
- resultado: **PASS**.

### Auditoria estática do conjunto aplicado 001–009

Ao incluir a migration 009 no mesmo auditor:

- 9 arquivos de migration;
- 67 tabelas declaradas;
- RLS detectável em 67/67;
- 17 declarações `SECURITY DEFINER` no histórico de arquivos (a 009 substitui uma função já declarada na 008);
- o único alerta do script é que a 009 não contém `BEGIN;`/`COMMIT;` explícitos.

Esse alerta é uma regra do auditor lexical, não um erro de compilação PostgreSQL. A função da 009 está presente no banco e sua migration consta no histórico com o hash correspondente. Não adicionar um wrapper ao arquivo já aplicado, pois isso faria o arquivo deixar de corresponder ao artefato registrado.

### Preflight read-only no banco

Uma rotina de verificação equivalente às principais asserções de `tests/001_schema_preflight.sql` foi executada sem DDL/DML e retornou **PASS**. Foram conferidos:

- existência das 67 tabelas e RLS habilitada em todas;
- privilégios de notas, transações financeiras e notificações;
- isolamento do schema `private`;
- existência das nove funções privilegiadas e `search_path` fixado;
- FKs e triggers críticos de pagamentos, notas, entitlements e sincronização;
- privilégios das funções de fila, conclusão e avanço de cursor.

O arquivo de teste original não foi executado literalmente; foi usada uma rotina read-only equivalente para não simular usuários nem gravar dados.

## 6. Testes ainda não executados

Os testes `002_notes_rpc_flow.sql` e `003_notifications_sync_flow.sql` exigem dois usuários reais de teste no Supabase Auth, com UUIDs configurados no script.

- O teste 002 cria e depois apaga uma nota de teste e termina com `COMMIT`; não deve ser executado com uma conta ou dado real.
- O teste 003 cria dispositivos, notificações, jobs, deliveries, receipts e eventos transitórios dentro de uma transação que termina com `ROLLBACK`.

Eles permanecem pendentes até existir um conjunto de contas de teste dedicado. Também faltam testes de concorrência de workers, leases/retries, isolamento A/B e comportamento de sincronização em runtime.

## 7. Status de produto e próximos trabalhos

- O Documento Mestre v1.0 continua sendo a referência de produto. A etapa de preparação/wireframes e decisões de stack ainda precisa ser concluída conforme o documento.
- A especificação do módulo **01** continua ausente. Não foi inferido nem inventado o seu funcionamento.
- Workers, scheduler, endpoints, adapters de push/email, gestão de chaves/KMS e fluxos de aplicação não são entregues apenas pelas migrations.
- As frases dos documentos v0.7 que dizem que as migrations não haviam sido executadas descrevem o estado daquela revisão. Este relatório registra a validação posterior em 1º de dezembro de 2026.
- O estado do banco e a correspondência das migrations **não constituem aprovação para produção**.

## 8. Próximas prioridades técnicas

1. Manter o conjunto de migrations 001–009 imutável e identificado como o estado aplicado.
2. Preparar um ambiente/contas de teste dedicados para os fluxos 002 e 003.
3. Revisar integralmente as quatro RPCs `SECURITY DEFINER` acessíveis a usuários autenticados e provar isolamento A/B.
4. Revisar os 80 avisos de FKs sem cobertura, sem criar índices redundantes.
5. Especificar o módulo 01 a partir da definição do produto, sem suposições.
6. Só então avançar para arquitetura da aplicação e implementação dos workers/endpoints, mantendo o banco de desenvolvimento separado de produção.

## Limites desta revisão

Esta revisão confirma o histórico de migrations, estrutura catalogada, RLS habilitada, privilégios consultados e verificações read-only descritas acima. Ela não certifica todos os fluxos PL/pgSQL em runtime, não substitui testes com usuários reais, não valida a camada de aplicação e não constitui auditoria de segurança independente.


## 9. Revisão complementar de segurança e RLS

A inspeção direta das 69 políticas atuais encontrou **zero políticas de usuário autenticado sem predicado de propriedade**: nas políticas aplicáveis, `USING` e/ou `WITH CHECK` incluem `auth.uid()`. As duas políticas públicas de catálogo limitam leitura a itens com status `published`. A política de `purchase_items` deriva a propriedade do pedido relacionado.

As sete tabelas com RLS sem política também não concedem privilégios diretos de leitura/escrita a `anon` ou `authenticated`. São tabelas de infraestrutura interna, compatíveis com acesso exclusivo do servidor/worker.

### RPCs SECURITY DEFINER acessíveis a authenticated

As quatro funções avisadas pelo linter foram lidas no banco, incluindo suas definições completas:

- `advance_sync_cursor`: exige `auth.uid()`, dispositivo ativo pertencente ao usuário, escopo permitido e limite máximo de change_id. O cursor só avança (`greatest`).
- `update_note_with_version`: filtra por nota, usuário, versão esperada e nota não excluída.
- `set_note_deleted_with_version`: filtra por nota, usuário, versão esperada e estado válido de lixeira/restauração; exige expiração futura para mover à lixeira e impede restaurar nota expirada.
- `purge_note_with_version`: filtra por nota, usuário, versão esperada e nota já na lixeira. O teste fornecido chama a purga explicitamente após a restauração, então a exclusão definitiva é uma ação deliberada do próprio usuário, não apenas uma rotina automática por expiração.

As quatro são de propriedade de `postgres`, fixam `search_path = ''`, negam execução a `anon` e a `PUBLIC`, e permitem execução a `authenticated`. O trigger `notes_bump_version` incrementa a versão e atualiza `updated_at` antes da gravação. O trigger de captura de revisão registra a versão anterior quando título ou conteúdo mudam.

As cinco RPCs de fila/sincronização destinadas ao servidor têm execução restrita a `service_role`; os papéis `anon` e `authenticated` não podem executá-las. A migration 009 também verifica o papel `service_role` no JWT dentro de `claim_notification_deliveries`.

### Funções SECURITY DEFINER privadas

As rotinas de trigger em `private` fixam `search_path = ''`; os papéis `anon` e `authenticated` não têm `USAGE` no schema `private`. Algumas dessas funções ainda conservam o privilégio EXECUTE herdado de `PUBLIC` no catálogo, mas não são resolvíveis pelos papéis de cliente sem acesso ao schema. Recomenda-se revogar explicitamente EXECUTE de `PUBLIC`, `anon` e `authenticated` para as rotinas privadas de trigger como hardening em uma migration futura. Isso não foi alterado nesta revisão.

**Avaliação:** não foi confirmado um caminho direto de execução anônima nem uma quebra de isolamento nas verificações estáticas realizadas. Isso não substitui testes com duas identidades reais nem revisão independente de segurança.

## 10. Índices e desempenho — análise detalhada

O linter atual do Supabase aponta:

- **80 FKs sem índice cobrindo as colunas de referência no início de um índice da tabela filha.**
- **54 índices sem uso observado** pelo verificador do Supabase.

A consulta independente ao catálogo encontrou 116 FKs: 36 com índice cujo prefixo corresponde à ordem das colunas da FK e 80 sem esse prefixo, coincidindo com o alerta do Supabase.

As tabelas com mais FKs sem cobertura de prefixo são:

| Tabela | FKs sem cobertura |
|---|---:|
| financial_recurring_occurrences | 4 |
| financial_transactions | 4 |
| financial_goal_transaction_links | 3 |
| goal_progress_entries | 3 |
| goal_task_links | 3 |
| task_event_links | 3 |
| budget_alert_events | 2 |
| credit_card_installments | 2 |
| credit_card_invoice_payments | 2 |
| financial_recurring_rules | 2 |

Há outras tabelas com uma ou duas FKs sem cobertura; o alerta total é 80, não apenas as listadas na tabela.

O banco ainda não tem carga de aplicação representativa. Os contadores de uso de índice não devem ser tratados como prova de que um índice é inútil: índices podem ser necessários para consultas futuras ou para acelerar exclusões/atualizações na tabela referenciada. **Não remover nem criar 80 índices automaticamente.** A próxima revisão deve comparar as FKs com as consultas reais planejadas, cardinalidade, índices já existentes em ordem diferente, custo de escrita e planos `EXPLAIN`.

## 11. Testes funcionais e dependência real

Foi confirmado por consulta que o projeto está sem usuários Auth e sem registros de teste nas tabelas de notas, dispositivos, notificações, jobs, deliveries ou sync.

- O teste `001_schema_preflight.sql` é somente leitura e suas principais asserções foram reproduzidas em uma rotina de preflight read-only, com resultado PASS.
- O teste `002_notes_rpc_flow.sql` exige dois UUIDs existentes no Supabase Auth. Ele cria, edita, coloca na lixeira, restaura e apaga uma nota de teste; termina com `COMMIT`.
- O teste `003_notifications_sync_flow.sql` também exige dois UUIDs existentes no Supabase Auth. Cria registros temporários de dispositivo, notificações, push, job, delivery e sync; termina com `ROLLBACK`.

Os testes 002 e 003 **não foram executados**, para não criar contas nem operar sem identidades de teste dedicadas. O próximo bloqueio objetivo é a criação de duas contas descartáveis no Auth do projeto de desenvolvimento e o fornecimento de seus UUIDs. Não usar contas reais de usuários do produto. Não enviar senhas ao repositório ou à conversa.

## 12. Decisão técnica após esta revisão

1. O conjunto SQL aplicado 001–009 está reconciliado e deve ser preservado como baseline.
2. As verificações estruturais, privilégios principais e predicados de propriedade estão consistentes com o desenho documentado.
3. Os quatro avisos de RPC SECURITY DEFINER acessíveis a authenticated foram explicados por operações intencionais com verificação de identidade/posse/versão; ainda exigem prova funcional com usuários A/B.
4. A lista de 80 FKs e 54 índices não usados deve virar um trabalho de otimização separado, não uma alteração automática.
5. O próximo teste funcional requer duas contas Auth descartáveis. Até elas existirem, não há outra consulta read-only capaz de provar isolamento A/B em runtime.
6. Depois dos testes, a próxima etapa será corrigir pendências da camada de aplicação. A especificação do módulo 01 continua ausente e deve ser obtida antes de implementar esse módulo.


### Defeito encontrado no teste 002

A leitura cruzada do script `tests/002_notes_rpc_flow.sql` com a função real `public.purge_note_with_version` encontrou uma inconsistência:

1. O teste envia a nota para a lixeira.
2. Em seguida, restaura a nota (o que deixa `deleted_at = NULL`).
3. Logo depois, chama `purge_note_with_version`.
4. A função exige `deleted_at IS NOT NULL`, portanto rejeita a chamada com SQLSTATE `40001`.

**O teste 002 falhará nessa última chamada como está escrito.** A correção do roteiro é enviar a nota novamente à lixeira, usando a versão mais recente retornada pela restauração, antes de chamar a purga definitiva. A função no banco não foi alterada; o defeito identificado está no script de teste. O teste 002 deve ser corrigido antes da execução.


## 13. Atualização de testes funcionais — 2026-12-01

Esta seção atualiza o estado das seções 6, 11 e 12 após a identificação correta do projeto principal e a criação de duas identidades temporárias no Supabase Auth. As observações anteriores registram corretamente o estado da revisão inicial, quando ainda não havia usuários de teste.

### Provisionamento de contas de teste

Foram confirmadas duas contas temporárias existentes em `auth.users`. Para ambas, o fluxo de criação acionou os triggers de provisionamento:

- perfil criado;
- preferências criadas com `pt-BR`, `BRL` e `America/Sao_Paulo`;
- 15 categorias padrão do planner;
- 9 preferências de notificação.

Nenhuma senha ou credencial foi incluída no repositório.

### Resultados em runtime

| Teste | Resultado | Observação |
|---|---|---|
| Provisionamento Auth → perfil/preferências/categorias | **PASS** | Conferido para as duas identidades temporárias. |
| Fluxo de notas (equivalente funcional ao teste 002) | **PASS** | Inserção autenticada, atualização via RPC, revisão anterior, rejeição de versão obsoleta, isolamento A/B, bloqueio de UPDATE/DELETE direto, lixeira, desativação de lembrete, restauração sem reativação automática e purge após reenviar à lixeira. |
| Restauração após expiração da lixeira | **PASS** | Uma nota com datas de exclusão/expiração retrocedidas em fixture transacional não pôde ser restaurada; permaneceu na lixeira e foi purgada dentro do rollback. |
| Fluxo `003_notifications_sync_flow.sql` | **PASS** | Após correção somente no SQL executado, passaram as asserções de job, delivery, tentativa, receipt idempotente, change log, cursor, isolamento A/B e exclusão de dispositivo preservando tombstone. |
| Persistência de dados temporários | **PASS** | Consulta posterior confirmou zero notas, revisões, lembretes, dispositivos, notificações, jobs ou push subscriptions de teste persistidos. |

Os fluxos funcionais foram executados em transações de teste encerradas com `ROLLBACK`. Não houve alteração de schema, migration ou dado permanente do produto. As duas contas Auth temporárias continuam cadastradas para testes futuros.

### Defeito adicional no script 003

Na chamada a `public.finish_notification_delivery`, o script passa o código HTTP `201` como inteiro padrão. A função instalada declara `p_provider_status_code smallint`, portanto a resolução da assinatura falha sem cast explícito.

- Primeira execução: interrompida antes de terminar, devido ao tipo incompatível.
- Reexecução: passou após usar `201::smallint` no argumento.
- **A função instalada não foi alterada.** O defeito está no script auxiliar; a cópia canônica de `tests/003_notifications_sync_flow.sql` precisa receber o mesmo cast para que uma execução futura sem patch manual também passe.

### Limites restantes

- O fluxo de notas foi refeito como teste SQL transacional equivalente; o arquivo original `tests/002_notes_rpc_flow.sql` não foi executado literalmente, e sua sequência de purge identificada anteriormente continua precisando de correção no pacote.
- O teste 003 passou com um patch local no comando, mas o arquivo auxiliar ainda precisa ser corrigido.
- Testes de concorrência real entre múltiplos workers, leases simultâneos/expirados, carga, recuperação de sincronização de longo período e integração da camada de aplicação continuam pendentes.
- Estes resultados não constituem aprovação para produção nem auditoria independente de segurança.


## 14. Segunda revisão independente após os testes — 2026-12-01

Foi feita nova leitura do estado do projeto após a conclusão dos testes funcionais.

### Estado atual confirmado

- Projeto `wgqndgogxmkfnfifmxdh`, região `sa-east-1`, continua `ACTIVE_HEALTHY`.
- PostgreSQL `17.12.0.002`.
- Histórico de migrations permanece exatamente em 001–009, sem migrations pendentes observadas.
- 67 tabelas públicas continuam com RLS habilitada (67/67).
- As duas identidades temporárias permanecem no Auth para testes posteriores.
- Provisionamento atual: 2 perfis, 2 conjuntos de preferências, 30 categorias padrão de planner (15 por conta), 36 categorias financeiras (18 por conta) e 18 preferências de notificação (9 por conta).
- Não há notas, lembretes, dispositivos, notificações, jobs ou push subscriptions de teste persistidos. Os fluxos transacionais anteriores foram revertidos.

### Nova leitura do Database Linter

Os checks de segurança, desempenho e saúde retornaram cobertura completa. Os achados atuais são:

| Achado | Quantidade | Interpretação |
|---|---:|---|
| Leaked Password Protection desativado | 1 | Recurso não incluído no plano Free; é possível configurar comprimento mínimo e classes de caracteres no Auth, mas o bloqueio por HaveIBeenPwned exige Pro+. |
| RPCs `SECURITY DEFINER` executáveis por authenticated | 4 | São as quatro RPCs de notas/sync já examinadas e testadas. Continuam exigindo revisão periódica; não revogar porque são operações intencionais da aplicação. |
| Tabelas RLS sem policies | 7 | Tabelas internas de worker/servidor; grants diretos de `anon` e `authenticated` foram verificados como ausentes. |
| FKs sem índice de cobertura | 80 | Confirmadas novamente em 116 FKs totais; 36 têm índice correspondente e 80 não têm índice cobrindo o conjunto completo das colunas. |
| Índices sem uso observado | 54 | Sem carga representativa, não é evidência suficiente para remover índices. |

A consulta independente de índices confirmou 116 FKs no total, 36 cobertas por índice não parcial com as mesmas colunas em qualquer ordem, e 80 sem essa cobertura. Não foi executado DDL nem houve criação/remoção de índices.

A documentação oficial confirma que **Leaked Password Protection está disponível apenas no Pro Plan e acima**:
- Password security: https://supabase.com/docs/guides/auth/password-security
- Pricing: https://supabase.com/pricing

No plano Free, o painel pode não apresentar o controle. Não há necessidade de procurar novamente por essa opção. Os requisitos de comprimento e complexidade de senha permanecem configuráveis no Auth sem esse recurso.

### Decisão desta revisão

Nenhuma alteração adicional no banco é segura ou necessária neste momento. As melhorias restantes dependem de uso real da aplicação, consultas e wireframes, ou de uma decisão de produto. Não será feito upgrade de plano, alteração de Auth, criação de índices ou mudança de permissões sem uma justificativa e validação específica.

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

# Schema real × app: comparação, réplica local e limites (2 de dezembro de 2026)

Fontes (somente leitura, obtidas do projeto `wgqndgogxmkfnfifmxdh` por
consulta ao catálogo, sem alterar nada):

- `docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json`: enums, 67
  tabelas, 700 colunas, 500 restrições, 235 índices, 69 políticas, 89
  gatilhos, 9 funções públicas (com corpo), extensões.
- `docs/source/REAL_DATABASE_TYPES_2026-12-01.ts`: tipos TypeScript gerados.
  Estão em `src/lib/supabase/database.types.ts` e tipam o cliente do servidor.

Os dois arquivos foram lidos por inteiro e **são consistentes entre si**:
mesmas tabelas, mesmas colunas e mesma nulidade, e as assinaturas das RPCs
batem.

## 1. O que foi feito

1. `scripts/local-supabase/real/build-schema.mjs` gera
   `schema.generated.sql` **a partir do snapshot**: tabelas, colunas,
   defaults, identity, restrições (PK/UNIQUE/CHECK/FK, inclusive as
   deferrable), índices, RLS e políticas, as 9 funções públicas e os 89
   gatilhos, todos com a definição exata do snapshot.
2. `scripts/local-supabase/start.sh` aplica esse SQL **somente no Postgres
   local**, que roda na imagem oficial do Supabase.
3. `verify-replica.mjs` compara a réplica com o snapshot, objeto por objeto.
   Resultado: **idêntica** em tabelas (67), colunas (700), restrições (500),
   índices (235), políticas (69), gatilhos (89), funções públicas (9) e RLS
   (67/67).
4. O código foi adaptado ao schema real (seção 3), o schema provisório foi
   **removido** e as suítes rodaram contra a réplica (seção 5).

Nada foi aplicado, alterado ou executado no Supabase real.

## 2. Diferenças entre o schema provisório e o real (resumo)

| Área | Schema provisório (antigo) | Schema real |
| --- | --- | --- |
| Todas as tabelas | `user_id default auth.uid()` | **Sem default**: toda inserção envia `user_id` (obtido da sessão verificada no servidor) |
| Isolamento | RLS simples | RLS `(select auth.uid()) = user_id` **e** FKs compostas `(x_id, user_id)`, o que impede ligar um registro próprio ao registro de outra conta |
| Exclusão | `delete` físico + `archived_at` | `deleted_at` (exclusão lógica) em tarefas, hábitos, metas, eventos e notas |
| Categorias | Uma tabela por módulo | `planner_categories` com `scope` (calendar/task/habit/goal), validado por gatilho |
| Tarefas | Estados todo/doing/done/cancelled, prioridade urgente, `due_time` | `todo/in_progress/completed`, prioridade `high/normal/low`, `start_date`, sem hora |
| Hábitos | Frequência na própria tabela; `habit_entries` | `habit_schedule_versions` (versões com vigência) + `habit_checkins` anuláveis (`voided_at`), com `client_operation_id` e `schedule_version_id` obrigatórios |
| Metas | Etapas ou percentual manual | Tipos `milestones/numeric/completion`; `goal_milestones`; `goal_progress_entries` (aumento/diminuição); estados `not_started/in_progress/paused/completed/archived` |
| Anotações | Texto, fixar, arquivar, `tags text[]` | `content_doc` (JSON) + `content_text`; favoritar; lixeira com prazo; `note_tags` + `note_tag_links`; RPCs com versão |
| Agenda | `events` com `starts_at/ends_at` e `recurrence` | `calendar_events` (com hora: `starts_at/ends_at`; dia inteiro: `start_date/end_date_exclusive`), `event_recurrence_rules`, `event_reminders.offset_minutes` |
| Finanças | Contas, lançamentos, orçamentos e reservas graváveis pelo usuário | Razão de partidas dobradas (`financial_entries`); o usuário tem **apenas SELECT** nas 21 tabelas financeiras e não há RPC de escrita |
| Aparência | Metadados do usuário no Auth | Continua nos metadados do Auth. `user_preferences.appearance` só aceita light/dark/system, sem tema nem cor de destaque |

## 3. Adaptação do código

| Módulo | Situação |
| --- | --- |
| Tarefas | Adaptado: novos estados e prioridades, início, lixeira (mover, restaurar, excluir definitivamente), subtarefas com `is_completed` |
| Hábitos | Adaptado: nova versão de programação a partir de hoje ao editar; check-ins anuláveis; frequência "a cada N dias"; pausas em `habit_pauses`; dias antes do início ficam bloqueados |
| Metas | Adaptado: três tipos; avanço e correção por lançamentos (sem total negativo); pausar e retomar; etapas em `goal_milestones` |
| Anotações | Adaptado: RPCs `update_note_with_version`, `set_note_deleted_with_version` e `purge_note_with_version` (conflito 40001 vira aviso, sem sobrescrever); etiquetas normalizadas; favoritas; lixeira com prazo |
| Agenda | Adaptado: dia inteiro no formato do banco, regra de repetição separada (diária, semanal, quinzenal, mensal, anual), lembretes em minutos antes, exclusão lógica |
| Painel | Adaptado; o cartão financeiro foi removido |
| Finanças | **Em preparação**: página informativa, sem formulários (seção 6). O código anterior está no histórico Git, commit `3c68f7b` |

## 4. O que a réplica NÃO reproduz fielmente

Faltam os SQL originais das migrations. O snapshot traz o corpo das funções
públicas, mas **não o das funções do schema `private`**, nem objetos fora do
schema `public`.

| Item | Na réplica local | Consequência |
| --- | --- | --- |
| **40 de 45 funções `private`** chamadas pelos gatilhos (lista abaixo) | Stubs neutros (`return new`), **sem validação** | A réplica é **mais permissiva** que o banco real. Um teste que passa aqui pode falhar no banco real se o app enviar algo que uma dessas validações recusa |
| 5 funções `private` reconstruídas: `set_updated_at`, `bump_note_version`, `initialize_note_row`, `assert_planner_category_scope` e `provision_new_user` | Reconstruídas por inferência a partir de nomes, colunas e restrições (marcadas INFERIDO/CONFIRMADO em `private-reconstructed.sql`) | Comportamento provável, não garantido |
| Gatilho em `auth.users` que cria `profiles` e `user_preferences` | Reconstruído (`pz_local_on_auth_user_created`) | O snapshot cobre só `public`; o nome e o corpo reais são desconhecidos |
| Categorias padrão (15 do planner, financeiras) e 9 preferências de notificação (`seed_default_*`) | Stubs: contas novas ficam **sem** categorias | No banco real a conta nova já terá categorias. O app funciona nos dois casos |
| GRANTs de tabela e função | Reconstruídos (`grants-reconstructed.sql`): sem acesso de anon/authenticated às 7 tabelas internas; RPCs de worker/sync só para service_role | O snapshot não traz privilégios; as políticas RLS reais estão idênticas |
| Expressão de `notes.search_vector` | Reconstruída (`to_tsvector('portuguese', title + content_text)`) | O app não usa essa coluna |
| Modo de identity de `sync_change_log.change_id` | `by default` | O app não escreve nessa tabela |

Funções `private` sem corpo conhecido (stubs na réplica):

- **Finanças (22):** `assert_financial_transaction_balanced`,
  `guard_confirmed_financial_transaction`, `guard_credit_card_currency`,
  `guard_credit_card_installment`, `guard_credit_card_invoice`,
  `guard_financial_account_archive`, `guard_financial_account_opening_balance`,
  `prevent_confirmed_financial_transaction_delete`,
  `prevent_credit_card_invoice_payment_mutation`, `prevent_financial_entry_mutation`,
  `sync_financial_recurring_occurrence_status`, `validate_budget`,
  `validate_credit_card_installment`, `validate_credit_card_invoice_payment`,
  `validate_credit_card_payment_account`, `validate_financial_category_update`,
  `validate_financial_entry`, `validate_financial_goal_links`,
  `validate_financial_recurring_occurrence`, `validate_financial_recurring_rule`,
  `validate_financial_transaction`, `validate_goal_financial_source`.
- **Metas (6):** `prevent_goal_type_change`, `validate_goal_habit_link_type`,
  `validate_goal_milestone_type`, `validate_goal_progress_entry`,
  `validate_goal_task_link_type`, `validate_goal_financial_source` (também
  listada em Finanças).
- **Hábitos (1):** `validate_habit_checkin_schedule`.
- **Anotações (3):** `capture_note_revision` (histórico de versões em
  `note_revisions`), `cancel_note_reminders_on_soft_delete`,
  `validate_note_folder_hierarchy`.
- **Sincronização e dispositivos (2):** `detach_sync_changes_from_device`,
  `validate_push_subscription_device`.
- **Loja e direitos (4):** `prevent_product_entitlement_map_change_after_sale`,
  `prevent_sold_product_type_change`, `validate_entitlement_source`,
  `validate_product_entitlement_item`.
- **Seeds (3):** `seed_default_planner_categories`,
  `seed_default_financial_categories`, `seed_default_notification_preferences`.

**Mitigação no app:** as regras que dá para inferir dessas validações também
são checadas no servidor da aplicação, antes de gravar:

- etapas só em metas por etapas;
- progresso só em metas por valor, sem total negativo;
- o tipo da meta não muda;
- check-in usa a versão de programação vigente na data e nunca cai antes do
  início.

Que a pasta da nota seja da própria conta já é garantido pela FK composta.

Mesmo assim, **o primeiro uso contra o banco real precisa de um teste de
fumaça** (seção 7).

## 5. Testes (contra a réplica do schema real)

- `npm run typecheck`, `npm run lint`: sem erros.
- Vitest: **210 testes** passando.
- Playwright: **38 execuções** passando (31 no celular Pixel 7 e 7 no tablet
  e no desktop).
- **Isolamento entre duas contas (A/B)**, pela interface **e** direto na API
  com o token de B:
  - B não lê, altera nem exclui tarefas, hábitos, programações, check-ins,
    metas, etapas, lançamentos de progresso, eventos, regras de repetição,
    lembretes, notas, pastas nem etiquetas de A.
  - B não consegue criar registros ligados aos de A, nem em nome de A (barrado
    pela RLS) nem no próprio nome (barrado pela FK composta).
  - As três RPCs de nota recusam a nota de A quando chamadas por B.
- Os dados semeados nos testes entram pela API com o token do próprio
  usuário (passando pela RLS), nunca com service_role.

## 6. Finanças: por que ficou "em preparação"

- O usuário autenticado só tem **SELECT** nas tabelas financeiras. Não há
  política de INSERT/UPDATE/DELETE nem RPC de escrita.
- Os lançamentos são um razão de partidas dobradas validado por 22 funções
  `private` cujo código não temos (balanceamento, lançamento confirmado
  imutável, faturas, parcelas, orçamento).
- O `LAUNCH_READINESS_2026-12-01.md` (P1.7/P1.8) prevê essas gravações por
  **serviço no servidor**.

Gravar com service_role sem conhecer essas regras seria contornar a
arquitetura do banco, e isso não foi feito.

**Para desbloquear:**

1. Os SQL das migrations 006/007 (ou o corpo das funções
   `private.*financial*`, `*credit_card*` e `validate_budget`), para reproduzir
   as validações na réplica.
2. Uma decisão sobre o desenho do serviço de escrita no servidor: RPCs
   `security definer` novas (exigiriam migration nova, a aplicar pelo
   responsável) ou um endpoint server-only com service_role que valide o dono
   e as regras.

## 7. Antes de apontar o app para o banco real

Roteiro completo: `docs/ROTEIRO_TESTE_BANCO_REAL.md`. Resumo:

1. Configurar `NEXT_PUBLIC_SUPABASE_URL` e a chave publicável do projeto
   `wgqndgogxmkfnfifmxdh` (sem service_role no navegador).
2. Criar uma conta de teste e percorrer o roteiro de fumaça: criar e concluir
   tarefa; criar hábito, marcar e editar a frequência; criar meta por valor e
   registrar avanço; criar, editar, favoritar, mover para a lixeira e
   restaurar nota; criar evento repetido com lembrete.
3. Qualquer erro de validação vindo de uma função `private` desconhecida deve
   ser registrado e tratado no app. Não se contorna isso no banco.

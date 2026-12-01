# Projeto Zero — Dicionário técnico v0.7

## Escopo e status

A versão v0.7 acrescenta a migration `008_notifications_jobs_sync.sql` às migrations 001–007. A migration cria nove tabelas de notificações, filas de execução e sincronização offline, além de funções de claim/acknowledgement e avanço de cursores.

- Alvo pretendido: Supabase PostgreSQL 15+.
- Status: revisão estática estrutural; não foi executada em PostgreSQL nesta sessão.
- O banco não fica operacional apenas com as tabelas: ainda são necessários workers e endpoints na camada de aplicação.

## Tabelas

### `notification_preferences`

Preferências por usuário e tipo de notificação: canais in-app, push e email; horário de silêncio; dias da semana; fuso horário; modo de resumo (`none`, `daily`). Há uma linha padrão para cada tipo ao criar perfil e para perfis existentes.

Tipos: `event_reminder`, `task_reminder`, `habit_reminder`, `goal_reminder`, `note_reminder`, `budget_alert`, `account_security`, `product_updates`, `system`.

Valores padrão: in-app ligado; push e email desligados; nenhum horário silencioso; sem resumo. O serviço deve validar timezone e aplicar quiet hours considerando o fuso do usuário e horário de verão.

### `notifications`

Caixa de entrada in-app. Guarda tipo, título, corpo, `data` JSONB, rota interna, origem/idempotency key, criação, expiração, leitura e arquivamento.

- `source_key` é único por usuário quando informado, prevenindo notificações duplicadas do mesmo evento.
- `route` só aceita caminho interno iniciado com `/`, não URL externa.
- `data` deve conter IDs e metadados não secretos; evitar dados financeiros detalhados e PII desnecessária.
- Cliente autenticado pode ler suas notificações e alterar apenas `read_at` e `archived_at`. Criação e conteúdo são responsabilidade do servidor.

### `push_subscriptions`

Inscrição de push vinculada a um `user_devices` do mesmo usuário. A tabela armazena fingerprint SHA-256 do endpoint e campos `bytea` cifrados (`endpoint_ciphertext`, `p256dh_ciphertext`, `auth_ciphertext`) com versão da chave de cifragem.

**Nunca salvar endpoint ou chaves em texto claro.** O backend deve cifrar antes de gravar, manter a chave no KMS/secret manager e decifrar somente no worker de entrega. `authenticated` não tem acesso direto à tabela. Revogação/expiração é lógica (`status`), preservando histórico de entregas.

### `notification_jobs`

Fila de jobs agendados: lembretes de Agenda/Tarefas/Hábitos/Metas/Notas, alertas de orçamento e tarefas de manutenção/limpeza.

Campos principais: usuário, tipo, assunto, occurrence key, `idempotency_key`, payload não secreto, instante `available_at`, estado, contador e máximo de tentativas, worker, `lock_token`, lease e erro sanitizado.

Estados: `queued`, `processing`, `completed`, `failed`, `cancelled`. O lease permite recuperar jobs cujo worker caiu. A chave idempotente é única por usuário/tipo.

### `notification_deliveries`

Outbox por notificação/canal/alvo. Canais externos nesta versão: `push` e `email`. Push cria uma entrega por subscription ativa; email cria uma entrega por notificação. Inclui status, tentativas, `available_at`, worker, token de lease, provedor e `sent_at`.

A `notification` é a caixa de entrada; `notification_deliveries` representa somente o envio externo, evitando duplicar a notificação in-app.

### `notification_delivery_attempts`

Histórico de tentativas externas, com número, canal/alvo push quando aplicável, outcome, tempos, código HTTP, código de erro sanitizado e duração. O claim da delivery cria o registro com `outcome='started'`; ao finalizar, a RPC atualiza essa mesma linha para `sent`, `transient_failure`, `permanent_failure` ou `skipped`. Quando um lease expira, o worker marca a tentativa iniciada como falha transitória antes de reservar a próxima tentativa. Não armazenar payload completo de provedor, endpoint ou tokens nos erros.

### `sync_change_log`

Log append-only de mudanças para sincronização incremental. Usa `change_id` BIGINT identity global e guarda usuário, tipo/ID da entidade, operação (`upsert`/`delete`), versão, dispositivo de origem, `client_operation_id`, metadata e data.

Não guarda o conteúdo completo da entidade. O cliente baixa os dados atuais usando endpoints/RLS; `delete` é um tombstone para informar remoção mesmo quando o objeto foi fisicamente apagado.

A lista `entity_type` é uma whitelist. Ao adicionar módulo/tabela sincronizável, atualizar a constraint, escopos, testes e serviço.

### `sync_cursors`

Cursor por dispositivo e escopo (`all`, `planner`, `habits_goals`, `notes`, `finance`, `preferences`). `last_change_id` só avança por RPC `advance_sync_cursor`, que valida dono do dispositivo e garante que o cursor não ultrapasse as mudanças daquele usuário/escopo. Um cursor nunca retrocede.

### `sync_mutation_receipts`

Recibo idempotente de mutações offline por usuário, dispositivo e `client_operation_id`. Registra tipo da operação, resultado (`processing`, `applied`, `rejected`, `conflict`), entidade/versão e snapshot mínimo da resposta.

O backend deve inserir o recibo `processing`, executar a mutação e atualizar o recibo para resultado final **na mesma transação SQL**. A chave única serializa retries concorrentes. A whitelist de `result_entity_type` acompanha as entidades aceitas no change log. `response_snapshot` não deve conter segredos ou dados que o cliente não tenha direito de receber. Ao excluir um dispositivo, um trigger `SECURITY DEFINER` limpa `source_device_id` e `client_operation_id` juntos antes da validação da FK, preservando o tombstone e mantendo o par consistente. A FK usa `NO ACTION`, pois a limpeza é executada pelo trigger.

## Funções

### `claim_notification_jobs(worker_id, batch_size, lease_seconds)`

Disponível somente para `service_role`. Usa `FOR UPDATE SKIP LOCKED`, limita lote (1–100), lease (15–900 s), incrementa tentativas e emite `lock_token`. Jobs com lease expirado podem ser retomados; jobs que esgotaram tentativas são marcados `failed`.

### `finish_notification_job(job_id, lock_token, succeeded, error_code, retry_at)`

Disponível somente para `service_role`. Valida token do lease. Finaliza, reprograma para retry ou marca falha definitiva. Erros são armazenados como códigos curtos, nunca stack traces ou payloads sensíveis.

### `claim_notification_deliveries(worker_id, batch_size, lease_seconds)`

Disponível somente para `service_role`. Reserva deliveries usando `SKIP LOCKED`, retorna o conteúdo mínimo da notificação e ID da subscription push. Cancela itens expirados ou sem subscription push ativa.

### `finish_notification_delivery(...)`

Disponível somente para `service_role`. Valida lease e atualiza a tentativa `started` criada no claim; marca envio, retry, falha definitiva ou cancelamento. Subscriptions com respostas permanentes 404/410 são marcadas `expired`.

### `record_sync_change(...)`

Disponível somente para `service_role`. Adiciona change log e faz dedupe pelo dispositivo + client operation + entidade. Deve ser chamada na mesma transação das alterações de domínio.

### `advance_sync_cursor(device_id, scope, last_change_id)`

Disponível para usuário autenticado. Usa `auth.uid()`, exige dispositivo ativo do próprio usuário e limita o avanço ao último evento disponível no escopo. O cliente só deve avançar depois de persistir todas as alterações recebidas localmente.

### `private.detach_sync_changes_from_device()`

Trigger `SECURITY DEFINER` executado antes da exclusão de um dispositivo. Limpa `source_device_id` e `client_operation_id` em conjunto nas linhas relacionadas do change log. A FK usa `NO ACTION`, permitindo que a limpeza do trigger ocorra antes da validação e preservando os tombstones sem deixar o par parcialmente nulo.

## Privilégios e RLS

RLS está habilitada nas nove tabelas.

- Preferências: CRUD apenas do usuário proprietário.
- Notificações: SELECT próprio; UPDATE limitado às colunas `read_at` e `archived_at`.
- Sync change log: SELECT próprio, sem INSERT/UPDATE/DELETE direto.
- Sync cursors: SELECT próprio; o avanço ocorre por RPC.
- Push subscriptions, jobs, deliveries, attempts e mutation receipts: sem acesso direto ao papel `authenticated`; operações pelo servidor/worker `service_role`.
- `service_role` nunca é exposto ao app/browser/mobile.

## Integração com lembretes existentes

As tabelas `event_reminders`, `task_reminders`, `habit_reminders`, `goal_reminders`, `note_reminders` e `budget_alert_events` permanecem como configuração/origem de lembrete. O scheduler deve consultar registros ativos e gerar jobs idempotentes em `notification_jobs` com `idempotency_key` que identifique origem + ocorrência.

Ao executar um job, o worker deve:
1. Revalidar se o lembrete/entidade ainda existe e está ativo.
2. Revalidar preferências, canais, horários silenciosos, fuso e expiração.
3. Inserir uma notificação in-app com `source_key` estável.
4. Criar deliveries apenas para canais autorizados e endpoints ativos.
5. Concluir o job com seu `lock_token`; retries usam backoff e limite de tentativas.

Mudanças de lembrete/entidade precisam cancelar jobs futuros relacionados, ou o worker deve revalidar a origem imediatamente antes de enviar.

## Fluxo recomendado de sincronização offline

1. Registrar dispositivo em `user_devices` e guardar ID local.
2. Enviar mutação com `client_operation_id` estável por tentativa/retry.
3. No servidor, iniciar transação e criar `sync_mutation_receipts` em `processing`.
4. Validar dono, versão esperada e regras de negócio; aplicar mutação e gravar `sync_change_log`.
5. Atualizar o recibo com `applied`, `rejected` ou `conflict` e resposta mínima; commit.
6. Para pull, buscar eventos com `change_id > last_change_id` por escopo, baixar entidades por APIs protegidas e persistir localmente.
7. Somente depois da persistência local, chamar `advance_sync_cursor`.
8. Em conflito, preservar ambas as versões/solicitar resolução; não descartar alterações locais silenciosamente.

## Dependências e limitações

- Migration 001: `profiles`, `user_devices`, `private.set_updated_at()`.
- Migration 003: tabelas de eventos e tarefas e seus lembretes.
- Migration 004: hábitos, metas e lembretes.
- Migration 005/007: notas e lembretes/RPCs.
- Migration 006: orçamento e alertas financeiros.
- A fila não envia email/push por si; precisa de scheduler, workers, provider adapters, cifragem, secrets manager e observabilidade.
- A migração não inclui endpoint de registro de push subscription, KMS, VAPID/Firebase/APNs, nem job scheduler ativo.
- A sincronização depende de a camada de servidor gravar `sync_change_log` de forma transacional para todas as mutações. Sem isso, o cursor não verá alterações.
- Retenção e particionamento do change log, receipts, notification history e delivery attempts ainda precisam de política.
- Não foi executada em PostgreSQL real nesta sessão; revisão estática não certifica PL/pgSQL, concorrência ou RLS em runtime.
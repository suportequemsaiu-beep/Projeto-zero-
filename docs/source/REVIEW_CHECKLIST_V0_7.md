# Projeto Zero — Checklist de revisão v0.7

## Aplicação

- [ ] Criar projeto Supabase isolado, PostgreSQL 15+.
- [ ] Aplicar migrations 001–008 na ordem; guardar logs.
- [ ] Confirmar 67 tabelas e RLS habilitada em todas.
- [ ] Executar `tests/001_schema_preflight.sql`.
- [ ] Executar `tests/003_notifications_sync_flow.sql` com dois usuários Auth de teste.

## Preferências e caixa de entrada

- [ ] Confirmar preferências padrão para perfis existentes e novos.
- [ ] Usuário A só vê e atualiza suas próprias preferências/notificações.
- [ ] Usuário não altera título, corpo, data, rota, origem ou payload da notificação.
- [ ] Testar dedupe por `source_key` e expiração.
- [ ] Testar rotas internas e bloqueio de URL externa.
- [ ] Testar quiet hours, dias silenciosos, fuso e resumo diário na camada de serviço.

## Push subscriptions

- [ ] Registrar subscription por endpoint autenticado no backend.
- [ ] Cifrar endpoint e chaves no backend antes de persistir.
- [ ] Verificar que `authenticated`/`anon` não podem ler `push_subscriptions`.
- [ ] Confirmar que subscription exige dispositivo ativo do mesmo usuário.
- [ ] Revogar, expirar e rotacionar chave de cifragem.
- [ ] Validar respostas 404/410, expiração por `expires_at` e atualização de `last_success_at`/`last_failure_at`.

## Fila de jobs e entregas

- [ ] Agendar job idempotente por lembrete/ocorrência.
- [ ] Dois workers concorrentes não recebem a mesma linha simultaneamente (`SKIP LOCKED`).
- [ ] Token de lease antigo não consegue finalizar job/entrega.
- [ ] Lease expirado pode ser retomado.
- [ ] Tentativas máximas levam a `failed`.
- [ ] Retry usa backoff e respeita 30 dias máximos da RPC.
- [ ] Entrega expirada/inativa é cancelada.
- [ ] Claim cria uma tentativa `started`; finish atualiza exatamente essa linha, sem duplicar histórico.
- [ ] Lease expirado fecha tentativa antiga como `transient_failure` antes de nova tentativa.
- [ ] `finish_notification_delivery` cria exatamente uma attempt por número/target.
- [ ] Falhas 404/410 marcam push subscription como `expired`.
- [ ] Workers revalidam o lembrete e suas preferências imediatamente antes do envio.

## Sincronização offline

- [ ] `record_sync_change` exige service_role.
- [ ] Repetir a mesma operação/dispositivo/entidade retorna o mesmo change_id.
- [ ] Usuário A não lê eventos de B.
- [ ] `advance_sync_cursor` exige dispositivo ativo do próprio usuário.
- [ ] Cursor não avança além do maior change_id daquele usuário/escopo.
- [ ] Cursor não retrocede.
- [ ] Testar escopos `all`, `planner`, `habits_goals`, `notes`, `finance`, `preferences`.
- [ ] Testar tombstones para entidades apagadas.
- [ ] Excluir um dispositivo de teste e confirmar que o trigger limpa `source_device_id` e `client_operation_id` juntos antes da FK, sem perder os eventos.
- [ ] Mutação offline e receipt/change log são gravados na mesma transação.
- [ ] Retry com a mesma chave retorna um único receipt e o resultado previamente armazenado.
- [ ] Dois dispositivos e retries concorrentes não duplicam mutações.
- [ ] Política de retenção e full resync implementadas.

## Segurança e produção

- [ ] `service_role` exclusivamente no servidor.
- [ ] Não há endpoint aceitando `user_id` do cliente como autoridade.
- [ ] Testar autenticação, RLS, grants e tentativa de role spoofing.
- [ ] Verificar que logs não incluem tokens, endpoints ou payloads sensíveis.
- [ ] Definir providers, KMS, secrets, cron/workers e custos.
- [ ] Backup/restauração e exclusão/anonimização aprovados.
- [ ] Revisão técnica e de segurança independente concluída.

## Limitação conhecida

A migration e testes foram revisados estaticamente. Não foram executados em PostgreSQL real nesta sessão. Não considerar aprovada para produção antes de concluir os itens acima.
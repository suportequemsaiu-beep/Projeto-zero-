-- ============================================================================
-- PRIVILÉGIOS — RECONSTRUÇÃO LOCAL
--
-- O snapshot não inclui GRANTs. Reconstrução a partir de:
--  * padrão do Supabase: tabelas criadas em `public` recebem privilégios para
--    anon/authenticated/service_role (a RLS é que restringe as linhas);
--  * DB_STATE_RECONCILIATION_2026-12-01.md §2: anon e authenticated NÃO têm
--    acesso direto às 7 tabelas internas sem política;
--  * §3 e §175: as 5 RPCs de fila/sincronização são só de service_role; as 3
--    RPCs de notas e advance_sync_cursor são executáveis por authenticated;
--  * §179: anon/authenticated não têm USAGE no schema private.
-- Uso exclusivo no Supabase LOCAL.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

revoke all on public.notification_deliveries, public.notification_delivery_attempts,
  public.notification_jobs, public.payment_events, public.product_entitlement_items,
  public.push_subscriptions, public.sync_mutation_receipts
  from anon, authenticated;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

revoke execute on all functions in schema public from public, anon;
revoke execute on function
  public.claim_notification_jobs(uuid, integer, integer),
  public.finish_notification_job(uuid, uuid, boolean, text, timestamptz),
  public.claim_notification_deliveries(uuid, integer, integer),
  public.finish_notification_delivery(uuid, uuid, text, text, text, smallint, integer, timestamptz),
  public.record_sync_change(uuid, text, uuid, text, bigint, uuid, uuid, jsonb)
  from authenticated;
grant execute on function
  public.update_note_with_version(uuid, bigint, text, jsonb, text, uuid, boolean),
  public.set_note_deleted_with_version(uuid, bigint, boolean, timestamptz),
  public.purge_note_with_version(uuid, bigint),
  public.advance_sync_cursor(uuid, text, bigint)
  to authenticated;
grant execute on all functions in schema public to service_role;

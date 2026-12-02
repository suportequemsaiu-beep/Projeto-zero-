-- ============================================================================
-- RÉPLICA LOCAL DO SCHEMA REAL — GERADO AUTOMATICAMENTE. NÃO EDITAR À MÃO.
-- Fonte: docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json
-- Projeto de origem: wgqndgogxmkfnfifmxdh · capturado em 2026-12-02T01:05:03.951677+00:00
-- Uso exclusivo no Supabase LOCAL de testes. NUNCA aplicar no projeto real.
-- ============================================================================
begin;
create schema if not exists private;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists "uuid-ossp" with schema extensions;

\ir private-reconstructed.sql

create table public.budget_alert_events (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  budget_id uuid not null,
  threshold_id uuid not null,
  period_start date not null,
  period_end date not null,
  triggered_at timestamptz default now() not null,
  notification_id uuid
);
create table public.budget_alert_thresholds (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  budget_id uuid not null,
  percentage numeric(5,2) not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null
);
create table public.budgets (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  category_id uuid,
  amount_limit numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  period_type text not null,
  starts_on date not null,
  ends_on date,
  week_starts_on smallint default 1 not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.calendar_events (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  title text not null,
  description text,
  is_all_day boolean default false not null,
  starts_at timestamptz,
  ends_at timestamptz,
  start_date date,
  end_date_exclusive date,
  timezone text default 'America/Sao_Paulo'::text not null,
  category_id uuid,
  location text,
  color text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz
);
create table public.credit_card_installments (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  card_id uuid not null,
  purchase_transaction_id uuid not null,
  invoice_id uuid,
  installment_number smallint not null,
  installment_count smallint not null,
  amount numeric(19,2) not null,
  due_on date not null,
  status text default 'scheduled'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.credit_card_invoice_payments (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  card_id uuid not null,
  invoice_id uuid not null,
  transaction_id uuid not null,
  amount numeric(19,2) not null,
  paid_on date not null,
  created_at timestamptz default now() not null
);
create table public.credit_card_invoices (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  card_id uuid not null,
  cycle_start date not null,
  cycle_end date not null,
  closing_date date not null,
  due_on date not null,
  status text default 'open'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.credit_cards (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  issuer text,
  last_four_digits char(4),
  currency char(3) default 'BRL'::bpchar not null,
  credit_limit numeric(19,2),
  closing_day smallint not null,
  due_day smallint not null,
  payment_account_id uuid not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  archived_at timestamptz
);
create table public.dashboard_widget_preferences (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  widget_key text not null,
  is_visible boolean default true not null,
  position integer default 0 not null,
  layout_settings jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.entitlements (
  id uuid default gen_random_uuid() not null,
  user_id uuid,
  resource_type text not null,
  theme_id uuid,
  purchase_item_id uuid,
  subscription_id uuid,
  status text default 'active'::text not null,
  starts_at timestamptz default now() not null,
  ends_at timestamptz,
  revoked_at timestamptz,
  revocation_reason text,
  created_at timestamptz default now() not null
);
create table public.event_exceptions (
  id uuid default gen_random_uuid() not null,
  event_id uuid not null,
  user_id uuid not null,
  occurrence_key text not null,
  exception_type text not null,
  override_data jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.event_recurrence_rules (
  id uuid default gen_random_uuid() not null,
  event_id uuid not null,
  user_id uuid not null,
  frequency text not null,
  interval_value integer default 1 not null,
  weekdays smallint[],
  starts_on date not null,
  ends_on date,
  max_occurrences integer,
  rule_config jsonb default '{}'::jsonb not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.event_reminders (
  id uuid default gen_random_uuid() not null,
  event_id uuid not null,
  user_id uuid not null,
  occurrence_key text,
  offset_minutes integer,
  custom_send_at timestamptz,
  channel text default 'push'::text not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.financial_accounts (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  account_type text not null,
  currency char(3) default 'BRL'::bpchar not null,
  opening_balance numeric(19,2) default 0 not null,
  opening_balance_date date default CURRENT_DATE not null,
  institution_name text,
  color text,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  archived_at timestamptz
);
create table public.financial_categories (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  category_type text not null,
  icon text,
  color text,
  is_system boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  archived_at timestamptz
);
create table public.financial_entries (
  id uuid default gen_random_uuid() not null,
  transaction_id uuid not null,
  user_id uuid not null,
  account_id uuid not null,
  signed_amount numeric(19,2) not null,
  effective_date date not null,
  entry_role text default 'primary'::text not null,
  created_at timestamptz default now() not null
);
create table public.financial_goal_transaction_links (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  goal_id uuid not null,
  transaction_id uuid not null,
  account_id uuid not null,
  contribution_amount numeric(19,2) not null,
  created_at timestamptz default now() not null
);
create table public.financial_recurring_occurrences (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  recurring_rule_id uuid not null,
  occurrence_key text not null,
  scheduled_on date not null,
  transaction_type text not null,
  description text not null,
  amount numeric(19,2) not null,
  currency char(3) not null,
  account_id uuid not null,
  category_id uuid not null,
  transaction_id uuid,
  status text default 'scheduled'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.financial_recurring_rules (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  transaction_type text not null,
  description text not null,
  amount numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  account_id uuid not null,
  category_id uuid not null,
  frequency text not null,
  interval_value integer default 1 not null,
  weekdays smallint[],
  starts_on date not null,
  ends_on date,
  next_occurrence_on date,
  rule_config jsonb default '{}'::jsonb not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.financial_transactions (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  transaction_type text not null,
  description text not null,
  amount numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  category_id uuid,
  account_id uuid,
  credit_card_id uuid,
  related_transaction_id uuid,
  installment_count smallint default 1 not null,
  transaction_date date not null,
  status text default 'pending'::text not null,
  notes text,
  client_operation_id uuid not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz
);
create table public.goal_financial_sources (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  goal_id uuid not null,
  account_id uuid not null,
  contribution_method text default 'account_balance'::text not null,
  created_at timestamptz default now() not null
);
create table public.goal_habit_links (
  id uuid default gen_random_uuid() not null,
  goal_id uuid not null,
  habit_id uuid not null,
  user_id uuid not null,
  contribution_value numeric(19,4) not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null
);
create table public.goal_milestones (
  id uuid default gen_random_uuid() not null,
  goal_id uuid not null,
  user_id uuid not null,
  title text not null,
  description text,
  position integer default 0 not null,
  status text default 'pending'::text not null,
  due_date date,
  completed_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.goal_progress_entries (
  id uuid default gen_random_uuid() not null,
  goal_id uuid not null,
  user_id uuid not null,
  source_type text default 'manual'::text not null,
  source_task_id uuid,
  source_habit_checkin_id uuid,
  direction text default 'increase'::text not null,
  amount numeric(19,4) not null,
  note text,
  occurred_at timestamptz default now() not null,
  client_operation_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.goal_reminders (
  id uuid default gen_random_uuid() not null,
  goal_id uuid not null,
  user_id uuid not null,
  remind_at timestamptz not null,
  channel text default 'push'::text not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.goal_task_links (
  id uuid default gen_random_uuid() not null,
  goal_id uuid not null,
  task_id uuid not null,
  user_id uuid not null,
  contribution_type text not null,
  milestone_id uuid,
  numeric_contribution numeric(19,4),
  is_active boolean default true not null,
  created_at timestamptz default now() not null
);
create table public.goals (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  title text not null,
  description text,
  goal_type text not null,
  status text default 'not_started'::text not null,
  category_id uuid,
  starts_on date default CURRENT_DATE not null,
  due_date date,
  target_value numeric(19,4),
  unit text,
  cover_storage_path text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  completed_at timestamptz,
  deleted_at timestamptz
);
create table public.habit_checkins (
  id uuid default gen_random_uuid() not null,
  habit_id uuid not null,
  user_id uuid not null,
  schedule_version_id uuid not null,
  performed_at timestamptz default now() not null,
  performed_on date not null,
  timezone text default 'America/Sao_Paulo'::text not null,
  quantity numeric(19,4),
  quantity_unit text,
  note text,
  client_operation_id uuid not null,
  voided_at timestamptz,
  void_reason text,
  created_at timestamptz default now() not null
);
create table public.habit_pauses (
  id uuid default gen_random_uuid() not null,
  habit_id uuid not null,
  user_id uuid not null,
  starts_on date not null,
  ends_on date,
  reason text,
  created_at timestamptz default now() not null
);
create table public.habit_reminders (
  id uuid default gen_random_uuid() not null,
  habit_id uuid not null,
  user_id uuid not null,
  reminder_time time without time zone not null,
  weekdays smallint[],
  timezone text default 'America/Sao_Paulo'::text not null,
  channel text default 'push'::text not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.habit_schedule_versions (
  id uuid default gen_random_uuid() not null,
  habit_id uuid not null,
  user_id uuid not null,
  frequency_type text not null,
  interval_value integer default 1 not null,
  target_count smallint,
  weekdays smallint[],
  quantity_target numeric(19,4),
  quantity_unit text,
  effective_from date not null,
  effective_until date,
  timezone text default 'America/Sao_Paulo'::text not null,
  schedule_config jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null
);
create table public.habits (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  title text not null,
  description text,
  category_id uuid,
  status text default 'active'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz
);
create table public.note_event_links (
  note_id uuid not null,
  event_id uuid not null,
  user_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.note_folders (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  parent_id uuid,
  name text not null,
  position integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.note_goal_links (
  note_id uuid not null,
  goal_id uuid not null,
  user_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.note_reminders (
  id uuid default gen_random_uuid() not null,
  note_id uuid not null,
  user_id uuid not null,
  remind_at timestamptz not null,
  timezone text default 'America/Sao_Paulo'::text not null,
  channel text default 'push'::text not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.note_revisions (
  id uuid default gen_random_uuid() not null,
  note_id uuid not null,
  user_id uuid not null,
  version_number bigint not null,
  title_snapshot text,
  content_doc_snapshot jsonb not null,
  content_text_snapshot text not null,
  revision_reason text default 'content_update'::text not null,
  created_at timestamptz default now() not null
);
create table public.note_tag_links (
  note_id uuid not null,
  tag_id uuid not null,
  user_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.note_tags (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  color text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.note_task_links (
  note_id uuid not null,
  task_id uuid not null,
  user_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.notes (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  folder_id uuid,
  title text,
  content_doc jsonb default '{"type": "doc", "content": []}'::jsonb not null,
  content_schema_version integer default 1 not null,
  content_text text default ''::text not null,
  is_favorite boolean default false not null,
  version bigint default 1 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  deleted_at timestamptz,
  trash_expires_at timestamptz,
  search_vector tsvector generated always as (to_tsvector('portuguese'::regconfig, coalesce(title, '') || ' ' || content_text)) stored
);
create table public.notification_deliveries (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  notification_id uuid not null,
  channel text not null,
  push_subscription_id uuid,
  status text default 'queued'::text not null,
  available_at timestamptz default now() not null,
  attempt_count smallint default 0 not null,
  max_attempts smallint default 8 not null,
  locked_by uuid,
  lock_token uuid,
  lease_expires_at timestamptz,
  last_claimed_at timestamptz,
  provider_message_id text,
  last_error_code text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  sent_at timestamptz
);
create table public.notification_delivery_attempts (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  delivery_id uuid not null,
  push_subscription_id uuid,
  attempt_number smallint not null,
  outcome text not null,
  started_at timestamptz default now() not null,
  finished_at timestamptz,
  provider_status_code smallint,
  error_code text,
  elapsed_ms integer,
  created_at timestamptz default now() not null
);
create table public.notification_jobs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  job_type text not null,
  subject_type text,
  subject_id uuid,
  occurrence_key text,
  idempotency_key text not null,
  payload jsonb default '{}'::jsonb not null,
  available_at timestamptz not null,
  status text default 'queued'::text not null,
  attempt_count smallint default 0 not null,
  max_attempts smallint default 8 not null,
  locked_by uuid,
  lock_token uuid,
  lease_expires_at timestamptz,
  last_error_code text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  completed_at timestamptz
);
create table public.notification_preferences (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  notification_type text not null,
  in_app_enabled boolean default true not null,
  push_enabled boolean default false not null,
  email_enabled boolean default false not null,
  quiet_hours_start time without time zone,
  quiet_hours_end time without time zone,
  quiet_days smallint[],
  timezone text default 'America/Sao_Paulo'::text not null,
  digest_mode text default 'none'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.notifications (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  notification_type text not null,
  title text not null,
  body text,
  data jsonb default '{}'::jsonb not null,
  route text,
  source_type text,
  source_key text,
  created_at timestamptz default now() not null,
  expires_at timestamptz,
  read_at timestamptz,
  archived_at timestamptz
);
create table public.payment_attempts (
  id uuid default gen_random_uuid() not null,
  purchase_id uuid not null,
  user_id uuid,
  provider text not null,
  provider_payment_id text,
  amount numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  status text default 'pending'::text not null,
  authorized_at timestamptz,
  settled_at timestamptz,
  failed_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.payment_events (
  id uuid default gen_random_uuid() not null,
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  payload_hash text not null,
  processing_status text default 'received'::text not null,
  received_at timestamptz default now() not null,
  processed_at timestamptz,
  failure_code text
);
create table public.planner_categories (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  scope text not null,
  name text not null,
  icon text,
  color text,
  is_system boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  archived_at timestamptz
);
create table public.product_entitlement_items (
  id uuid default gen_random_uuid() not null,
  product_id uuid not null,
  resource_type text not null,
  theme_id uuid,
  created_at timestamptz default now() not null
);
create table public.products (
  id uuid default gen_random_uuid() not null,
  sku text not null,
  slug text not null,
  product_type text not null,
  name text not null,
  description text,
  current_price numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  billing_interval text default 'one_time'::text not null,
  status text default 'draft'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.profiles (
  id uuid not null,
  display_name text,
  avatar_storage_path text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.purchase_items (
  id uuid default gen_random_uuid() not null,
  purchase_id uuid not null,
  product_id uuid not null,
  quantity integer default 1 not null,
  unit_amount numeric(19,2) not null,
  line_total numeric(19,2) not null,
  currency char(3) default 'BRL'::bpchar not null,
  product_snapshot jsonb not null,
  created_at timestamptz default now() not null
);
create table public.purchases (
  id uuid default gen_random_uuid() not null,
  user_id uuid,
  buyer_email text not null,
  provider text,
  provider_order_id text,
  idempotency_key text not null,
  status text default 'created'::text not null,
  currency char(3) default 'BRL'::bpchar not null,
  subtotal_amount numeric(19,2) default 0 not null,
  discount_amount numeric(19,2) default 0 not null,
  total_amount numeric(19,2) default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.push_subscriptions (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  device_id uuid not null,
  endpoint_fingerprint bytea not null,
  endpoint_ciphertext bytea not null,
  p256dh_ciphertext bytea not null,
  auth_ciphertext bytea not null,
  encryption_key_version text not null,
  status text default 'active'::text not null,
  expires_at timestamptz,
  last_success_at timestamptz,
  last_failure_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.subscriptions (
  id uuid default gen_random_uuid() not null,
  user_id uuid,
  product_id uuid not null,
  provider text not null,
  provider_subscription_id text,
  status text not null,
  current_period_starts_at timestamptz,
  current_period_ends_at timestamptz,
  cancel_at_period_end boolean default false not null,
  canceled_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.sync_change_log (
  change_id bigint generated by default as identity not null,
  user_id uuid not null,
  entity_type text not null,
  entity_id uuid not null,
  change_type text not null,
  entity_version bigint,
  source_device_id uuid,
  client_operation_id uuid,
  metadata jsonb default '{}'::jsonb not null,
  changed_at timestamptz default now() not null
);
create table public.sync_cursors (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  device_id uuid not null,
  scope text default 'all'::text not null,
  last_change_id bigint default 0 not null,
  updated_at timestamptz default now() not null
);
create table public.sync_mutation_receipts (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  device_id uuid not null,
  client_operation_id uuid not null,
  operation_type text not null,
  result_status text not null,
  result_entity_type text,
  result_entity_id uuid,
  result_version bigint,
  response_snapshot jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null
);
create table public.task_event_links (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  task_id uuid not null,
  event_id uuid not null,
  created_at timestamptz default now() not null
);
create table public.task_recurrence_rules (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  template_title text not null,
  template_description text,
  template_priority text default 'normal'::text not null,
  category_id uuid,
  frequency text not null,
  interval_value integer default 1 not null,
  weekdays smallint[],
  starts_on date not null,
  ends_on date,
  max_occurrences integer,
  start_offset_days integer,
  subtasks_template jsonb default '[]'::jsonb not null,
  rule_config jsonb default '{}'::jsonb not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.task_reminders (
  id uuid default gen_random_uuid() not null,
  task_id uuid not null,
  user_id uuid not null,
  offset_minutes integer,
  custom_send_at timestamptz,
  channel text default 'push'::text not null,
  is_active boolean default true not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.task_subtasks (
  id uuid default gen_random_uuid() not null,
  task_id uuid not null,
  user_id uuid not null,
  title text not null,
  is_completed boolean default false not null,
  position integer default 0 not null,
  completed_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.tasks (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  title text not null,
  description text,
  status text default 'todo'::text not null,
  priority text default 'normal'::text not null,
  start_date date,
  due_date date,
  category_id uuid,
  recurrence_rule_id uuid,
  occurrence_key text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  completed_at timestamptz,
  deleted_at timestamptz
);
create table public.theme_catalog (
  id uuid default gen_random_uuid() not null,
  slug text not null,
  name text not null,
  description text,
  category_slug text,
  theme_config jsonb default '{}'::jsonb not null,
  preview_assets jsonb default '[]'::jsonb not null,
  version integer default 1 not null,
  status text default 'draft'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.user_devices (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  device_label text,
  platform text default 'other'::text not null,
  app_version text,
  last_seen_at timestamptz default now() not null,
  revoked_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table public.user_preferences (
  user_id uuid not null,
  locale text default 'pt-BR'::text not null,
  currency char(3) default 'BRL'::bpchar not null,
  timezone text default 'America/Sao_Paulo'::text not null,
  date_format text default 'DD/MM/YYYY'::text not null,
  week_starts_on smallint default 1 not null,
  appearance text default 'system'::text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.budget_alert_events add constraint budget_alert_events_pkey PRIMARY KEY (id);
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_pkey PRIMARY KEY (id);
alter table public.budgets add constraint budgets_pkey PRIMARY KEY (id);
alter table public.calendar_events add constraint calendar_events_pkey PRIMARY KEY (id);
alter table public.credit_card_installments add constraint credit_card_installments_pkey PRIMARY KEY (id);
alter table public.credit_card_invoice_payments add constraint credit_card_invoice_payments_pkey PRIMARY KEY (id);
alter table public.credit_card_invoices add constraint credit_card_invoices_pkey PRIMARY KEY (id);
alter table public.credit_cards add constraint credit_cards_pkey PRIMARY KEY (id);
alter table public.dashboard_widget_preferences add constraint dashboard_widget_preferences_pkey PRIMARY KEY (id);
alter table public.entitlements add constraint entitlements_pkey PRIMARY KEY (id);
alter table public.event_exceptions add constraint event_exceptions_pkey PRIMARY KEY (id);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_pkey PRIMARY KEY (id);
alter table public.event_reminders add constraint event_reminders_pkey PRIMARY KEY (id);
alter table public.financial_accounts add constraint financial_accounts_pkey PRIMARY KEY (id);
alter table public.financial_categories add constraint financial_categories_pkey PRIMARY KEY (id);
alter table public.financial_entries add constraint financial_entries_pkey PRIMARY KEY (id);
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_pkey PRIMARY KEY (id);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_pkey PRIMARY KEY (id);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_pkey PRIMARY KEY (id);
alter table public.financial_transactions add constraint financial_transactions_pkey PRIMARY KEY (id);
alter table public.goal_financial_sources add constraint goal_financial_sources_pkey PRIMARY KEY (id);
alter table public.goal_habit_links add constraint goal_habit_links_pkey PRIMARY KEY (id);
alter table public.goal_milestones add constraint goal_milestones_pkey PRIMARY KEY (id);
alter table public.goal_progress_entries add constraint goal_progress_entries_pkey PRIMARY KEY (id);
alter table public.goal_reminders add constraint goal_reminders_pkey PRIMARY KEY (id);
alter table public.goal_task_links add constraint goal_task_links_pkey PRIMARY KEY (id);
alter table public.goals add constraint goals_pkey PRIMARY KEY (id);
alter table public.habit_checkins add constraint habit_checkins_pkey PRIMARY KEY (id);
alter table public.habit_pauses add constraint habit_pauses_pkey PRIMARY KEY (id);
alter table public.habit_reminders add constraint habit_reminders_pkey PRIMARY KEY (id);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_pkey PRIMARY KEY (id);
alter table public.habits add constraint habits_pkey PRIMARY KEY (id);
alter table public.note_event_links add constraint note_event_links_pk PRIMARY KEY (note_id, event_id);
alter table public.note_folders add constraint note_folders_pkey PRIMARY KEY (id);
alter table public.note_goal_links add constraint note_goal_links_pk PRIMARY KEY (note_id, goal_id);
alter table public.note_reminders add constraint note_reminders_pkey PRIMARY KEY (id);
alter table public.note_revisions add constraint note_revisions_pkey PRIMARY KEY (id);
alter table public.note_tag_links add constraint note_tag_links_pk PRIMARY KEY (note_id, tag_id);
alter table public.note_tags add constraint note_tags_pkey PRIMARY KEY (id);
alter table public.note_task_links add constraint note_task_links_pk PRIMARY KEY (note_id, task_id);
alter table public.notes add constraint notes_pkey PRIMARY KEY (id);
alter table public.notification_deliveries add constraint notification_deliveries_pkey PRIMARY KEY (id);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_pkey PRIMARY KEY (id);
alter table public.notification_jobs add constraint notification_jobs_pkey PRIMARY KEY (id);
alter table public.notification_preferences add constraint notification_preferences_pkey PRIMARY KEY (id);
alter table public.notifications add constraint notifications_pkey PRIMARY KEY (id);
alter table public.payment_attempts add constraint payment_attempts_pkey PRIMARY KEY (id);
alter table public.payment_events add constraint payment_events_pkey PRIMARY KEY (id);
alter table public.planner_categories add constraint planner_categories_pkey PRIMARY KEY (id);
alter table public.product_entitlement_items add constraint product_entitlement_items_pkey PRIMARY KEY (id);
alter table public.products add constraint products_pkey PRIMARY KEY (id);
alter table public.profiles add constraint profiles_pkey PRIMARY KEY (id);
alter table public.purchase_items add constraint purchase_items_pkey PRIMARY KEY (id);
alter table public.purchases add constraint purchases_pkey PRIMARY KEY (id);
alter table public.push_subscriptions add constraint push_subscriptions_pkey PRIMARY KEY (id);
alter table public.subscriptions add constraint subscriptions_pkey PRIMARY KEY (id);
alter table public.sync_change_log add constraint sync_change_log_pkey PRIMARY KEY (change_id);
alter table public.sync_cursors add constraint sync_cursors_pkey PRIMARY KEY (id);
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_pkey PRIMARY KEY (id);
alter table public.task_event_links add constraint task_event_links_pkey PRIMARY KEY (id);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_pkey PRIMARY KEY (id);
alter table public.task_reminders add constraint task_reminders_pkey PRIMARY KEY (id);
alter table public.task_subtasks add constraint task_subtasks_pkey PRIMARY KEY (id);
alter table public.tasks add constraint tasks_pkey PRIMARY KEY (id);
alter table public.theme_catalog add constraint theme_catalog_pkey PRIMARY KEY (id);
alter table public.user_devices add constraint user_devices_pkey PRIMARY KEY (id);
alter table public.user_preferences add constraint user_preferences_pkey PRIMARY KEY (user_id);
alter table public.budget_alert_events add constraint budget_alert_events_unique UNIQUE (budget_id, threshold_id, period_start, period_end);
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_id_budget_user_unique UNIQUE (id, budget_id, user_id);
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_id_user_unique UNIQUE (id, user_id);
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_unique UNIQUE (budget_id, percentage);
alter table public.budgets add constraint budgets_id_user_unique UNIQUE (id, user_id);
alter table public.calendar_events add constraint calendar_events_id_user_unique UNIQUE (id, user_id);
alter table public.credit_card_installments add constraint credit_card_installments_unique_number UNIQUE (purchase_transaction_id, installment_number);
alter table public.credit_card_invoice_payments add constraint credit_card_invoice_payments_transaction_unique UNIQUE (transaction_id);
alter table public.credit_card_invoices add constraint credit_card_invoices_id_user_card_unique UNIQUE (id, user_id, card_id);
alter table public.credit_card_invoices add constraint credit_card_invoices_period_unique UNIQUE (card_id, cycle_start);
alter table public.credit_cards add constraint credit_cards_id_user_unique UNIQUE (id, user_id);
alter table public.dashboard_widget_preferences add constraint dashboard_widget_preferences_unique UNIQUE (user_id, widget_key);
alter table public.event_exceptions add constraint event_exceptions_unique UNIQUE (event_id, occurrence_key);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_event_unique UNIQUE (event_id);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_event_user_unique UNIQUE (event_id, user_id);
alter table public.financial_accounts add constraint financial_accounts_id_user_unique UNIQUE (id, user_id);
alter table public.financial_categories add constraint financial_categories_id_user_unique UNIQUE (id, user_id);
alter table public.financial_entries add constraint financial_entries_unique_account UNIQUE (transaction_id, account_id);
alter table public.financial_entries add constraint financial_entries_unique_role UNIQUE (transaction_id, entry_role);
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_goal_transaction_unique UNIQUE (goal_id, transaction_id);
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_transaction_unique UNIQUE (transaction_id);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_transaction_unique UNIQUE (transaction_id);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_unique UNIQUE (recurring_rule_id, occurrence_key);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_id_user_unique UNIQUE (id, user_id);
alter table public.financial_transactions add constraint financial_transactions_id_user_card_unique UNIQUE (id, user_id, credit_card_id);
alter table public.financial_transactions add constraint financial_transactions_id_user_unique UNIQUE (id, user_id);
alter table public.financial_transactions add constraint financial_transactions_operation_unique UNIQUE (user_id, client_operation_id);
alter table public.goal_financial_sources add constraint goal_financial_sources_unique UNIQUE (goal_id, account_id);
alter table public.goal_habit_links add constraint goal_habit_links_unique UNIQUE (goal_id, habit_id);
alter table public.goal_milestones add constraint goal_milestones_id_goal_user_unique UNIQUE (id, goal_id, user_id);
alter table public.goal_progress_entries add constraint goal_progress_entries_operation_unique UNIQUE (user_id, client_operation_id);
alter table public.goal_task_links add constraint goal_task_links_unique UNIQUE (goal_id, task_id);
alter table public.goals add constraint goals_id_user_unique UNIQUE (id, user_id);
alter table public.habit_checkins add constraint habit_checkins_client_operation_unique UNIQUE (user_id, client_operation_id);
alter table public.habit_checkins add constraint habit_checkins_id_user_unique UNIQUE (id, user_id);
alter table public.habit_reminders add constraint habit_reminders_unique UNIQUE (habit_id, reminder_time, channel);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_id_habit_user_unique UNIQUE (id, habit_id, user_id);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_start_unique UNIQUE (habit_id, effective_from);
alter table public.habits add constraint habits_id_user_unique UNIQUE (id, user_id);
alter table public.note_folders add constraint note_folders_id_user_unique UNIQUE (id, user_id);
alter table public.note_reminders add constraint note_reminders_unique UNIQUE (note_id, remind_at, channel);
alter table public.note_revisions add constraint note_revisions_version_unique UNIQUE (note_id, version_number);
alter table public.note_tags add constraint note_tags_id_user_unique UNIQUE (id, user_id);
alter table public.notes add constraint notes_id_user_unique UNIQUE (id, user_id);
alter table public.notification_deliveries add constraint notification_deliveries_id_user_unique UNIQUE (id, user_id);
alter table public.notification_jobs add constraint notification_jobs_id_user_unique UNIQUE (id, user_id);
alter table public.notification_preferences add constraint notification_preferences_id_user_unique UNIQUE (id, user_id);
alter table public.notification_preferences add constraint notification_preferences_unique_type UNIQUE (user_id, notification_type);
alter table public.notifications add constraint notifications_id_user_unique UNIQUE (id, user_id);
alter table public.payment_events add constraint payment_events_provider_event_unique UNIQUE (provider, provider_event_id);
alter table public.planner_categories add constraint planner_categories_id_user_unique UNIQUE (id, user_id);
alter table public.product_entitlement_items add constraint product_entitlement_items_unique UNIQUE (product_id, resource_type, theme_id);
alter table public.products add constraint products_sku_key UNIQUE (sku);
alter table public.products add constraint products_slug_key UNIQUE (slug);
alter table public.purchases add constraint purchases_id_user_unique UNIQUE (id, user_id);
alter table public.purchases add constraint purchases_idempotency_key_key UNIQUE (idempotency_key);
alter table public.push_subscriptions add constraint push_subscriptions_id_user_unique UNIQUE (id, user_id);
alter table public.sync_cursors add constraint sync_cursors_device_scope_unique UNIQUE (device_id, scope);
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_unique UNIQUE (user_id, device_id, client_operation_id);
alter table public.task_event_links add constraint task_event_links_unique UNIQUE (task_id, event_id);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_id_user_unique UNIQUE (id, user_id);
alter table public.tasks add constraint tasks_id_user_unique UNIQUE (id, user_id);
alter table public.theme_catalog add constraint theme_catalog_slug_key UNIQUE (slug);
alter table public.user_devices add constraint user_devices_id_user_unique UNIQUE (id, user_id);
alter table public.budget_alert_events add constraint budget_alert_events_period_check CHECK (period_end >= period_start);
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_percentage_check CHECK (percentage > 0::numeric AND percentage <= 1000::numeric);
alter table public.budgets add constraint budgets_amount_positive CHECK (amount_limit > 0::numeric);
alter table public.budgets add constraint budgets_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.budgets add constraint budgets_custom_period_end_check CHECK (period_type <> 'custom'::text OR ends_on IS NOT NULL);
alter table public.budgets add constraint budgets_dates_check CHECK (ends_on IS NULL OR ends_on >= starts_on);
alter table public.budgets add constraint budgets_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
alter table public.budgets add constraint budgets_period_type_check CHECK (period_type = ANY (ARRAY['weekly'::text, 'monthly'::text, 'custom'::text]));
alter table public.budgets add constraint budgets_week_starts_check CHECK (week_starts_on >= 0 AND week_starts_on <= 6);
alter table public.calendar_events add constraint calendar_events_color_check CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
alter table public.calendar_events add constraint calendar_events_dates_check CHECK (is_all_day AND starts_at IS NULL AND ends_at IS NULL AND start_date IS NOT NULL AND end_date_exclusive IS NOT NULL AND end_date_exclusive > start_date OR NOT is_all_day AND starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at AND start_date IS NULL AND end_date_exclusive IS NULL);
alter table public.calendar_events add constraint calendar_events_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
alter table public.credit_card_installments add constraint credit_card_installments_amount_check CHECK (amount > 0::numeric);
alter table public.credit_card_installments add constraint credit_card_installments_number_check CHECK (installment_count >= 1 AND installment_count <= 120 AND installment_number >= 1 AND installment_number <= installment_count);
alter table public.credit_card_installments add constraint credit_card_installments_status_check CHECK (status = ANY (ARRAY['scheduled'::text, 'posted'::text]));
alter table public.credit_card_invoice_payments add constraint credit_card_invoice_payments_amount_check CHECK (amount > 0::numeric);
alter table public.credit_card_invoices add constraint credit_card_invoices_dates_check CHECK (cycle_end >= cycle_start AND closing_date >= cycle_end AND due_on > closing_date);
alter table public.credit_card_invoices add constraint credit_card_invoices_status_check CHECK (status = ANY (ARRAY['open'::text, 'closed'::text, 'cancelled'::text]));
alter table public.credit_cards add constraint credit_cards_closing_day_check CHECK (closing_day >= 1 AND closing_day <= 31);
alter table public.credit_cards add constraint credit_cards_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.credit_cards add constraint credit_cards_due_day_check CHECK (due_day >= 1 AND due_day <= 31);
alter table public.credit_cards add constraint credit_cards_last_four_check CHECK (last_four_digits IS NULL OR last_four_digits ~ '^[0-9]{4}$'::text);
alter table public.credit_cards add constraint credit_cards_limit_check CHECK (credit_limit IS NULL OR credit_limit >= 0::numeric);
alter table public.credit_cards add constraint credit_cards_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
alter table public.dashboard_widget_preferences add constraint dashboard_widget_preferences_key_length CHECK (char_length(widget_key) >= 1 AND char_length(widget_key) <= 80);
alter table public.dashboard_widget_preferences add constraint dashboard_widget_preferences_layout_object CHECK (jsonb_typeof(layout_settings) = 'object'::text);
alter table public.entitlements add constraint entitlements_period_check CHECK (ends_at IS NULL OR ends_at > starts_at);
alter table public.entitlements add constraint entitlements_resource_check CHECK (resource_type = 'theme'::text AND theme_id IS NOT NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'finance_connected'::text])) AND theme_id IS NULL);
alter table public.entitlements add constraint entitlements_source_exactly_one CHECK (purchase_item_id IS NOT NULL AND subscription_id IS NULL OR purchase_item_id IS NULL AND subscription_id IS NOT NULL);
alter table public.entitlements add constraint entitlements_source_resource_check CHECK ((subscription_id IS NULL OR resource_type = 'finance_connected'::text) AND (purchase_item_id IS NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'theme'::text]))));
alter table public.entitlements add constraint entitlements_status_check CHECK (status = ANY (ARRAY['active'::text, 'revoked'::text, 'expired'::text]));
alter table public.event_exceptions add constraint event_exceptions_occurrence_key_length CHECK (char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
alter table public.event_exceptions add constraint event_exceptions_override_object CHECK (jsonb_typeof(override_data) = 'object'::text);
alter table public.event_exceptions add constraint event_exceptions_type_check CHECK (exception_type = ANY (ARRAY['cancelled'::text, 'modified'::text]));
alter table public.event_recurrence_rules add constraint event_recurrence_rules_config_object CHECK (jsonb_typeof(rule_config) = 'object'::text);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_dates_check CHECK (ends_on IS NULL OR ends_on >= starts_on);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_frequency_check CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
alter table public.event_recurrence_rules add constraint event_recurrence_rules_interval_check CHECK (interval_value > 0);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_occurrences_check CHECK (max_occurrences IS NULL OR max_occurrences > 0);
alter table public.event_recurrence_rules add constraint event_recurrence_rules_weekdays_check CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.event_reminders add constraint event_reminders_channel_check CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
alter table public.event_reminders add constraint event_reminders_occurrence_key_length CHECK (occurrence_key IS NULL OR char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
alter table public.event_reminders add constraint event_reminders_one_schedule_check CHECK (offset_minutes IS NOT NULL AND custom_send_at IS NULL AND offset_minutes >= 0 OR offset_minutes IS NULL AND custom_send_at IS NOT NULL);
alter table public.financial_accounts add constraint financial_accounts_color_check CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
alter table public.financial_accounts add constraint financial_accounts_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.financial_accounts add constraint financial_accounts_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
alter table public.financial_accounts add constraint financial_accounts_notes_length CHECK (notes IS NULL OR char_length(notes) <= 2000);
alter table public.financial_accounts add constraint financial_accounts_type_check CHECK (account_type = ANY (ARRAY['checking'::text, 'savings'::text, 'cash'::text, 'digital_wallet'::text, 'investment'::text, 'other'::text]));
alter table public.financial_categories add constraint financial_categories_color_check CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
alter table public.financial_categories add constraint financial_categories_icon_length CHECK (icon IS NULL OR char_length(icon) <= 80);
alter table public.financial_categories add constraint financial_categories_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
alter table public.financial_categories add constraint financial_categories_type_check CHECK (category_type = ANY (ARRAY['income'::text, 'expense'::text, 'both'::text]));
alter table public.financial_entries add constraint financial_entries_nonzero_check CHECK (signed_amount <> 0::numeric);
alter table public.financial_entries add constraint financial_entries_role_check CHECK (entry_role = ANY (ARRAY['primary'::text, 'transfer_out'::text, 'transfer_in'::text]));
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_amount_check CHECK (contribution_amount > 0::numeric);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_amount_check CHECK (amount > 0::numeric);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_description_length CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_key_length CHECK (char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_status_check CHECK ((status = ANY (ARRAY['scheduled'::text, 'skipped'::text])) AND transaction_id IS NULL OR (status = ANY (ARRAY['generated'::text, 'confirmed'::text])) AND transaction_id IS NOT NULL OR status = 'cancelled'::text);
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_type_check CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text]));
alter table public.financial_recurring_rules add constraint financial_recurring_rules_amount_check CHECK (amount > 0::numeric);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_config_check CHECK (jsonb_typeof(rule_config) = 'object'::text);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_dates_check CHECK (ends_on IS NULL OR ends_on >= starts_on);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_description_length CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_frequency_check CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
alter table public.financial_recurring_rules add constraint financial_recurring_rules_interval_check CHECK (interval_value > 0);
alter table public.financial_recurring_rules add constraint financial_recurring_rules_next_date_check CHECK (next_occurrence_on IS NULL OR next_occurrence_on >= starts_on AND (ends_on IS NULL OR next_occurrence_on <= ends_on));
alter table public.financial_recurring_rules add constraint financial_recurring_rules_type_check CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text]));
alter table public.financial_recurring_rules add constraint financial_recurring_rules_weekdays_check CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.financial_transactions add constraint financial_transactions_amount_positive CHECK (amount > 0::numeric);
alter table public.financial_transactions add constraint financial_transactions_card_installment_check CHECK (transaction_type = 'card_purchase'::text OR installment_count = 1);
alter table public.financial_transactions add constraint financial_transactions_category_shape_check CHECK ((transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'card_purchase'::text])) AND category_id IS NOT NULL OR (transaction_type = ANY (ARRAY['transfer'::text, 'adjustment'::text, 'card_payment'::text])) AND category_id IS NULL OR transaction_type = 'refund'::text AND category_id IS NOT NULL);
alter table public.financial_transactions add constraint financial_transactions_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.financial_transactions add constraint financial_transactions_description_length CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
alter table public.financial_transactions add constraint financial_transactions_installment_count_check CHECK (installment_count >= 1 AND installment_count <= 120);
alter table public.financial_transactions add constraint financial_transactions_notes_length CHECK (notes IS NULL OR char_length(notes) <= 2000);
alter table public.financial_transactions add constraint financial_transactions_refund_link_check CHECK (transaction_type = 'refund'::text AND related_transaction_id IS NOT NULL OR transaction_type <> 'refund'::text AND related_transaction_id IS NULL);
alter table public.financial_transactions add constraint financial_transactions_shape_check CHECK ((transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'refund'::text, 'card_payment'::text])) AND account_id IS NOT NULL AND credit_card_id IS NULL AND installment_count = 1 OR transaction_type = 'card_purchase'::text AND account_id IS NULL AND credit_card_id IS NOT NULL OR (transaction_type = ANY (ARRAY['transfer'::text, 'adjustment'::text])) AND account_id IS NULL AND credit_card_id IS NULL AND installment_count = 1);
alter table public.financial_transactions add constraint financial_transactions_status_check CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'cancelled'::text]));
alter table public.financial_transactions add constraint financial_transactions_type_check CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'transfer'::text, 'adjustment'::text, 'card_purchase'::text, 'card_payment'::text, 'refund'::text]));
alter table public.goal_financial_sources add constraint goal_financial_sources_method_check CHECK (contribution_method = ANY (ARRAY['account_balance'::text, 'contributions'::text]));
alter table public.goal_habit_links add constraint goal_habit_links_contribution_check CHECK (contribution_value > 0::numeric);
alter table public.goal_milestones add constraint goal_milestones_completion_check CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status = 'pending'::text AND completed_at IS NULL);
alter table public.goal_milestones add constraint goal_milestones_position_check CHECK ("position" >= 0);
alter table public.goal_milestones add constraint goal_milestones_status_check CHECK (status = ANY (ARRAY['pending'::text, 'completed'::text]));
alter table public.goal_milestones add constraint goal_milestones_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 180);
alter table public.goal_progress_entries add constraint goal_progress_entries_amount_check CHECK (amount > 0::numeric);
alter table public.goal_progress_entries add constraint goal_progress_entries_direction_check CHECK (direction = ANY (ARRAY['increase'::text, 'decrease'::text]));
alter table public.goal_progress_entries add constraint goal_progress_entries_note_length CHECK (note IS NULL OR char_length(note) <= 1000);
alter table public.goal_progress_entries add constraint goal_progress_entries_source_check CHECK (source_type = 'manual'::text AND source_task_id IS NULL AND source_habit_checkin_id IS NULL OR source_type = 'task'::text AND source_task_id IS NOT NULL AND source_habit_checkin_id IS NULL OR source_type = 'habit_checkin'::text AND source_task_id IS NULL AND source_habit_checkin_id IS NOT NULL);
alter table public.goal_reminders add constraint goal_reminders_channel_check CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
alter table public.goal_task_links add constraint goal_task_links_type_check CHECK (contribution_type = 'milestone'::text AND milestone_id IS NOT NULL AND numeric_contribution IS NULL OR contribution_type = 'numeric'::text AND milestone_id IS NULL AND numeric_contribution IS NOT NULL AND numeric_contribution > 0::numeric);
alter table public.goals add constraint goals_completion_check CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
alter table public.goals add constraint goals_dates_check CHECK (due_date IS NULL OR due_date >= starts_on);
alter table public.goals add constraint goals_numeric_fields_check CHECK (goal_type = 'numeric'::text AND target_value IS NOT NULL AND target_value > 0::numeric AND unit IS NOT NULL AND char_length(btrim(unit)) >= 1 AND char_length(btrim(unit)) <= 32 OR (goal_type = ANY (ARRAY['milestones'::text, 'completion'::text])) AND target_value IS NULL AND unit IS NULL);
alter table public.goals add constraint goals_status_check CHECK (status = ANY (ARRAY['not_started'::text, 'in_progress'::text, 'paused'::text, 'completed'::text, 'archived'::text]));
alter table public.goals add constraint goals_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
alter table public.goals add constraint goals_type_check CHECK (goal_type = ANY (ARRAY['milestones'::text, 'numeric'::text, 'completion'::text]));
alter table public.habit_checkins add constraint habit_checkins_quantity_check CHECK (quantity IS NULL AND quantity_unit IS NULL OR quantity > 0::numeric AND quantity_unit IS NOT NULL AND char_length(btrim(quantity_unit)) >= 1 AND char_length(btrim(quantity_unit)) <= 32);
alter table public.habit_checkins add constraint habit_checkins_timezone_length CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
alter table public.habit_checkins add constraint habit_checkins_void_fields_check CHECK (voided_at IS NOT NULL OR void_reason IS NULL);
alter table public.habit_checkins add constraint habit_checkins_void_reason_length CHECK (void_reason IS NULL OR char_length(void_reason) <= 500);
alter table public.habit_pauses add constraint habit_pauses_dates_check CHECK (ends_on IS NULL OR ends_on >= starts_on);
alter table public.habit_pauses add constraint habit_pauses_reason_length CHECK (reason IS NULL OR char_length(reason) <= 500);
alter table public.habit_reminders add constraint habit_reminders_channel_check CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
alter table public.habit_reminders add constraint habit_reminders_timezone_length CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
alter table public.habit_reminders add constraint habit_reminders_weekdays_check CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_config_object CHECK (jsonb_typeof(schedule_config) = 'object'::text);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_dates_check CHECK (effective_until IS NULL OR effective_until >= effective_from);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_frequency_check CHECK (frequency_type = ANY (ARRAY['daily'::text, 'specific_weekdays'::text, 'weekly_target'::text, 'interval_days'::text]));
alter table public.habit_schedule_versions add constraint habit_schedule_versions_frequency_shape_check CHECK (frequency_type = 'daily'::text AND interval_value = 1 AND target_count IS NULL AND weekdays IS NULL OR frequency_type = 'specific_weekdays'::text AND interval_value = 1 AND target_count IS NULL AND weekdays IS NOT NULL OR frequency_type = 'weekly_target'::text AND interval_value = 1 AND target_count IS NOT NULL AND weekdays IS NULL OR frequency_type = 'interval_days'::text AND interval_value > 0 AND target_count IS NULL AND weekdays IS NULL);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_interval_check CHECK (interval_value > 0);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_quantity_check CHECK (quantity_target IS NULL AND quantity_unit IS NULL OR quantity_target > 0::numeric AND quantity_unit IS NOT NULL AND char_length(btrim(quantity_unit)) >= 1 AND char_length(btrim(quantity_unit)) <= 32);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_target_count_check CHECK (target_count IS NULL OR target_count >= 1 AND target_count <= 7);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_timezone_length CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
alter table public.habit_schedule_versions add constraint habit_schedule_versions_weekdays_check CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.habits add constraint habits_status_check CHECK (status = ANY (ARRAY['active'::text, 'paused'::text, 'archived'::text]));
alter table public.habits add constraint habits_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
alter table public.note_folders add constraint note_folders_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
alter table public.note_folders add constraint note_folders_not_own_parent CHECK (parent_id IS NULL OR parent_id <> id);
alter table public.note_folders add constraint note_folders_position_nonnegative CHECK ("position" >= 0);
alter table public.note_reminders add constraint note_reminders_channel_check CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
alter table public.note_reminders add constraint note_reminders_timezone_length CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
alter table public.note_revisions add constraint note_revisions_reason_check CHECK (revision_reason = ANY (ARRAY['content_update'::text, 'conflict_recovery'::text, 'manual_restore'::text]));
alter table public.note_revisions add constraint note_revisions_snapshot_object CHECK (jsonb_typeof(content_doc_snapshot) = 'object'::text);
alter table public.note_revisions add constraint note_revisions_text_length CHECK (char_length(content_text_snapshot) <= 300000);
alter table public.note_tags add constraint note_tags_color_check CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
alter table public.note_tags add constraint note_tags_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 50);
alter table public.notes add constraint notes_content_doc_object CHECK (jsonb_typeof(content_doc) = 'object'::text);
alter table public.notes add constraint notes_content_doc_shape CHECK (COALESCE((content_doc ->> 'type'::text) = 'doc'::text, false) AND COALESCE(jsonb_typeof(content_doc -> 'content'::text) = 'array'::text, false));
alter table public.notes add constraint notes_content_schema_version_positive CHECK (content_schema_version > 0);
alter table public.notes add constraint notes_content_text_length CHECK (char_length(content_text) <= 300000);
alter table public.notes add constraint notes_title_length CHECK (title IS NULL OR char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
alter table public.notes add constraint notes_trash_fields_check CHECK (deleted_at IS NULL AND trash_expires_at IS NULL OR deleted_at IS NOT NULL AND trash_expires_at IS NOT NULL AND trash_expires_at >= deleted_at);
alter table public.notes add constraint notes_version_positive CHECK (version > 0);
alter table public.notification_deliveries add constraint notification_deliveries_attempts_check CHECK (attempt_count >= 0 AND attempt_count <= max_attempts AND max_attempts >= 1 AND max_attempts <= 20);
alter table public.notification_deliveries add constraint notification_deliveries_channel_check CHECK (channel = ANY (ARRAY['push'::text, 'email'::text]));
alter table public.notification_deliveries add constraint notification_deliveries_error_code_length CHECK (last_error_code IS NULL OR char_length(last_error_code) <= 100);
alter table public.notification_deliveries add constraint notification_deliveries_lease_state_check CHECK (status = 'processing'::text AND locked_by IS NOT NULL AND lock_token IS NOT NULL AND lease_expires_at IS NOT NULL AND last_claimed_at IS NOT NULL OR status <> 'processing'::text AND locked_by IS NULL AND lock_token IS NULL AND lease_expires_at IS NULL AND last_claimed_at IS NULL);
alter table public.notification_deliveries add constraint notification_deliveries_provider_id_length CHECK (provider_message_id IS NULL OR char_length(provider_message_id) <= 200);
alter table public.notification_deliveries add constraint notification_deliveries_sent_state_check CHECK (status = 'sent'::text AND sent_at IS NOT NULL OR status <> 'sent'::text AND sent_at IS NULL);
alter table public.notification_deliveries add constraint notification_deliveries_status_check CHECK (status = ANY (ARRAY['queued'::text, 'processing'::text, 'sent'::text, 'failed'::text, 'cancelled'::text]));
alter table public.notification_deliveries add constraint notification_deliveries_target_check CHECK (channel = 'push'::text AND push_subscription_id IS NOT NULL OR channel = 'email'::text AND push_subscription_id IS NULL);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_elapsed_check CHECK (elapsed_ms IS NULL OR elapsed_ms >= 0);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_error_length CHECK (error_code IS NULL OR char_length(error_code) <= 100);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_finished_check CHECK (outcome = 'started'::text AND finished_at IS NULL OR outcome <> 'started'::text AND finished_at IS NOT NULL AND finished_at >= started_at);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_number_check CHECK (attempt_number >= 1 AND attempt_number <= 20);
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_outcome_check CHECK (outcome = ANY (ARRAY['started'::text, 'sent'::text, 'transient_failure'::text, 'permanent_failure'::text, 'skipped'::text]));
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_status_check CHECK (provider_status_code IS NULL OR provider_status_code >= 100 AND provider_status_code <= 599);
alter table public.notification_jobs add constraint notification_jobs_attempts_check CHECK (attempt_count >= 0 AND attempt_count <= max_attempts AND max_attempts >= 1 AND max_attempts <= 20);
alter table public.notification_jobs add constraint notification_jobs_completion_state_check CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
alter table public.notification_jobs add constraint notification_jobs_error_code_length CHECK (last_error_code IS NULL OR char_length(last_error_code) <= 100);
alter table public.notification_jobs add constraint notification_jobs_idempotency_length CHECK (char_length(btrim(idempotency_key)) >= 1 AND char_length(btrim(idempotency_key)) <= 200);
alter table public.notification_jobs add constraint notification_jobs_lease_state_check CHECK (status = 'processing'::text AND locked_by IS NOT NULL AND lock_token IS NOT NULL AND lease_expires_at IS NOT NULL OR status <> 'processing'::text AND locked_by IS NULL AND lock_token IS NULL AND lease_expires_at IS NULL);
alter table public.notification_jobs add constraint notification_jobs_occurrence_key_length CHECK (occurrence_key IS NULL OR char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
alter table public.notification_jobs add constraint notification_jobs_payload_object CHECK (jsonb_typeof(payload) = 'object'::text);
alter table public.notification_jobs add constraint notification_jobs_status_check CHECK (status = ANY (ARRAY['queued'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'cancelled'::text]));
alter table public.notification_jobs add constraint notification_jobs_subject_pair_check CHECK (subject_type IS NULL AND subject_id IS NULL OR subject_type IS NOT NULL AND subject_id IS NOT NULL);
alter table public.notification_jobs add constraint notification_jobs_subject_type_check CHECK (subject_type IS NULL OR (subject_type = ANY (ARRAY['calendar_event'::text, 'task'::text, 'habit'::text, 'goal'::text, 'note'::text, 'budget'::text, 'subscription'::text])));
alter table public.notification_jobs add constraint notification_jobs_type_check CHECK (job_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'subscription_maintenance'::text, 'notification_cleanup'::text, 'sync_cleanup'::text]));
alter table public.notification_preferences add constraint notification_preferences_digest_check CHECK (digest_mode = ANY (ARRAY['none'::text, 'daily'::text]));
alter table public.notification_preferences add constraint notification_preferences_quiet_days_check CHECK (quiet_days IS NULL OR cardinality(quiet_days) >= 1 AND cardinality(quiet_days) <= 7 AND quiet_days <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.notification_preferences add constraint notification_preferences_quiet_hours_check CHECK (quiet_hours_start IS NULL AND quiet_hours_end IS NULL OR quiet_hours_start IS NOT NULL AND quiet_hours_end IS NOT NULL AND quiet_hours_start <> quiet_hours_end);
alter table public.notification_preferences add constraint notification_preferences_timezone_length CHECK (char_length(btrim(timezone)) >= 1 AND char_length(btrim(timezone)) <= 80);
alter table public.notification_preferences add constraint notification_preferences_type_check CHECK (notification_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'account_security'::text, 'product_updates'::text, 'system'::text]));
alter table public.notifications add constraint notifications_body_length CHECK (body IS NULL OR char_length(body) <= 2000);
alter table public.notifications add constraint notifications_data_object CHECK (jsonb_typeof(data) = 'object'::text);
alter table public.notifications add constraint notifications_expiry_check CHECK (expires_at IS NULL OR expires_at >= created_at);
alter table public.notifications add constraint notifications_route_internal CHECK (route IS NULL OR "left"(route, 1) = '/'::text AND "left"(route, 2) <> '//'::text);
alter table public.notifications add constraint notifications_source_key_length CHECK (source_key IS NULL OR char_length(source_key) >= 1 AND char_length(source_key) <= 200);
alter table public.notifications add constraint notifications_source_pair_check CHECK ((source_type IS NULL) = (source_key IS NULL));
alter table public.notifications add constraint notifications_source_type_check CHECK (source_type IS NULL OR (source_type = ANY (ARRAY['calendar_event'::text, 'task'::text, 'habit'::text, 'goal'::text, 'note'::text, 'budget'::text, 'subscription'::text, 'security'::text, 'system'::text])));
alter table public.notifications add constraint notifications_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 180);
alter table public.notifications add constraint notifications_type_check CHECK (notification_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'account_security'::text, 'product_updates'::text, 'system'::text]));
alter table public.payment_attempts add constraint payment_attempts_amount_nonnegative CHECK (amount >= 0::numeric);
alter table public.payment_attempts add constraint payment_attempts_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.payment_attempts add constraint payment_attempts_status_check CHECK (status = ANY (ARRAY['pending'::text, 'authorized'::text, 'settled'::text, 'failed'::text, 'cancelled'::text, 'refunded'::text, 'disputed'::text, 'chargeback'::text]));
alter table public.payment_events add constraint payment_events_status_check CHECK (processing_status = ANY (ARRAY['received'::text, 'processing'::text, 'processed'::text, 'failed'::text, 'ignored'::text]));
alter table public.planner_categories add constraint planner_categories_color_check CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
alter table public.planner_categories add constraint planner_categories_icon_length CHECK (icon IS NULL OR char_length(icon) <= 80);
alter table public.planner_categories add constraint planner_categories_name_length CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
alter table public.planner_categories add constraint planner_categories_scope_check CHECK (scope = ANY (ARRAY['calendar'::text, 'task'::text, 'habit'::text, 'goal'::text]));
alter table public.product_entitlement_items add constraint product_entitlement_items_resource_check CHECK (resource_type = 'theme'::text AND theme_id IS NOT NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'finance_connected'::text])) AND theme_id IS NULL);
alter table public.products add constraint products_billing_interval_check CHECK (billing_interval = ANY (ARRAY['one_time'::text, 'monthly'::text, 'annual'::text]));
alter table public.products add constraint products_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.products add constraint products_price_nonnegative CHECK (current_price >= 0::numeric);
alter table public.products add constraint products_status_check CHECK (status = ANY (ARRAY['draft'::text, 'published'::text, 'retired'::text]));
alter table public.products add constraint products_type_check CHECK (product_type = ANY (ARRAY['planner'::text, 'theme'::text, 'theme_bundle'::text, 'subscription'::text]));
alter table public.products add constraint products_type_interval_check CHECK (product_type = 'subscription'::text AND (billing_interval = ANY (ARRAY['monthly'::text, 'annual'::text])) OR product_type <> 'subscription'::text AND billing_interval = 'one_time'::text);
alter table public.profiles add constraint profiles_display_name_length CHECK (display_name IS NULL OR char_length(display_name) <= 80);
alter table public.purchase_items add constraint purchase_items_amounts_nonnegative CHECK (unit_amount >= 0::numeric AND line_total >= 0::numeric);
alter table public.purchase_items add constraint purchase_items_quantity_positive CHECK (quantity > 0);
alter table public.purchase_items add constraint purchase_items_snapshot_object CHECK (jsonb_typeof(product_snapshot) = 'object'::text);
alter table public.purchases add constraint purchases_amounts_nonnegative CHECK (subtotal_amount >= 0::numeric AND discount_amount >= 0::numeric AND total_amount >= 0::numeric);
alter table public.purchases add constraint purchases_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.purchases add constraint purchases_email_length CHECK (char_length(buyer_email) >= 3 AND char_length(buyer_email) <= 320);
alter table public.purchases add constraint purchases_status_check CHECK (status = ANY (ARRAY['created'::text, 'pending'::text, 'paid'::text, 'partially_refunded'::text, 'refunded'::text, 'cancelled'::text, 'disputed'::text, 'chargeback'::text]));
alter table public.push_subscriptions add constraint push_subscriptions_ciphertext_nonempty CHECK (octet_length(endpoint_ciphertext) > 0 AND octet_length(p256dh_ciphertext) > 0 AND octet_length(auth_ciphertext) > 0);
alter table public.push_subscriptions add constraint push_subscriptions_fingerprint_length CHECK (octet_length(endpoint_fingerprint) = 32);
alter table public.push_subscriptions add constraint push_subscriptions_key_version_length CHECK (char_length(btrim(encryption_key_version)) >= 1 AND char_length(btrim(encryption_key_version)) <= 80);
alter table public.push_subscriptions add constraint push_subscriptions_revoked_check CHECK (status = 'revoked'::text AND revoked_at IS NOT NULL OR status <> 'revoked'::text AND revoked_at IS NULL);
alter table public.push_subscriptions add constraint push_subscriptions_status_check CHECK (status = ANY (ARRAY['active'::text, 'revoked'::text, 'expired'::text]));
alter table public.subscriptions add constraint subscriptions_period_check CHECK (current_period_starts_at IS NULL OR current_period_ends_at IS NULL OR current_period_ends_at > current_period_starts_at);
alter table public.subscriptions add constraint subscriptions_status_check CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'past_due'::text, 'grace_period'::text, 'cancel_scheduled'::text, 'canceled'::text, 'expired'::text, 'paused'::text]));
alter table public.sync_change_log add constraint sync_change_log_change_type_check CHECK (change_type = ANY (ARRAY['upsert'::text, 'delete'::text]));
alter table public.sync_change_log add constraint sync_change_log_entity_type_check CHECK (entity_type = ANY (ARRAY['profile'::text, 'user_preferences'::text, 'user_device'::text, 'dashboard_widget_preference'::text, 'planner_category'::text, 'calendar_event'::text, 'event_recurrence_rule'::text, 'event_exception'::text, 'event_reminder'::text, 'task'::text, 'task_recurrence_rule'::text, 'task_subtask'::text, 'task_reminder'::text, 'task_event_link'::text, 'habit'::text, 'habit_schedule_version'::text, 'habit_checkin'::text, 'habit_pause'::text, 'habit_reminder'::text, 'goal'::text, 'goal_milestone'::text, 'goal_task_link'::text, 'goal_habit_link'::text, 'goal_progress_entry'::text, 'goal_reminder'::text, 'note_folder'::text, 'note'::text, 'note_tag'::text, 'note_tag_link'::text, 'note_reminder'::text, 'note_task_link'::text, 'note_event_link'::text, 'note_goal_link'::text, 'financial_category'::text, 'financial_account'::text, 'financial_transaction'::text, 'financial_entry'::text, 'credit_card'::text, 'credit_card_invoice'::text, 'credit_card_installment'::text, 'credit_card_invoice_payment'::text, 'financial_recurring_rule'::text, 'financial_recurring_occurrence'::text, 'budget'::text, 'budget_alert_threshold'::text, 'budget_alert_event'::text, 'goal_financial_source'::text, 'financial_goal_transaction_link'::text, 'notification_preference'::text]));
alter table public.sync_change_log add constraint sync_change_log_entity_version_check CHECK (entity_version IS NULL OR entity_version > 0);
alter table public.sync_change_log add constraint sync_change_log_metadata_object CHECK (jsonb_typeof(metadata) = 'object'::text);
alter table public.sync_change_log add constraint sync_change_log_operation_pair_check CHECK (source_device_id IS NULL AND client_operation_id IS NULL OR source_device_id IS NOT NULL AND client_operation_id IS NOT NULL);
alter table public.sync_cursors add constraint sync_cursors_change_id_check CHECK (last_change_id >= 0);
alter table public.sync_cursors add constraint sync_cursors_scope_check CHECK (scope = ANY (ARRAY['all'::text, 'planner'::text, 'habits_goals'::text, 'notes'::text, 'finance'::text, 'preferences'::text]));
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_entity_type_check CHECK (result_entity_type IS NULL OR (result_entity_type = ANY (ARRAY['profile'::text, 'user_preferences'::text, 'user_device'::text, 'dashboard_widget_preference'::text, 'planner_category'::text, 'calendar_event'::text, 'event_recurrence_rule'::text, 'event_exception'::text, 'event_reminder'::text, 'task'::text, 'task_recurrence_rule'::text, 'task_subtask'::text, 'task_reminder'::text, 'task_event_link'::text, 'habit'::text, 'habit_schedule_version'::text, 'habit_checkin'::text, 'habit_pause'::text, 'habit_reminder'::text, 'goal'::text, 'goal_milestone'::text, 'goal_task_link'::text, 'goal_habit_link'::text, 'goal_progress_entry'::text, 'goal_reminder'::text, 'note_folder'::text, 'note'::text, 'note_tag'::text, 'note_tag_link'::text, 'note_reminder'::text, 'note_task_link'::text, 'note_event_link'::text, 'note_goal_link'::text, 'financial_category'::text, 'financial_account'::text, 'financial_transaction'::text, 'financial_entry'::text, 'credit_card'::text, 'credit_card_invoice'::text, 'credit_card_installment'::text, 'credit_card_invoice_payment'::text, 'financial_recurring_rule'::text, 'financial_recurring_occurrence'::text, 'budget'::text, 'budget_alert_threshold'::text, 'budget_alert_event'::text, 'goal_financial_source'::text, 'financial_goal_transaction_link'::text, 'notification_preference'::text])));
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_operation_length CHECK (char_length(btrim(operation_type)) >= 1 AND char_length(btrim(operation_type)) <= 100);
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_response_object CHECK (jsonb_typeof(response_snapshot) = 'object'::text);
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_status_check CHECK (result_status = ANY (ARRAY['processing'::text, 'applied'::text, 'rejected'::text, 'conflict'::text]));
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_version_check CHECK (result_version IS NULL OR result_version > 0);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_config_object CHECK (jsonb_typeof(rule_config) = 'object'::text);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_dates_check CHECK (ends_on IS NULL OR ends_on >= starts_on);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_frequency_check CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
alter table public.task_recurrence_rules add constraint task_recurrence_rules_interval_check CHECK (interval_value > 0);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_occurrences_check CHECK (max_occurrences IS NULL OR max_occurrences > 0);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_offset_check CHECK (start_offset_days IS NULL OR start_offset_days >= 0);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_priority_check CHECK (template_priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text]));
alter table public.task_recurrence_rules add constraint task_recurrence_rules_subtasks_array CHECK (jsonb_typeof(subtasks_template) = 'array'::text);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_title_length CHECK (char_length(btrim(template_title)) >= 1 AND char_length(btrim(template_title)) <= 200);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_weekdays_check CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
alter table public.task_reminders add constraint task_reminders_channel_check CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
alter table public.task_reminders add constraint task_reminders_one_schedule_check CHECK (offset_minutes IS NOT NULL AND custom_send_at IS NULL AND offset_minutes >= 0 OR offset_minutes IS NULL AND custom_send_at IS NOT NULL);
alter table public.task_subtasks add constraint task_subtasks_completion_check CHECK (is_completed AND completed_at IS NOT NULL OR NOT is_completed AND completed_at IS NULL);
alter table public.task_subtasks add constraint task_subtasks_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 200);
alter table public.tasks add constraint tasks_completion_check CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
alter table public.tasks add constraint tasks_dates_check CHECK (start_date IS NULL OR due_date IS NULL OR due_date >= start_date);
alter table public.tasks add constraint tasks_priority_check CHECK (priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text]));
alter table public.tasks add constraint tasks_recurrence_fields_check CHECK (recurrence_rule_id IS NULL AND occurrence_key IS NULL OR recurrence_rule_id IS NOT NULL AND occurrence_key IS NOT NULL);
alter table public.tasks add constraint tasks_status_check CHECK (status = ANY (ARRAY['todo'::text, 'in_progress'::text, 'completed'::text]));
alter table public.tasks add constraint tasks_title_length CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 200);
alter table public.theme_catalog add constraint theme_catalog_config_object CHECK (jsonb_typeof(theme_config) = 'object'::text);
alter table public.theme_catalog add constraint theme_catalog_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 100);
alter table public.theme_catalog add constraint theme_catalog_preview_array CHECK (jsonb_typeof(preview_assets) = 'array'::text);
alter table public.theme_catalog add constraint theme_catalog_status_check CHECK (status = ANY (ARRAY['draft'::text, 'published'::text, 'retired'::text]));
alter table public.theme_catalog add constraint theme_catalog_version_positive CHECK (version > 0);
alter table public.user_devices add constraint user_devices_label_length CHECK (device_label IS NULL OR char_length(device_label) <= 120);
alter table public.user_devices add constraint user_devices_platform_check CHECK (platform = ANY (ARRAY['android'::text, 'ios'::text, 'windows'::text, 'macos'::text, 'linux'::text, 'other'::text]));
alter table public.user_preferences add constraint user_preferences_appearance_check CHECK (appearance = ANY (ARRAY['light'::text, 'dark'::text, 'system'::text]));
alter table public.user_preferences add constraint user_preferences_currency_check CHECK (currency ~ '^[A-Z]{3}$'::text);
alter table public.user_preferences add constraint user_preferences_date_format_check CHECK (date_format = ANY (ARRAY['DD/MM/YYYY'::text, 'MM/DD/YYYY'::text, 'YYYY-MM-DD'::text]));
alter table public.user_preferences add constraint user_preferences_week_starts_on_check CHECK (week_starts_on >= 0 AND week_starts_on <= 6);
alter table public.budget_alert_events add constraint budget_alert_events_budget_user_fk FOREIGN KEY (budget_id, user_id) REFERENCES budgets(id, user_id) ON DELETE CASCADE;
alter table public.budget_alert_events add constraint budget_alert_events_threshold_fk FOREIGN KEY (threshold_id, budget_id, user_id) REFERENCES budget_alert_thresholds(id, budget_id, user_id) ON DELETE CASCADE;
alter table public.budget_alert_thresholds add constraint budget_alert_thresholds_budget_user_fk FOREIGN KEY (budget_id, user_id) REFERENCES budgets(id, user_id) ON DELETE CASCADE;
alter table public.budgets add constraint budgets_category_fk FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
alter table public.budgets add constraint budgets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.calendar_events add constraint calendar_events_category_fk FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
alter table public.calendar_events add constraint calendar_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.credit_card_installments add constraint credit_card_installments_invoice_fk FOREIGN KEY (invoice_id, user_id, card_id) REFERENCES credit_card_invoices(id, user_id, card_id) ON DELETE RESTRICT;
alter table public.credit_card_installments add constraint credit_card_installments_purchase_fk FOREIGN KEY (purchase_transaction_id, user_id, card_id) REFERENCES financial_transactions(id, user_id, credit_card_id) ON DELETE RESTRICT;
alter table public.credit_card_invoice_payments add constraint credit_card_invoice_payments_invoice_fk FOREIGN KEY (invoice_id, user_id, card_id) REFERENCES credit_card_invoices(id, user_id, card_id) ON DELETE RESTRICT;
alter table public.credit_card_invoice_payments add constraint credit_card_invoice_payments_transaction_fk FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
alter table public.credit_card_invoices add constraint credit_card_invoices_card_user_fk FOREIGN KEY (card_id, user_id) REFERENCES credit_cards(id, user_id) ON DELETE RESTRICT;
alter table public.credit_cards add constraint credit_cards_payment_account_fk FOREIGN KEY (payment_account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.credit_cards add constraint credit_cards_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.dashboard_widget_preferences add constraint dashboard_widget_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.entitlements add constraint entitlements_purchase_item_id_fkey FOREIGN KEY (purchase_item_id) REFERENCES purchase_items(id) ON DELETE RESTRICT;
alter table public.entitlements add constraint entitlements_subscription_id_fkey FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE RESTRICT;
alter table public.entitlements add constraint entitlements_theme_id_fkey FOREIGN KEY (theme_id) REFERENCES theme_catalog(id) ON DELETE RESTRICT;
alter table public.entitlements add constraint entitlements_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.event_exceptions add constraint event_exceptions_event_user_fk FOREIGN KEY (event_id, user_id) REFERENCES event_recurrence_rules(event_id, user_id) ON DELETE CASCADE;
alter table public.event_recurrence_rules add constraint event_recurrence_rules_event_fk FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
alter table public.event_reminders add constraint event_reminders_event_user_fk FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
alter table public.financial_accounts add constraint financial_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.financial_categories add constraint financial_categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.financial_entries add constraint financial_entries_account_user_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.financial_entries add constraint financial_entries_transaction_user_fk FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_account_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_goal_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.financial_goal_transaction_links add constraint financial_goal_transaction_links_transaction_fk FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_account_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_category_fk FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_rule_fk FOREIGN KEY (recurring_rule_id, user_id) REFERENCES financial_recurring_rules(id, user_id) ON DELETE CASCADE;
alter table public.financial_recurring_occurrences add constraint financial_recurring_occurrences_transaction_fk FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_rules add constraint financial_recurring_rules_account_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_rules add constraint financial_recurring_rules_category_fk FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
alter table public.financial_recurring_rules add constraint financial_recurring_rules_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.financial_transactions add constraint financial_transactions_account_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.financial_transactions add constraint financial_transactions_category_fk FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
alter table public.financial_transactions add constraint financial_transactions_credit_card_fk FOREIGN KEY (credit_card_id, user_id) REFERENCES credit_cards(id, user_id) ON DELETE RESTRICT;
alter table public.financial_transactions add constraint financial_transactions_related_fk FOREIGN KEY (related_transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
alter table public.financial_transactions add constraint financial_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.goal_financial_sources add constraint goal_financial_sources_account_fk FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
alter table public.goal_financial_sources add constraint goal_financial_sources_goal_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_habit_links add constraint goal_habit_links_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_habit_links add constraint goal_habit_links_habit_user_fk FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
alter table public.goal_milestones add constraint goal_milestones_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_progress_entries add constraint goal_progress_entries_checkin_user_fk FOREIGN KEY (source_habit_checkin_id, user_id) REFERENCES habit_checkins(id, user_id) ON DELETE RESTRICT;
alter table public.goal_progress_entries add constraint goal_progress_entries_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_progress_entries add constraint goal_progress_entries_task_user_fk FOREIGN KEY (source_task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE RESTRICT;
alter table public.goal_reminders add constraint goal_reminders_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_task_links add constraint goal_task_links_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.goal_task_links add constraint goal_task_links_milestone_fk FOREIGN KEY (milestone_id, goal_id, user_id) REFERENCES goal_milestones(id, goal_id, user_id) ON DELETE RESTRICT;
alter table public.goal_task_links add constraint goal_task_links_task_user_fk FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
alter table public.goals add constraint goals_category_fk FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
alter table public.goals add constraint goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.habit_checkins add constraint habit_checkins_habit_user_fk FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
alter table public.habit_checkins add constraint habit_checkins_schedule_fk FOREIGN KEY (schedule_version_id, habit_id, user_id) REFERENCES habit_schedule_versions(id, habit_id, user_id) ON DELETE RESTRICT;
alter table public.habit_pauses add constraint habit_pauses_habit_user_fk FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
alter table public.habit_reminders add constraint habit_reminders_habit_user_fk FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
alter table public.habit_schedule_versions add constraint habit_schedule_versions_habit_user_fk FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
alter table public.habits add constraint habits_category_fk FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
alter table public.habits add constraint habits_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.note_event_links add constraint note_event_links_event_user_fk FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
alter table public.note_event_links add constraint note_event_links_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_folders add constraint note_folders_parent_user_fk FOREIGN KEY (parent_id, user_id) REFERENCES note_folders(id, user_id) ON DELETE SET NULL (parent_id);
alter table public.note_folders add constraint note_folders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.note_goal_links add constraint note_goal_links_goal_user_fk FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
alter table public.note_goal_links add constraint note_goal_links_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_reminders add constraint note_reminders_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_revisions add constraint note_revisions_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_tag_links add constraint note_tag_links_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_tag_links add constraint note_tag_links_tag_user_fk FOREIGN KEY (tag_id, user_id) REFERENCES note_tags(id, user_id) ON DELETE CASCADE;
alter table public.note_tags add constraint note_tags_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.note_task_links add constraint note_task_links_note_user_fk FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
alter table public.note_task_links add constraint note_task_links_task_user_fk FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
alter table public.notes add constraint notes_folder_user_fk FOREIGN KEY (folder_id, user_id) REFERENCES note_folders(id, user_id) ON DELETE SET NULL (folder_id);
alter table public.notes add constraint notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.notification_deliveries add constraint notification_deliveries_notification_fk FOREIGN KEY (notification_id, user_id) REFERENCES notifications(id, user_id) ON DELETE CASCADE;
alter table public.notification_deliveries add constraint notification_deliveries_push_subscription_fk FOREIGN KEY (push_subscription_id, user_id) REFERENCES push_subscriptions(id, user_id) ON DELETE CASCADE;
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_delivery_fk FOREIGN KEY (delivery_id, user_id) REFERENCES notification_deliveries(id, user_id) ON DELETE CASCADE;
alter table public.notification_delivery_attempts add constraint notification_delivery_attempts_subscription_fk FOREIGN KEY (push_subscription_id, user_id) REFERENCES push_subscriptions(id, user_id) ON DELETE SET NULL (push_subscription_id);
alter table public.notification_jobs add constraint notification_jobs_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.notification_preferences add constraint notification_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.notifications add constraint notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.payment_attempts add constraint payment_attempts_purchase_id_fkey FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE RESTRICT;
alter table public.payment_attempts add constraint payment_attempts_purchase_user_fk FOREIGN KEY (purchase_id, user_id) REFERENCES purchases(id, user_id) ON DELETE RESTRICT;
alter table public.payment_attempts add constraint payment_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.planner_categories add constraint planner_categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.product_entitlement_items add constraint product_entitlement_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
alter table public.product_entitlement_items add constraint product_entitlement_items_theme_id_fkey FOREIGN KEY (theme_id) REFERENCES theme_catalog(id) ON DELETE RESTRICT;
alter table public.profiles add constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.purchase_items add constraint purchase_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
alter table public.purchase_items add constraint purchase_items_purchase_id_fkey FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE RESTRICT;
alter table public.purchases add constraint purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.push_subscriptions add constraint push_subscriptions_device_fk FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
alter table public.push_subscriptions add constraint push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.subscriptions add constraint subscriptions_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
alter table public.subscriptions add constraint subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.sync_change_log add constraint sync_change_log_device_fk FOREIGN KEY (source_device_id, user_id) REFERENCES user_devices(id, user_id);
alter table public.sync_change_log add constraint sync_change_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.sync_cursors add constraint sync_cursors_device_fk FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
alter table public.sync_cursors add constraint sync_cursors_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_device_fk FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
alter table public.sync_mutation_receipts add constraint sync_mutation_receipts_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.task_event_links add constraint task_event_links_event_user_fk FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
alter table public.task_event_links add constraint task_event_links_task_user_fk FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
alter table public.task_event_links add constraint task_event_links_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.task_recurrence_rules add constraint task_recurrence_rules_category_fk FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
alter table public.task_recurrence_rules add constraint task_recurrence_rules_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.task_reminders add constraint task_reminders_task_user_fk FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
alter table public.task_subtasks add constraint task_subtasks_task_user_fk FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
alter table public.tasks add constraint tasks_category_fk FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
alter table public.tasks add constraint tasks_recurrence_rule_user_fk FOREIGN KEY (recurrence_rule_id, user_id) REFERENCES task_recurrence_rules(id, user_id) ON DELETE CASCADE;
alter table public.tasks add constraint tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.user_devices add constraint user_devices_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
alter table public.user_preferences add constraint user_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

CREATE INDEX budget_alert_events_user_triggered_idx ON public.budget_alert_events USING btree (user_id, triggered_at DESC);
CREATE INDEX budgets_user_active_idx ON public.budgets USING btree (user_id, period_type, starts_on DESC) WHERE is_active;
CREATE INDEX calendar_events_user_dates_idx ON public.calendar_events USING btree (user_id, start_date, end_date_exclusive) WHERE ((deleted_at IS NULL) AND is_all_day);
CREATE INDEX calendar_events_user_start_idx ON public.calendar_events USING btree (user_id, starts_at) WHERE ((deleted_at IS NULL) AND (NOT is_all_day));
CREATE INDEX calendar_events_user_updated_idx ON public.calendar_events USING btree (user_id, updated_at DESC) WHERE (deleted_at IS NULL);
CREATE INDEX credit_card_installments_invoice_idx ON public.credit_card_installments USING btree (invoice_id, user_id) WHERE (invoice_id IS NOT NULL);
CREATE INDEX credit_card_installments_user_due_idx ON public.credit_card_installments USING btree (user_id, due_on, status);
CREATE INDEX credit_card_invoice_payments_invoice_idx ON public.credit_card_invoice_payments USING btree (user_id, invoice_id, paid_on);
CREATE INDEX credit_card_invoices_card_cycle_idx ON public.credit_card_invoices USING btree (card_id, cycle_start DESC);
CREATE INDEX credit_card_invoices_user_due_idx ON public.credit_card_invoices USING btree (user_id, due_on DESC);
CREATE INDEX credit_cards_user_active_idx ON public.credit_cards USING btree (user_id, name) WHERE (archived_at IS NULL);
CREATE INDEX dashboard_widget_preferences_order_idx ON public.dashboard_widget_preferences USING btree (user_id, "position");
CREATE UNIQUE INDEX entitlements_purchase_non_theme_unique ON public.entitlements USING btree (purchase_item_id, resource_type) WHERE ((purchase_item_id IS NOT NULL) AND (theme_id IS NULL));
CREATE UNIQUE INDEX entitlements_purchase_source_unique ON public.entitlements USING btree (purchase_item_id, resource_type, theme_id) WHERE (purchase_item_id IS NOT NULL);
CREATE UNIQUE INDEX entitlements_subscription_non_theme_unique ON public.entitlements USING btree (subscription_id, resource_type) WHERE ((subscription_id IS NOT NULL) AND (theme_id IS NULL));
CREATE UNIQUE INDEX entitlements_subscription_source_unique ON public.entitlements USING btree (subscription_id, resource_type, theme_id) WHERE ((subscription_id IS NOT NULL) AND (theme_id IS NOT NULL));
CREATE INDEX entitlements_user_resource_idx ON public.entitlements USING btree (user_id, resource_type, status);
CREATE INDEX event_exceptions_user_idx ON public.event_exceptions USING btree (user_id, event_id);
CREATE INDEX event_recurrence_rules_user_active_idx ON public.event_recurrence_rules USING btree (user_id, starts_on) WHERE is_active;
CREATE INDEX event_reminders_user_active_idx ON public.event_reminders USING btree (user_id, event_id) WHERE is_active;
CREATE INDEX financial_accounts_user_active_idx ON public.financial_accounts USING btree (user_id, account_type, name) WHERE (archived_at IS NULL);
CREATE INDEX financial_categories_user_type_active_idx ON public.financial_categories USING btree (user_id, category_type, name) WHERE (archived_at IS NULL);
CREATE UNIQUE INDEX financial_categories_user_type_name_unique ON public.financial_categories USING btree (user_id, category_type, lower(name));
CREATE INDEX financial_entries_account_date_idx ON public.financial_entries USING btree (user_id, account_id, effective_date DESC);
CREATE INDEX financial_entries_transaction_idx ON public.financial_entries USING btree (transaction_id, user_id);
CREATE INDEX financial_recurring_occurrences_user_date_idx ON public.financial_recurring_occurrences USING btree (user_id, scheduled_on DESC, status);
CREATE INDEX financial_recurring_rules_user_active_idx ON public.financial_recurring_rules USING btree (user_id, next_occurrence_on) WHERE is_active;
CREATE INDEX financial_transactions_user_category_date_idx ON public.financial_transactions USING btree (user_id, category_id, transaction_date DESC) WHERE (deleted_at IS NULL);
CREATE INDEX financial_transactions_user_date_idx ON public.financial_transactions USING btree (user_id, transaction_date DESC) WHERE (deleted_at IS NULL);
CREATE INDEX financial_transactions_user_status_idx ON public.financial_transactions USING btree (user_id, status, transaction_date DESC) WHERE (deleted_at IS NULL);
CREATE INDEX financial_transactions_user_type_date_idx ON public.financial_transactions USING btree (user_id, transaction_type, transaction_date DESC) WHERE (deleted_at IS NULL);
CREATE INDEX goal_habit_links_user_habit_idx ON public.goal_habit_links USING btree (user_id, habit_id) WHERE is_active;
CREATE UNIQUE INDEX goal_milestones_goal_position_unique ON public.goal_milestones USING btree (goal_id, "position");
CREATE INDEX goal_milestones_user_goal_idx ON public.goal_milestones USING btree (user_id, goal_id, "position");
CREATE UNIQUE INDEX goal_progress_entries_checkin_source_unique ON public.goal_progress_entries USING btree (goal_id, source_habit_checkin_id) WHERE (source_habit_checkin_id IS NOT NULL);
CREATE UNIQUE INDEX goal_progress_entries_task_source_unique ON public.goal_progress_entries USING btree (goal_id, source_task_id) WHERE (source_task_id IS NOT NULL);
CREATE INDEX goal_progress_entries_user_goal_date_idx ON public.goal_progress_entries USING btree (user_id, goal_id, occurred_at DESC);
CREATE INDEX goal_reminders_user_active_idx ON public.goal_reminders USING btree (user_id, remind_at) WHERE is_active;
CREATE INDEX goal_task_links_user_task_idx ON public.goal_task_links USING btree (user_id, task_id) WHERE is_active;
CREATE INDEX goals_user_status_due_idx ON public.goals USING btree (user_id, status, due_date) WHERE (deleted_at IS NULL);
CREATE INDEX goals_user_updated_idx ON public.goals USING btree (user_id, updated_at DESC) WHERE (deleted_at IS NULL);
CREATE INDEX habit_checkins_schedule_version_idx ON public.habit_checkins USING btree (schedule_version_id, performed_on);
CREATE INDEX habit_checkins_user_habit_date_idx ON public.habit_checkins USING btree (user_id, habit_id, performed_on DESC) WHERE (voided_at IS NULL);
CREATE INDEX habit_pauses_user_habit_period_idx ON public.habit_pauses USING btree (user_id, habit_id, starts_on, ends_on);
CREATE INDEX habit_reminders_user_active_idx ON public.habit_reminders USING btree (user_id, habit_id) WHERE is_active;
CREATE INDEX habit_schedule_versions_user_period_idx ON public.habit_schedule_versions USING btree (user_id, habit_id, effective_from DESC);
CREATE INDEX habits_user_category_idx ON public.habits USING btree (user_id, category_id) WHERE (deleted_at IS NULL);
CREATE INDEX habits_user_status_idx ON public.habits USING btree (user_id, status, created_at DESC) WHERE (deleted_at IS NULL);
CREATE INDEX note_event_links_user_event_idx ON public.note_event_links USING btree (user_id, event_id);
CREATE UNIQUE INDEX note_folders_child_name_unique ON public.note_folders USING btree (user_id, parent_id, lower(name)) WHERE (parent_id IS NOT NULL);
CREATE UNIQUE INDEX note_folders_root_name_unique ON public.note_folders USING btree (user_id, lower(name)) WHERE (parent_id IS NULL);
CREATE INDEX note_folders_user_parent_order_idx ON public.note_folders USING btree (user_id, parent_id, "position", name);
CREATE INDEX note_goal_links_user_goal_idx ON public.note_goal_links USING btree (user_id, goal_id);
CREATE INDEX note_reminders_user_active_idx ON public.note_reminders USING btree (user_id, remind_at) WHERE is_active;
CREATE INDEX note_revisions_user_note_created_idx ON public.note_revisions USING btree (user_id, note_id, created_at DESC);
CREATE INDEX note_tag_links_user_tag_idx ON public.note_tag_links USING btree (user_id, tag_id, note_id);
CREATE INDEX note_tags_user_created_idx ON public.note_tags USING btree (user_id, created_at DESC);
CREATE UNIQUE INDEX note_tags_user_name_unique ON public.note_tags USING btree (user_id, lower(name));
CREATE INDEX note_task_links_user_task_idx ON public.note_task_links USING btree (user_id, task_id);
CREATE INDEX notes_search_vector_gin_idx ON public.notes USING gin (search_vector) WHERE (deleted_at IS NULL);
CREATE INDEX notes_user_favorites_idx ON public.notes USING btree (user_id, updated_at DESC) WHERE (is_favorite AND (deleted_at IS NULL));
CREATE INDEX notes_user_folder_updated_idx ON public.notes USING btree (user_id, folder_id, updated_at DESC) WHERE (deleted_at IS NULL);
CREATE INDEX notes_user_updated_idx ON public.notes USING btree (user_id, updated_at DESC) WHERE (deleted_at IS NULL);
CREATE UNIQUE INDEX notification_deliveries_email_unique ON public.notification_deliveries USING btree (notification_id) WHERE (channel = 'email'::text);
CREATE UNIQUE INDEX notification_deliveries_push_unique ON public.notification_deliveries USING btree (notification_id, push_subscription_id) WHERE (channel = 'push'::text);
CREATE INDEX notification_deliveries_queue_idx ON public.notification_deliveries USING btree (available_at, created_at) WHERE (status = ANY (ARRAY['queued'::text, 'processing'::text]));
CREATE INDEX notification_deliveries_user_history_idx ON public.notification_deliveries USING btree (user_id, created_at DESC);
CREATE UNIQUE INDEX notification_delivery_attempts_email_unique ON public.notification_delivery_attempts USING btree (delivery_id, attempt_number) WHERE (push_subscription_id IS NULL);
CREATE UNIQUE INDEX notification_delivery_attempts_push_unique ON public.notification_delivery_attempts USING btree (delivery_id, push_subscription_id, attempt_number) WHERE (push_subscription_id IS NOT NULL);
CREATE INDEX notification_delivery_attempts_user_delivery_idx ON public.notification_delivery_attempts USING btree (user_id, delivery_id, started_at DESC);
CREATE UNIQUE INDEX notification_jobs_idempotency_unique ON public.notification_jobs USING btree (user_id, job_type, idempotency_key);
CREATE INDEX notification_jobs_queue_idx ON public.notification_jobs USING btree (available_at, created_at) WHERE (status = ANY (ARRAY['queued'::text, 'processing'::text]));
CREATE INDEX notification_jobs_subject_idx ON public.notification_jobs USING btree (user_id, subject_type, subject_id) WHERE (subject_id IS NOT NULL);
CREATE INDEX notification_preferences_user_type_idx ON public.notification_preferences USING btree (user_id, notification_type);
CREATE INDEX notifications_expiry_idx ON public.notifications USING btree (expires_at) WHERE (expires_at IS NOT NULL);
CREATE INDEX notifications_user_inbox_idx ON public.notifications USING btree (user_id, created_at DESC, id DESC) WHERE (archived_at IS NULL);
CREATE UNIQUE INDEX notifications_user_source_unique ON public.notifications USING btree (user_id, source_key) WHERE (source_key IS NOT NULL);
CREATE INDEX notifications_user_unread_idx ON public.notifications USING btree (user_id, created_at DESC) WHERE ((read_at IS NULL) AND (archived_at IS NULL));
CREATE UNIQUE INDEX payment_attempts_provider_id_unique ON public.payment_attempts USING btree (provider, provider_payment_id) WHERE (provider_payment_id IS NOT NULL);
CREATE INDEX payment_attempts_purchase_idx ON public.payment_attempts USING btree (purchase_id, created_at DESC);
CREATE INDEX planner_categories_user_scope_idx ON public.planner_categories USING btree (user_id, scope) WHERE (archived_at IS NULL);
CREATE UNIQUE INDEX planner_categories_user_scope_name_unique ON public.planner_categories USING btree (user_id, scope, lower(name));
CREATE UNIQUE INDEX product_entitlement_items_non_theme_unique ON public.product_entitlement_items USING btree (product_id, resource_type) WHERE (theme_id IS NULL);
CREATE INDEX purchase_items_purchase_idx ON public.purchase_items USING btree (purchase_id);
CREATE UNIQUE INDEX purchases_provider_order_unique ON public.purchases USING btree (provider, provider_order_id) WHERE ((provider IS NOT NULL) AND (provider_order_id IS NOT NULL));
CREATE INDEX purchases_user_created_idx ON public.purchases USING btree (user_id, created_at DESC);
CREATE UNIQUE INDEX push_subscriptions_fingerprint_unique ON public.push_subscriptions USING btree (endpoint_fingerprint);
CREATE INDEX push_subscriptions_user_active_idx ON public.push_subscriptions USING btree (user_id, device_id, updated_at DESC) WHERE (status = 'active'::text);
CREATE UNIQUE INDEX subscriptions_provider_id_unique ON public.subscriptions USING btree (provider, provider_subscription_id) WHERE (provider_subscription_id IS NOT NULL);
CREATE INDEX subscriptions_user_status_idx ON public.subscriptions USING btree (user_id, status);
CREATE INDEX sync_change_log_entity_history_idx ON public.sync_change_log USING btree (user_id, entity_type, entity_id, change_id DESC);
CREATE UNIQUE INDEX sync_change_log_operation_entity_unique ON public.sync_change_log USING btree (user_id, source_device_id, client_operation_id, entity_type, entity_id) WHERE ((source_device_id IS NOT NULL) AND (client_operation_id IS NOT NULL));
CREATE INDEX sync_change_log_user_cursor_idx ON public.sync_change_log USING btree (user_id, change_id);
CREATE INDEX sync_cursors_user_updated_idx ON public.sync_cursors USING btree (user_id, updated_at DESC);
CREATE INDEX sync_mutation_receipts_user_created_idx ON public.sync_mutation_receipts USING btree (user_id, created_at DESC);
CREATE INDEX task_event_links_event_idx ON public.task_event_links USING btree (event_id);
CREATE INDEX task_recurrence_rules_user_active_idx ON public.task_recurrence_rules USING btree (user_id, starts_on) WHERE is_active;
CREATE INDEX task_reminders_user_active_idx ON public.task_reminders USING btree (user_id, task_id) WHERE is_active;
CREATE INDEX task_subtasks_task_order_idx ON public.task_subtasks USING btree (task_id, "position");
CREATE UNIQUE INDEX tasks_recurrence_occurrence_unique ON public.tasks USING btree (recurrence_rule_id, occurrence_key) WHERE (recurrence_rule_id IS NOT NULL);
CREATE INDEX tasks_user_priority_due_idx ON public.tasks USING btree (user_id, priority, due_date) WHERE (deleted_at IS NULL);
CREATE INDEX tasks_user_status_due_idx ON public.tasks USING btree (user_id, status, due_date) WHERE (deleted_at IS NULL);
CREATE INDEX tasks_user_updated_idx ON public.tasks USING btree (user_id, updated_at DESC) WHERE (deleted_at IS NULL);
CREATE INDEX user_devices_user_last_seen_idx ON public.user_devices USING btree (user_id, last_seen_at DESC);

alter table public.budget_alert_events enable row level security;
alter table public.budget_alert_thresholds enable row level security;
alter table public.budgets enable row level security;
alter table public.calendar_events enable row level security;
alter table public.credit_card_installments enable row level security;
alter table public.credit_card_invoice_payments enable row level security;
alter table public.credit_card_invoices enable row level security;
alter table public.credit_cards enable row level security;
alter table public.dashboard_widget_preferences enable row level security;
alter table public.entitlements enable row level security;
alter table public.event_exceptions enable row level security;
alter table public.event_recurrence_rules enable row level security;
alter table public.event_reminders enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.financial_categories enable row level security;
alter table public.financial_entries enable row level security;
alter table public.financial_goal_transaction_links enable row level security;
alter table public.financial_recurring_occurrences enable row level security;
alter table public.financial_recurring_rules enable row level security;
alter table public.financial_transactions enable row level security;
alter table public.goal_financial_sources enable row level security;
alter table public.goal_habit_links enable row level security;
alter table public.goal_milestones enable row level security;
alter table public.goal_progress_entries enable row level security;
alter table public.goal_reminders enable row level security;
alter table public.goal_task_links enable row level security;
alter table public.goals enable row level security;
alter table public.habit_checkins enable row level security;
alter table public.habit_pauses enable row level security;
alter table public.habit_reminders enable row level security;
alter table public.habit_schedule_versions enable row level security;
alter table public.habits enable row level security;
alter table public.note_event_links enable row level security;
alter table public.note_folders enable row level security;
alter table public.note_goal_links enable row level security;
alter table public.note_reminders enable row level security;
alter table public.note_revisions enable row level security;
alter table public.note_tag_links enable row level security;
alter table public.note_tags enable row level security;
alter table public.note_task_links enable row level security;
alter table public.notes enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.notification_delivery_attempts enable row level security;
alter table public.notification_jobs enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notifications enable row level security;
alter table public.payment_attempts enable row level security;
alter table public.payment_events enable row level security;
alter table public.planner_categories enable row level security;
alter table public.product_entitlement_items enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.purchase_items enable row level security;
alter table public.purchases enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.subscriptions enable row level security;
alter table public.sync_change_log enable row level security;
alter table public.sync_cursors enable row level security;
alter table public.sync_mutation_receipts enable row level security;
alter table public.task_event_links enable row level security;
alter table public.task_recurrence_rules enable row level security;
alter table public.task_reminders enable row level security;
alter table public.task_subtasks enable row level security;
alter table public.tasks enable row level security;
alter table public.theme_catalog enable row level security;
alter table public.user_devices enable row level security;
alter table public.user_preferences enable row level security;
create policy budget_alert_events_select_own on public.budget_alert_events as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy budget_alert_thresholds_select_own on public.budget_alert_thresholds as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy budgets_select_own on public.budgets as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy calendar_events_user_all on public.calendar_events as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy credit_card_installments_select_own on public.credit_card_installments as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy credit_card_invoice_payments_select_own on public.credit_card_invoice_payments as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy credit_card_invoices_select_own on public.credit_card_invoices as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy credit_cards_select_own on public.credit_cards as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy dashboard_widget_preferences_delete_own on public.dashboard_widget_preferences as permissive for delete to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy dashboard_widget_preferences_insert_own on public.dashboard_widget_preferences as permissive for insert to authenticated with check ((( SELECT auth.uid() AS uid) = user_id));
create policy dashboard_widget_preferences_select_own on public.dashboard_widget_preferences as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy dashboard_widget_preferences_update_own on public.dashboard_widget_preferences as permissive for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy entitlements_read_own on public.entitlements as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy event_exceptions_user_all on public.event_exceptions as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy event_recurrence_rules_user_all on public.event_recurrence_rules as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy event_reminders_user_all on public.event_reminders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_accounts_select_own on public.financial_accounts as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_categories_select_own on public.financial_categories as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_entries_select_own on public.financial_entries as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_goal_transaction_links_select_own on public.financial_goal_transaction_links as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_recurring_occurrences_select_own on public.financial_recurring_occurrences as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_recurring_rules_select_own on public.financial_recurring_rules as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy financial_transactions_select_own on public.financial_transactions as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_financial_sources_select_own on public.goal_financial_sources as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_habit_links_user_all on public.goal_habit_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_milestones_user_all on public.goal_milestones as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_progress_entries_user_all on public.goal_progress_entries as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_reminders_user_all on public.goal_reminders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy goal_task_links_user_all on public.goal_task_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy goals_user_all on public.goals as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy habit_checkins_user_all on public.habit_checkins as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy habit_pauses_user_all on public.habit_pauses as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy habit_reminders_user_all on public.habit_reminders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy habit_schedule_versions_user_all on public.habit_schedule_versions as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy habits_user_all on public.habits as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_event_links_user_all on public.note_event_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_folders_user_all on public.note_folders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_goal_links_user_all on public.note_goal_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_reminders_user_all on public.note_reminders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_revisions_select_own on public.note_revisions as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy note_tag_links_user_all on public.note_tag_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_tags_user_all on public.note_tags as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy note_task_links_user_all on public.note_task_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy notes_user_all on public.notes as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy notification_preferences_user_all on public.notification_preferences as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy notifications_select_own on public.notifications as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy notifications_update_own on public.notifications as permissive for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy payment_attempts_read_own on public.payment_attempts as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy planner_categories_user_all on public.planner_categories as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy products_public_published_read on public.products as permissive for select to anon, authenticated using ((status = 'published'::text));
create policy profiles_select_own on public.profiles as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = id));
create policy profiles_update_own on public.profiles as permissive for update to authenticated using ((( SELECT auth.uid() AS uid) = id)) with check ((( SELECT auth.uid() AS uid) = id));
create policy purchase_items_read_own on public.purchase_items as permissive for select to authenticated using ((EXISTS ( SELECT 1
   FROM purchases p
  WHERE ((p.id = purchase_items.purchase_id) AND (p.user_id = ( SELECT auth.uid() AS uid))))));
create policy purchases_read_own on public.purchases as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy subscriptions_read_own on public.subscriptions as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy sync_change_log_select_own on public.sync_change_log as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy sync_cursors_select_own on public.sync_cursors as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy task_event_links_user_all on public.task_event_links as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy task_recurrence_rules_user_all on public.task_recurrence_rules as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy task_reminders_user_all on public.task_reminders as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy task_subtasks_user_all on public.task_subtasks as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy tasks_user_all on public.tasks as permissive for all to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy theme_catalog_public_published_read on public.theme_catalog as permissive for select to anon, authenticated using ((status = 'published'::text));
create policy user_devices_delete_own on public.user_devices as permissive for delete to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy user_devices_insert_own on public.user_devices as permissive for insert to authenticated with check ((( SELECT auth.uid() AS uid) = user_id));
create policy user_devices_select_own on public.user_devices as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy user_devices_update_own on public.user_devices as permissive for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy user_preferences_select_own on public.user_preferences as permissive for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy user_preferences_update_own on public.user_preferences as permissive for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));

CREATE OR REPLACE FUNCTION public.advance_sync_cursor(p_device_id uuid, p_scope text, p_last_change_id bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid;
  v_max_change_id bigint;
  v_cursor bigint;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Autenticação necessária.' using errcode = '28000';
  end if;
  if p_last_change_id is null or p_last_change_id < 0 then
    raise exception 'Cursor de sincronização inválido.' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.user_devices d
    where d.id = p_device_id and d.user_id = v_user_id and d.revoked_at is null
  ) then
    raise exception 'Dispositivo não encontrado ou revogado.' using errcode = '42501';
  end if;

  if p_scope is null or p_scope not in ('all', 'planner', 'habits_goals', 'notes', 'finance', 'preferences') then
    raise exception 'Escopo de sincronização inválido.' using errcode = '22023';
  end if;

  select coalesce(pg_catalog.max(c.change_id), 0) into v_max_change_id
  from public.sync_change_log c
  where c.user_id = v_user_id
    and (
      p_scope = 'all'
      or (p_scope = 'planner' and c.entity_type in (
        'planner_category', 'calendar_event', 'event_recurrence_rule', 'event_exception',
        'event_reminder', 'task', 'task_recurrence_rule', 'task_subtask', 'task_reminder', 'task_event_link'
      ))
      or (p_scope = 'habits_goals' and c.entity_type in (
        'habit', 'habit_schedule_version', 'habit_checkin', 'habit_pause', 'habit_reminder',
        'goal', 'goal_milestone', 'goal_task_link', 'goal_habit_link', 'goal_progress_entry', 'goal_reminder'
      ))
      or (p_scope = 'notes' and c.entity_type in (
        'note_folder', 'note', 'note_tag', 'note_tag_link', 'note_reminder', 'note_task_link', 'note_event_link', 'note_goal_link'
      ))
      or (p_scope = 'finance' and c.entity_type in (
        'financial_category', 'financial_account', 'financial_transaction', 'financial_entry',
        'credit_card', 'credit_card_invoice', 'credit_card_installment', 'credit_card_invoice_payment',
        'financial_recurring_rule', 'financial_recurring_occurrence', 'budget',
        'budget_alert_threshold', 'budget_alert_event', 'goal_financial_source', 'financial_goal_transaction_link'
      ))
      or (p_scope = 'preferences' and c.entity_type in (
        'profile', 'user_preferences', 'user_device', 'dashboard_widget_preference',
        'notification_preference'
      ))
    );
  if p_last_change_id > v_max_change_id then
    raise exception 'O cursor solicitado ultrapassa as mudanças disponíveis para este escopo.'
      using errcode = '22023';
  end if;

  insert into public.sync_cursors (user_id, device_id, scope, last_change_id)
  values (v_user_id, p_device_id, p_scope, p_last_change_id)
  on conflict (device_id, scope) do update
    set last_change_id = greatest(public.sync_cursors.last_change_id, excluded.last_change_id),
        updated_at = pg_catalog.now()
  returning last_change_id into v_cursor;

  return v_cursor;
end;
$function$;

CREATE OR REPLACE FUNCTION public.claim_notification_deliveries(p_worker_id uuid, p_batch_size integer DEFAULT 20, p_lease_seconds integer DEFAULT 120)
 RETURNS TABLE(delivery_id uuid, user_id uuid, notification_id uuid, channel text, push_subscription_id uuid, notification_title text, notification_body text, notification_data jsonb, notification_route text, attempt_count smallint, max_attempts smallint, lock_token uuid, lease_expires_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Apenas o worker de serviço pode reservar entregas.' using errcode = '42501';
  end if;
  if p_worker_id is null or p_batch_size is null or p_lease_seconds is null
     or p_batch_size not between 1 and 100 or p_lease_seconds not between 15 and 900 then
    raise exception 'Parâmetros de reserva de entregas inválidos.' using errcode = '22023';
  end if;

  update public.push_subscriptions ps
     set status = 'expired', updated_at = v_now
   where ps.status = 'active' and ps.expires_at is not null and ps.expires_at <= v_now;

  update public.notification_delivery_attempts a
     set outcome = 'transient_failure', finished_at = v_now,
         error_code = coalesce(a.error_code, 'worker_lease_expired')
    from public.notification_deliveries d
   where a.delivery_id = d.id and a.user_id = d.user_id
     and a.attempt_number = d.attempt_count
     and a.outcome = 'started'
     and d.status = 'processing' and d.lease_expires_at <= v_now;

  update public.notification_deliveries d
     set status = 'failed', locked_by = null, lock_token = null,
         lease_expires_at = null, last_claimed_at = null,
         last_error_code = coalesce(d.last_error_code, 'lease_expired_max_attempts'),
         updated_at = v_now
   where d.attempt_count >= d.max_attempts
     and (d.status = 'queued' or (d.status = 'processing' and d.lease_expires_at <= v_now));

  update public.notification_deliveries d
     set status = 'cancelled', locked_by = null, lock_token = null,
         lease_expires_at = null, last_claimed_at = null,
         last_error_code = case
           when n.expires_at is not null and n.expires_at <= v_now then 'notification_expired'
           else 'push_subscription_inactive'
         end,
         updated_at = v_now
    from public.notifications n
   where d.notification_id = n.id and d.user_id = n.user_id
     and (d.status = 'queued' or (d.status = 'processing' and d.lease_expires_at <= v_now))
     and ((n.expires_at is not null and n.expires_at <= v_now)
       or (d.channel = 'push' and not exists (
         select 1 from public.push_subscriptions p
         where p.id = d.push_subscription_id and p.user_id = d.user_id and p.status = 'active'
       )));

  return query
  with picked as (
    select d.id
    from public.notification_deliveries d
    join public.notifications n on n.id = d.notification_id and n.user_id = d.user_id
    left join public.push_subscriptions ps
      on ps.id = d.push_subscription_id and ps.user_id = d.user_id
    where d.attempt_count < d.max_attempts
      and (n.expires_at is null or n.expires_at > v_now)
      and (d.channel <> 'push' or (ps.status = 'active' and (ps.expires_at is null or ps.expires_at > v_now)))
      and (
        (d.status = 'queued' and d.available_at <= v_now)
        or (d.status = 'processing' and d.lease_expires_at <= v_now)
      )
    order by d.available_at, d.created_at, d.id
    for update of d skip locked
    limit p_batch_size
  ), claimed as (
    update public.notification_deliveries d
       set status = 'processing',
           attempt_count = d.attempt_count + 1,
           locked_by = p_worker_id,
           lock_token = gen_random_uuid(),
           lease_expires_at = v_now + pg_catalog.make_interval(secs => p_lease_seconds),
           last_claimed_at = v_now,
           updated_at = v_now
      from picked
     where d.id = picked.id
    returning d.id, d.user_id, d.notification_id, d.channel, d.push_subscription_id,
              d.attempt_count, d.max_attempts, d.lock_token, d.lease_expires_at
  ), attempt_logged as (
    insert into public.notification_delivery_attempts as inserted_attempt (
      user_id, delivery_id, push_subscription_id, attempt_number, outcome, started_at
    )
    select c.user_id, c.id, c.push_subscription_id, c.attempt_count, 'started', v_now
    from claimed c
    returning inserted_attempt.delivery_id, inserted_attempt.user_id
  )
  select claimed.id, claimed.user_id, claimed.notification_id, claimed.channel,
         claimed.push_subscription_id, n.title, n.body, n.data, n.route,
         claimed.attempt_count, claimed.max_attempts, claimed.lock_token,
         claimed.lease_expires_at
  from claimed
  join attempt_logged a on a.delivery_id = claimed.id and a.user_id = claimed.user_id
  join public.notifications n on n.id = claimed.notification_id and n.user_id = claimed.user_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.claim_notification_jobs(p_worker_id uuid, p_batch_size integer DEFAULT 20, p_lease_seconds integer DEFAULT 120)
 RETURNS TABLE(job_id uuid, user_id uuid, job_type text, payload jsonb, attempt_count smallint, max_attempts smallint, lock_token uuid, lease_expires_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Apenas o worker de serviço pode reservar jobs.' using errcode = '42501';
  end if;
  if p_worker_id is null or p_batch_size is null or p_lease_seconds is null
     or p_batch_size not between 1 and 100 or p_lease_seconds not between 15 and 900 then
    raise exception 'Parâmetros de reserva de jobs inválidos.' using errcode = '22023';
  end if;

  update public.notification_jobs j
     set status = 'failed', locked_by = null, lock_token = null,
         lease_expires_at = null, last_error_code = coalesce(j.last_error_code, 'lease_expired_max_attempts'),
         updated_at = v_now
   where j.attempt_count >= j.max_attempts
     and (j.status = 'queued' or (j.status = 'processing' and j.lease_expires_at <= v_now));

  return query
  with picked as (
    select j.id
    from public.notification_jobs j
    where j.attempt_count < j.max_attempts
      and (
        (j.status = 'queued' and j.available_at <= v_now)
        or (j.status = 'processing' and j.lease_expires_at <= v_now)
      )
    order by j.available_at, j.created_at, j.id
    for update skip locked
    limit p_batch_size
  ), claimed as (
    update public.notification_jobs j
       set status = 'processing',
           attempt_count = j.attempt_count + 1,
           locked_by = p_worker_id,
           lock_token = gen_random_uuid(),
           lease_expires_at = v_now + pg_catalog.make_interval(secs => p_lease_seconds),
           updated_at = v_now
      from picked
     where j.id = picked.id
    returning j.id, j.user_id, j.job_type, j.payload, j.attempt_count,
              j.max_attempts, j.lock_token, j.lease_expires_at
  )
  select claimed.id, claimed.user_id, claimed.job_type, claimed.payload,
         claimed.attempt_count, claimed.max_attempts, claimed.lock_token,
         claimed.lease_expires_at
  from claimed;
end;
$function$;

CREATE OR REPLACE FUNCTION public.finish_notification_delivery(p_delivery_id uuid, p_lock_token uuid, p_outcome text, p_error_code text DEFAULT NULL::text, p_provider_message_id text DEFAULT NULL::text, p_provider_status_code smallint DEFAULT NULL::smallint, p_elapsed_ms integer DEFAULT NULL::integer, p_retry_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid;
  v_subscription_id uuid;
  v_attempt_number smallint;
  v_max_attempts smallint;
  v_status text;
  v_lease_expires_at timestamptz;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_new_status text;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Apenas o worker de serviço pode finalizar entregas.' using errcode = '42501';
  end if;
  if p_delivery_id is null or p_lock_token is null or p_outcome is null
     or p_outcome not in ('sent', 'transient_failure', 'permanent_failure', 'skipped') then
    raise exception 'Parâmetros para finalização da entrega inválidos.' using errcode = '22023';
  end if;
  if p_error_code is not null and pg_catalog.char_length(p_error_code) > 100 then
    raise exception 'Código de erro muito longo.' using errcode = '22023';
  end if;
  if p_provider_message_id is not null and pg_catalog.char_length(p_provider_message_id) > 200 then
    raise exception 'Identificador do provedor muito longo.' using errcode = '22023';
  end if;
  if p_provider_status_code is not null and p_provider_status_code not between 100 and 599 then
    raise exception 'Código HTTP do provedor inválido.' using errcode = '22023';
  end if;
  if p_elapsed_ms is not null and p_elapsed_ms < 0 then
    raise exception 'Duração da tentativa não pode ser negativa.' using errcode = '22023';
  end if;
  if p_retry_at is not null and (p_retry_at <= v_now or p_retry_at > v_now + interval '30 days') then
    raise exception 'Data de retentativa deve estar entre agora e 30 dias.' using errcode = '22023';
  end if;

  select d.user_id, d.push_subscription_id, d.attempt_count, d.max_attempts, d.status, d.lease_expires_at
    into v_user_id, v_subscription_id, v_attempt_number, v_max_attempts, v_status, v_lease_expires_at
  from public.notification_deliveries d
  where d.id = p_delivery_id and d.lock_token = p_lock_token
  for update;

  if not found or v_status <> 'processing' or v_lease_expires_at <= v_now then
    raise exception 'Lease da entrega expirou ou não pertence a este worker.' using errcode = '40001';
  end if;

  if p_outcome = 'sent' then
    v_new_status := 'sent';
  elsif p_outcome in ('permanent_failure', 'skipped') or v_attempt_number >= v_max_attempts then
    v_new_status := case when p_outcome = 'skipped' then 'cancelled' else 'failed' end;
  else
    v_new_status := 'queued';
  end if;

  update public.notification_delivery_attempts a
     set outcome = p_outcome,
         finished_at = v_now,
         provider_status_code = p_provider_status_code,
         error_code = p_error_code,
         elapsed_ms = p_elapsed_ms
   where a.delivery_id = p_delivery_id
     and a.user_id = v_user_id
     and a.push_subscription_id is not distinct from v_subscription_id
     and a.attempt_number = v_attempt_number
     and a.outcome = 'started';

  if not found then
    raise exception 'Registro de tentativa iniciada não encontrado para esta lease.'
      using errcode = '40001';
  end if;

  update public.notification_deliveries d
     set status = v_new_status,
         available_at = case when v_new_status = 'queued'
           then coalesce(p_retry_at, v_now + interval '5 minutes') else d.available_at end,
         locked_by = null, lock_token = null, lease_expires_at = null, last_claimed_at = null,
         provider_message_id = case when p_outcome = 'sent' then p_provider_message_id else d.provider_message_id end,
         last_error_code = case when p_outcome = 'sent' then null else p_error_code end,
         sent_at = case when p_outcome = 'sent' then v_now else null end,
         updated_at = v_now
   where d.id = p_delivery_id;

  if v_subscription_id is not null then
    update public.push_subscriptions ps
       set last_success_at = case when p_outcome = 'sent' then v_now else ps.last_success_at end,
           last_failure_at = case when p_outcome in ('transient_failure', 'permanent_failure') then v_now else ps.last_failure_at end,
           status = case when p_outcome = 'permanent_failure' and p_provider_status_code in (404, 410)
                         then 'expired' else ps.status end,
           updated_at = v_now
     where ps.id = v_subscription_id and ps.user_id = v_user_id;
  end if;

  return v_new_status;
end;
$function$;

CREATE OR REPLACE FUNCTION public.finish_notification_job(p_job_id uuid, p_lock_token uuid, p_succeeded boolean, p_error_code text DEFAULT NULL::text, p_retry_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_status text;
  v_attempt_count smallint;
  v_max_attempts smallint;
  v_lease_expires_at timestamptz;
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Apenas o worker de serviço pode concluir jobs.' using errcode = '42501';
  end if;
  if p_job_id is null or p_lock_token is null or p_succeeded is null then
    raise exception 'Parâmetros para conclusão do job inválidos.' using errcode = '22023';
  end if;
  if p_error_code is not null and pg_catalog.char_length(p_error_code) > 100 then
    raise exception 'Código de erro muito longo.' using errcode = '22023';
  end if;

  select j.status, j.attempt_count, j.max_attempts, j.lease_expires_at
    into v_status, v_attempt_count, v_max_attempts, v_lease_expires_at
  from public.notification_jobs j
  where j.id = p_job_id and j.lock_token = p_lock_token
  for update;

  if not found or v_status <> 'processing' or v_lease_expires_at <= v_now then
    raise exception 'Lease do job expirou ou não pertence a este worker.' using errcode = '40001';
  end if;

  if p_succeeded then
    update public.notification_jobs
       set status = 'completed', completed_at = v_now,
           locked_by = null, lock_token = null, lease_expires_at = null,
           last_error_code = null, updated_at = v_now
     where id = p_job_id;
    return 'completed';
  end if;

  if p_retry_at is not null and (p_retry_at <= v_now or p_retry_at > v_now + interval '30 days') then
    raise exception 'Data de retentativa deve estar entre agora e 30 dias.' using errcode = '22023';
  end if;

  if v_attempt_count >= v_max_attempts then
    update public.notification_jobs
       set status = 'failed', completed_at = null,
           locked_by = null, lock_token = null, lease_expires_at = null,
           last_error_code = p_error_code, updated_at = v_now
     where id = p_job_id;
    return 'failed';
  end if;

  update public.notification_jobs
     set status = 'queued', available_at = coalesce(p_retry_at, v_now + interval '5 minutes'),
         locked_by = null, lock_token = null, lease_expires_at = null,
         last_error_code = p_error_code, updated_at = v_now
   where id = p_job_id;
  return 'queued';
end;
$function$;

CREATE OR REPLACE FUNCTION public.purge_note_with_version(p_note_id uuid, p_expected_version bigint)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid;
  v_deleted_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Autenticação necessária.' using errcode = '28000';
  end if;

  delete from public.notes n
   where n.id = p_note_id
     and n.user_id = v_user_id
     and n.version = p_expected_version
     and n.deleted_at is not null
  returning n.id into v_deleted_id;

  if not found then
    raise exception 'A nota não está na lixeira, mudou ou não está disponível.'
      using errcode = '40001';
  end if;

  return v_deleted_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.record_sync_change(p_user_id uuid, p_entity_type text, p_entity_id uuid, p_change_type text, p_entity_version bigint DEFAULT NULL::bigint, p_source_device_id uuid DEFAULT NULL::uuid, p_client_operation_id uuid DEFAULT NULL::uuid, p_metadata jsonb DEFAULT '{}'::jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_change_id bigint;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Apenas o serviço confiável pode registrar mudanças de sincronização.' using errcode = '42501';
  end if;
  if p_user_id is null or p_entity_id is null or p_entity_type is null or p_change_type is null
     or p_metadata is null or pg_catalog.jsonb_typeof(p_metadata) <> 'object' then
    raise exception 'Dados da mudança de sincronização inválidos.' using errcode = '22023';
  end if;
  if (p_source_device_id is null) <> (p_client_operation_id is null) then
    raise exception 'Dispositivo de origem e client_operation_id devem ser informados juntos.' using errcode = '22023';
  end if;
  if p_source_device_id is not null and not exists (
    select 1 from public.user_devices d where d.id = p_source_device_id and d.user_id = p_user_id and d.revoked_at is null
  ) then
    raise exception 'Dispositivo de origem não está ativo para este usuário.' using errcode = '23514';
  end if;

  insert into public.sync_change_log (
    user_id, entity_type, entity_id, change_type, entity_version,
    source_device_id, client_operation_id, metadata
  ) values (
    p_user_id, p_entity_type, p_entity_id, p_change_type, p_entity_version,
    p_source_device_id, p_client_operation_id, p_metadata
  )
  on conflict (user_id, source_device_id, client_operation_id, entity_type, entity_id)
    where source_device_id is not null and client_operation_id is not null
  do nothing
  returning change_id into v_change_id;

  if v_change_id is null and p_source_device_id is not null then
    select c.change_id into v_change_id
    from public.sync_change_log c
    where c.user_id = p_user_id
      and c.source_device_id = p_source_device_id
      and c.client_operation_id = p_client_operation_id
      and c.entity_type = p_entity_type
      and c.entity_id = p_entity_id;
  end if;
  return v_change_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.set_note_deleted_with_version(p_note_id uuid, p_expected_version bigint, p_deleted boolean, p_trash_expires_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS TABLE(note_id uuid, new_version bigint, saved_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid;
  v_note_id uuid;
  v_new_version bigint;
  v_saved_at timestamptz;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Autenticação necessária.' using errcode = '28000';
  end if;
  if p_deleted is null then
    raise exception 'Informe se a nota deve ser enviada à lixeira ou restaurada.' using errcode = '22023';
  end if;
  if p_deleted and (p_trash_expires_at is null or p_trash_expires_at <= pg_catalog.now()) then
    raise exception 'Informe um prazo futuro de recuperação para a lixeira.' using errcode = '22023';
  end if;
  if not p_deleted and p_trash_expires_at is not null then
    raise exception 'A restauração não aceita novo prazo de lixeira.' using errcode = '22023';
  end if;

  update public.notes n
     set deleted_at = case when p_deleted then pg_catalog.now() else null end,
         trash_expires_at = case when p_deleted then p_trash_expires_at else null end
   where n.id = p_note_id
     and n.user_id = v_user_id
     and n.version = p_expected_version
     and (
       (p_deleted and n.deleted_at is null)
       or
       (not p_deleted and n.deleted_at is not null and n.trash_expires_at > pg_catalog.now())
     )
  returning n.id, n.version, n.updated_at
       into v_note_id, v_new_version, v_saved_at;

  if not found then
    raise exception 'A nota mudou, expirou ou não está disponível. Atualize os dados antes de continuar.'
      using errcode = '40001';
  end if;

  return query select v_note_id, v_new_version, v_saved_at;
end;
$function$;

CREATE OR REPLACE FUNCTION public.update_note_with_version(p_note_id uuid, p_expected_version bigint, p_title text, p_content_doc jsonb, p_content_text text, p_folder_id uuid, p_is_favorite boolean)
 RETURNS TABLE(note_id uuid, new_version bigint, saved_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid;
  v_note_id uuid;
  v_new_version bigint;
  v_saved_at timestamptz;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Autenticação necessária.' using errcode = '28000';
  end if;

  update public.notes n
     set title = p_title,
         content_doc = p_content_doc,
         content_text = p_content_text,
         folder_id = p_folder_id,
         is_favorite = p_is_favorite
   where n.id = p_note_id
     and n.user_id = v_user_id
     and n.version = p_expected_version
     and n.deleted_at is null
  returning n.id, n.version, n.updated_at
       into v_note_id, v_new_version, v_saved_at;

  if not found then
    raise exception 'A nota mudou ou não está disponível. Atualize os dados antes de salvar.'
      using errcode = '40001';
  end if;

  return query select v_note_id, v_new_version, v_saved_at;
end;
$function$;

-- Stubs NEUTROS: o corpo real destas funções não consta do snapshot.
-- Eles NÃO validam nada; o banco real aplica regras que a réplica não reproduz.
create or replace function private.assert_financial_transaction_balanced() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.cancel_note_reminders_on_soft_delete() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.capture_note_revision() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.detach_sync_changes_from_device() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_confirmed_financial_transaction() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_credit_card_currency() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_credit_card_installment() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_credit_card_invoice() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_financial_account_archive() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.guard_financial_account_opening_balance() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_confirmed_financial_transaction_delete() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_credit_card_invoice_payment_mutation() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_financial_entry_mutation() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_goal_type_change() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_product_entitlement_map_change_after_sale() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.prevent_sold_product_type_change() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.seed_default_financial_categories() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.seed_default_notification_preferences() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.seed_default_planner_categories() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.sync_financial_recurring_occurrence_status() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_budget() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_credit_card_installment() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_credit_card_invoice_payment() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_credit_card_payment_account() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_entitlement_source() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_category_update() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_entry() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_goal_links() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_recurring_occurrence() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_recurring_rule() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_financial_transaction() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_goal_financial_source() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_goal_habit_link_type() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_goal_milestone_type() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_goal_progress_entry() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_goal_task_link_type() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_habit_checkin_schedule() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_note_folder_hierarchy() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_product_entitlement_item() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB
create or replace function private.validate_push_subscription_device() returns trigger language plpgsql set search_path = '' as $$ begin if tg_op = 'DELETE' then return old; end if; return new; end $$; -- STUB

set local search_path = public, extensions;
CREATE TRIGGER budgets_set_updated_at BEFORE UPDATE ON budgets FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER budgets_validate BEFORE INSERT OR UPDATE OF category_id, user_id ON budgets FOR EACH ROW EXECUTE FUNCTION private.validate_budget();
CREATE TRIGGER calendar_events_category_scope_check BEFORE INSERT OR UPDATE OF category_id, user_id ON calendar_events FOR EACH ROW EXECUTE FUNCTION private.assert_planner_category_scope('calendar');
CREATE TRIGGER calendar_events_set_updated_at BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE CONSTRAINT TRIGGER credit_card_installments_balance_check AFTER INSERT OR DELETE OR UPDATE ON credit_card_installments DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION private.assert_financial_transaction_balanced();
CREATE TRIGGER credit_card_installments_guard BEFORE DELETE OR UPDATE ON credit_card_installments FOR EACH ROW EXECUTE FUNCTION private.guard_credit_card_installment();
CREATE TRIGGER credit_card_installments_set_updated_at BEFORE UPDATE ON credit_card_installments FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER credit_card_installments_validate BEFORE INSERT OR UPDATE ON credit_card_installments FOR EACH ROW EXECUTE FUNCTION private.validate_credit_card_installment();
CREATE CONSTRAINT TRIGGER credit_card_invoice_payments_balance_check AFTER INSERT OR DELETE OR UPDATE ON credit_card_invoice_payments DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION private.assert_financial_transaction_balanced();
CREATE TRIGGER credit_card_invoice_payments_immutable BEFORE DELETE OR UPDATE ON credit_card_invoice_payments FOR EACH ROW EXECUTE FUNCTION private.prevent_credit_card_invoice_payment_mutation();
CREATE TRIGGER credit_card_invoice_payments_validate BEFORE INSERT OR UPDATE ON credit_card_invoice_payments FOR EACH ROW EXECUTE FUNCTION private.validate_credit_card_invoice_payment();
CREATE TRIGGER credit_card_invoices_guard BEFORE UPDATE ON credit_card_invoices FOR EACH ROW EXECUTE FUNCTION private.guard_credit_card_invoice();
CREATE TRIGGER credit_card_invoices_set_updated_at BEFORE UPDATE ON credit_card_invoices FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER credit_cards_currency_guard BEFORE UPDATE OF currency ON credit_cards FOR EACH ROW EXECUTE FUNCTION private.guard_credit_card_currency();
CREATE TRIGGER credit_cards_payment_account_currency_check BEFORE INSERT OR UPDATE OF payment_account_id, currency ON credit_cards FOR EACH ROW EXECUTE FUNCTION private.validate_credit_card_payment_account();
CREATE TRIGGER credit_cards_set_updated_at BEFORE UPDATE ON credit_cards FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER dashboard_widget_preferences_set_updated_at BEFORE UPDATE ON dashboard_widget_preferences FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER entitlements_validate_source BEFORE INSERT OR UPDATE OF user_id, resource_type, theme_id, purchase_item_id, subscription_id ON entitlements FOR EACH ROW EXECUTE FUNCTION private.validate_entitlement_source();
CREATE TRIGGER event_exceptions_set_updated_at BEFORE UPDATE ON event_exceptions FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER event_recurrence_rules_set_updated_at BEFORE UPDATE ON event_recurrence_rules FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER event_reminders_set_updated_at BEFORE UPDATE ON event_reminders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_accounts_archive_guard BEFORE UPDATE OF archived_at ON financial_accounts FOR EACH ROW EXECUTE FUNCTION private.guard_financial_account_archive();
CREATE TRIGGER financial_accounts_opening_balance_guard BEFORE UPDATE OF opening_balance, opening_balance_date, currency ON financial_accounts FOR EACH ROW EXECUTE FUNCTION private.guard_financial_account_opening_balance();
CREATE TRIGGER financial_accounts_set_updated_at BEFORE UPDATE ON financial_accounts FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_categories_set_updated_at BEFORE UPDATE ON financial_categories FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_categories_type_guard BEFORE UPDATE OF category_type, archived_at ON financial_categories FOR EACH ROW EXECUTE FUNCTION private.validate_financial_category_update();
CREATE CONSTRAINT TRIGGER financial_entries_balance_check AFTER INSERT OR DELETE OR UPDATE ON financial_entries DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION private.assert_financial_transaction_balanced();
CREATE TRIGGER financial_entries_immutable BEFORE DELETE OR UPDATE ON financial_entries FOR EACH ROW EXECUTE FUNCTION private.prevent_financial_entry_mutation();
CREATE TRIGGER financial_entries_validate BEFORE INSERT OR UPDATE ON financial_entries FOR EACH ROW EXECUTE FUNCTION private.validate_financial_entry();
CREATE TRIGGER financial_goal_transaction_links_validate BEFORE INSERT OR UPDATE ON financial_goal_transaction_links FOR EACH ROW EXECUTE FUNCTION private.validate_financial_goal_links();
CREATE TRIGGER financial_recurring_occurrences_set_updated_at BEFORE UPDATE ON financial_recurring_occurrences FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_recurring_occurrences_validate BEFORE INSERT OR UPDATE OF transaction_id, recurring_rule_id, user_id, status, scheduled_on, transaction_type, description, amount, currency, account_id, category_id, occurrence_key ON financial_recurring_occurrences FOR EACH ROW EXECUTE FUNCTION private.validate_financial_recurring_occurrence();
CREATE TRIGGER financial_recurring_rules_set_updated_at BEFORE UPDATE ON financial_recurring_rules FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_recurring_rules_validate BEFORE INSERT OR UPDATE OF transaction_type, account_id, category_id, currency, user_id ON financial_recurring_rules FOR EACH ROW EXECUTE FUNCTION private.validate_financial_recurring_rule();
CREATE CONSTRAINT TRIGGER financial_transactions_balance_check AFTER INSERT OR DELETE OR UPDATE ON financial_transactions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION private.assert_financial_transaction_balanced();
CREATE TRIGGER financial_transactions_prevent_confirmed_delete BEFORE DELETE ON financial_transactions FOR EACH ROW EXECUTE FUNCTION private.prevent_confirmed_financial_transaction_delete();
CREATE TRIGGER financial_transactions_set_updated_at BEFORE UPDATE ON financial_transactions FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER financial_transactions_state_guard BEFORE UPDATE ON financial_transactions FOR EACH ROW EXECUTE FUNCTION private.guard_confirmed_financial_transaction();
CREATE TRIGGER financial_transactions_sync_recurring_occurrence AFTER UPDATE OF status ON financial_transactions FOR EACH ROW EXECUTE FUNCTION private.sync_financial_recurring_occurrence_status();
CREATE TRIGGER financial_transactions_validate BEFORE INSERT OR UPDATE OF transaction_type, category_id, account_id, credit_card_id, related_transaction_id, amount, currency, status, installment_count ON financial_transactions FOR EACH ROW EXECUTE FUNCTION private.validate_financial_transaction();
CREATE TRIGGER goal_financial_sources_validate BEFORE INSERT OR UPDATE ON goal_financial_sources FOR EACH ROW EXECUTE FUNCTION private.validate_goal_financial_source();
CREATE TRIGGER goal_habit_links_validate_type BEFORE INSERT OR UPDATE OF goal_id, user_id ON goal_habit_links FOR EACH ROW EXECUTE FUNCTION private.validate_goal_habit_link_type();
CREATE TRIGGER goal_milestones_set_updated_at BEFORE UPDATE ON goal_milestones FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER goal_milestones_validate_type BEFORE INSERT OR UPDATE OF goal_id, user_id ON goal_milestones FOR EACH ROW EXECUTE FUNCTION private.validate_goal_milestone_type();
CREATE TRIGGER goal_progress_entries_validate BEFORE INSERT OR UPDATE OF goal_id, user_id, source_type, source_task_id, source_habit_checkin_id, direction, amount ON goal_progress_entries FOR EACH ROW EXECUTE FUNCTION private.validate_goal_progress_entry();
CREATE TRIGGER goal_reminders_set_updated_at BEFORE UPDATE ON goal_reminders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER goal_task_links_validate_type BEFORE INSERT OR UPDATE OF goal_id, user_id, contribution_type, milestone_id, numeric_contribution ON goal_task_links FOR EACH ROW EXECUTE FUNCTION private.validate_goal_task_link_type();
CREATE TRIGGER goals_category_scope_check BEFORE INSERT OR UPDATE OF category_id, user_id ON goals FOR EACH ROW EXECUTE FUNCTION private.assert_planner_category_scope('goal');
CREATE TRIGGER goals_set_updated_at BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER goals_type_immutable BEFORE UPDATE OF goal_type ON goals FOR EACH ROW EXECUTE FUNCTION private.prevent_goal_type_change();
CREATE TRIGGER habit_checkins_validate_schedule BEFORE INSERT OR UPDATE OF schedule_version_id, habit_id, user_id, performed_on ON habit_checkins FOR EACH ROW EXECUTE FUNCTION private.validate_habit_checkin_schedule();
CREATE TRIGGER habit_reminders_set_updated_at BEFORE UPDATE ON habit_reminders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER habits_category_scope_check BEFORE INSERT OR UPDATE OF category_id, user_id ON habits FOR EACH ROW EXECUTE FUNCTION private.assert_planner_category_scope('habit');
CREATE TRIGGER habits_set_updated_at BEFORE UPDATE ON habits FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER note_folders_set_updated_at BEFORE UPDATE ON note_folders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER note_folders_validate_hierarchy BEFORE INSERT OR UPDATE OF parent_id, user_id ON note_folders FOR EACH ROW EXECUTE FUNCTION private.validate_note_folder_hierarchy();
CREATE TRIGGER note_reminders_set_updated_at BEFORE UPDATE ON note_reminders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER note_tags_set_updated_at BEFORE UPDATE ON note_tags FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER notes_bump_version BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION private.bump_note_version();
CREATE TRIGGER notes_cancel_reminders_on_soft_delete AFTER UPDATE OF deleted_at ON notes FOR EACH ROW EXECUTE FUNCTION private.cancel_note_reminders_on_soft_delete();
CREATE TRIGGER notes_capture_revision AFTER UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION private.capture_note_revision();
CREATE TRIGGER notes_initialize_system_fields BEFORE INSERT ON notes FOR EACH ROW EXECUTE FUNCTION private.initialize_note_row();
CREATE TRIGGER notification_deliveries_set_updated_at BEFORE UPDATE ON notification_deliveries FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER notification_jobs_set_updated_at BEFORE UPDATE ON notification_jobs FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER notification_preferences_set_updated_at BEFORE UPDATE ON notification_preferences FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER payment_attempts_set_updated_at BEFORE UPDATE ON payment_attempts FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER planner_categories_set_updated_at BEFORE UPDATE ON planner_categories FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER product_entitlement_items_immutable_after_sale BEFORE INSERT OR DELETE OR UPDATE ON product_entitlement_items FOR EACH ROW EXECUTE FUNCTION private.prevent_product_entitlement_map_change_after_sale();
CREATE TRIGGER product_entitlement_items_validate BEFORE INSERT OR UPDATE OF product_id, resource_type, theme_id ON product_entitlement_items FOR EACH ROW EXECUTE FUNCTION private.validate_product_entitlement_item();
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER products_type_immutable_after_sale BEFORE UPDATE OF product_type, billing_interval ON products FOR EACH ROW EXECUTE FUNCTION private.prevent_sold_product_type_change();
CREATE TRIGGER profiles_seed_financial_categories AFTER INSERT ON profiles FOR EACH ROW EXECUTE FUNCTION private.seed_default_financial_categories();
CREATE TRIGGER profiles_seed_notification_preferences AFTER INSERT ON profiles FOR EACH ROW EXECUTE FUNCTION private.seed_default_notification_preferences();
CREATE TRIGGER profiles_seed_planner_categories AFTER INSERT ON profiles FOR EACH ROW EXECUTE FUNCTION private.seed_default_planner_categories();
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER purchases_set_updated_at BEFORE UPDATE ON purchases FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER push_subscriptions_set_updated_at BEFORE UPDATE ON push_subscriptions FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER push_subscriptions_validate_device BEFORE INSERT OR UPDATE OF device_id, user_id ON push_subscriptions FOR EACH ROW EXECUTE FUNCTION private.validate_push_subscription_device();
CREATE TRIGGER subscriptions_set_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER task_recurrence_rules_category_scope_check BEFORE INSERT OR UPDATE OF category_id, user_id ON task_recurrence_rules FOR EACH ROW EXECUTE FUNCTION private.assert_planner_category_scope('task');
CREATE TRIGGER task_recurrence_rules_set_updated_at BEFORE UPDATE ON task_recurrence_rules FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER task_reminders_set_updated_at BEFORE UPDATE ON task_reminders FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER task_subtasks_set_updated_at BEFORE UPDATE ON task_subtasks FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER tasks_category_scope_check BEFORE INSERT OR UPDATE OF category_id, user_id ON tasks FOR EACH ROW EXECUTE FUNCTION private.assert_planner_category_scope('task');
CREATE TRIGGER tasks_set_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER theme_catalog_set_updated_at BEFORE UPDATE ON theme_catalog FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER user_devices_detach_sync_changes BEFORE DELETE ON user_devices FOR EACH ROW EXECUTE FUNCTION private.detach_sync_changes_from_device();
CREATE TRIGGER user_devices_set_updated_at BEFORE UPDATE ON user_devices FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER user_preferences_set_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
reset search_path;

\ir grants-reconstructed.sql
commit;

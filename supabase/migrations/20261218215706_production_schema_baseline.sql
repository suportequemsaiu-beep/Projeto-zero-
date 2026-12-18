-- Production schema baseline: copied from the validated development schema.
-- Structure only. No user, planner, purchase, payment, or personal data is copied.
-- Includes app tables, constraints, indexes, functions, triggers, policies, and grants.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA private TO service_role;
CREATE TABLE "public"."budget_alert_events" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "budget_id" uuid NOT NULL,

  "threshold_id" uuid NOT NULL,

  "period_start" date NOT NULL,

  "period_end" date NOT NULL,

  "triggered_at" timestamp with time zone DEFAULT now() NOT NULL,

  "notification_id" uuid

);

CREATE TABLE "public"."budget_alert_thresholds" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "budget_id" uuid NOT NULL,

  "percentage" numeric(5,2) NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."budgets" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "name" text NOT NULL,

  "category_id" uuid,

  "amount_limit" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "period_type" text NOT NULL,

  "starts_on" date NOT NULL,

  "ends_on" date,

  "week_starts_on" smallint DEFAULT 1 NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."calendar_events" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "description" text,

  "is_all_day" boolean DEFAULT false NOT NULL,

  "starts_at" timestamp with time zone,

  "ends_at" timestamp with time zone,

  "start_date" date,

  "end_date_exclusive" date,

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "category_id" uuid,

  "location" text,

  "color" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "deleted_at" timestamp with time zone

);

CREATE TABLE "public"."checkout_email_rate_limits" (

  "email_hash" text NOT NULL,

  "window_started_at" timestamp with time zone DEFAULT now() NOT NULL,

  "attempt_count" integer DEFAULT 0 NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."credit_card_installments" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "card_id" uuid NOT NULL,

  "purchase_transaction_id" uuid NOT NULL,

  "invoice_id" uuid,

  "installment_number" smallint NOT NULL,

  "installment_count" smallint NOT NULL,

  "amount" numeric(19,2) NOT NULL,

  "due_on" date NOT NULL,

  "status" text DEFAULT 'scheduled'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."credit_card_invoice_payments" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "card_id" uuid NOT NULL,

  "invoice_id" uuid NOT NULL,

  "transaction_id" uuid NOT NULL,

  "amount" numeric(19,2) NOT NULL,

  "paid_on" date NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."credit_card_invoices" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "card_id" uuid NOT NULL,

  "cycle_start" date NOT NULL,

  "cycle_end" date NOT NULL,

  "closing_date" date NOT NULL,

  "due_on" date NOT NULL,

  "status" text DEFAULT 'open'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."credit_cards" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "name" text NOT NULL,

  "issuer" text,

  "last_four_digits" character(4),

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "credit_limit" numeric(19,2),

  "closing_day" smallint NOT NULL,

  "due_day" smallint NOT NULL,

  "payment_account_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "archived_at" timestamp with time zone

);

CREATE TABLE "public"."dashboard_widget_preferences" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "widget_key" text NOT NULL,

  "is_visible" boolean DEFAULT true NOT NULL,

  "position" integer DEFAULT 0 NOT NULL,

  "layout_settings" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."entitlements" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid,

  "resource_type" text NOT NULL,

  "theme_id" uuid,

  "purchase_item_id" uuid,

  "subscription_id" uuid,

  "status" text DEFAULT 'active'::text NOT NULL,

  "starts_at" timestamp with time zone DEFAULT now() NOT NULL,

  "ends_at" timestamp with time zone,

  "revoked_at" timestamp with time zone,

  "revocation_reason" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."event_exceptions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "event_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "occurrence_key" text NOT NULL,

  "exception_type" text NOT NULL,

  "override_data" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."event_recurrence_rules" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "event_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "frequency" text NOT NULL,

  "interval_value" integer DEFAULT 1 NOT NULL,

  "weekdays" smallint[],

  "starts_on" date NOT NULL,

  "ends_on" date,

  "max_occurrences" integer,

  "rule_config" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."event_reminders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "event_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "occurrence_key" text,

  "offset_minutes" integer,

  "custom_send_at" timestamp with time zone,

  "channel" text DEFAULT 'push'::text NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."financial_accounts" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "name" text NOT NULL,

  "account_type" text NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "opening_balance" numeric(19,2) DEFAULT 0 NOT NULL,

  "opening_balance_date" date DEFAULT CURRENT_DATE NOT NULL,

  "institution_name" text,

  "color" text,

  "notes" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "archived_at" timestamp with time zone

);

CREATE TABLE "public"."financial_categories" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "name" text NOT NULL,

  "category_type" text NOT NULL,

  "icon" text,

  "color" text,

  "is_system" boolean DEFAULT false NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "archived_at" timestamp with time zone

);

CREATE TABLE "public"."financial_entries" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "transaction_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "account_id" uuid NOT NULL,

  "signed_amount" numeric(19,2) NOT NULL,

  "effective_date" date NOT NULL,

  "entry_role" text DEFAULT 'primary'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."financial_goal_transaction_links" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "goal_id" uuid NOT NULL,

  "transaction_id" uuid NOT NULL,

  "account_id" uuid NOT NULL,

  "contribution_amount" numeric(19,2) NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."financial_recurring_occurrences" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "recurring_rule_id" uuid NOT NULL,

  "occurrence_key" text NOT NULL,

  "scheduled_on" date NOT NULL,

  "transaction_type" text NOT NULL,

  "description" text NOT NULL,

  "amount" numeric(19,2) NOT NULL,

  "currency" character(3) NOT NULL,

  "account_id" uuid NOT NULL,

  "category_id" uuid NOT NULL,

  "transaction_id" uuid,

  "status" text DEFAULT 'scheduled'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."financial_recurring_rules" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "transaction_type" text NOT NULL,

  "description" text NOT NULL,

  "amount" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "account_id" uuid NOT NULL,

  "category_id" uuid NOT NULL,

  "frequency" text NOT NULL,

  "interval_value" integer DEFAULT 1 NOT NULL,

  "weekdays" smallint[],

  "starts_on" date NOT NULL,

  "ends_on" date,

  "next_occurrence_on" date,

  "rule_config" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."financial_transactions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "transaction_type" text NOT NULL,

  "description" text NOT NULL,

  "amount" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "category_id" uuid,

  "account_id" uuid,

  "credit_card_id" uuid,

  "related_transaction_id" uuid,

  "installment_count" smallint DEFAULT 1 NOT NULL,

  "transaction_date" date NOT NULL,

  "status" text DEFAULT 'pending'::text NOT NULL,

  "notes" text,

  "client_operation_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "deleted_at" timestamp with time zone

);

CREATE TABLE "public"."goal_financial_sources" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "goal_id" uuid NOT NULL,

  "account_id" uuid NOT NULL,

  "contribution_method" text DEFAULT 'account_balance'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goal_habit_links" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "goal_id" uuid NOT NULL,

  "habit_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "contribution_value" numeric(19,4) NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goal_milestones" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "goal_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "description" text,

  "position" integer DEFAULT 0 NOT NULL,

  "status" text DEFAULT 'pending'::text NOT NULL,

  "due_date" date,

  "completed_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goal_progress_entries" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "goal_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "source_type" text DEFAULT 'manual'::text NOT NULL,

  "source_task_id" uuid,

  "source_habit_checkin_id" uuid,

  "direction" text DEFAULT 'increase'::text NOT NULL,

  "amount" numeric(19,4) NOT NULL,

  "note" text,

  "occurred_at" timestamp with time zone DEFAULT now() NOT NULL,

  "client_operation_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goal_reminders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "goal_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "remind_at" timestamp with time zone NOT NULL,

  "channel" text DEFAULT 'push'::text NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goal_task_links" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "goal_id" uuid NOT NULL,

  "task_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "contribution_type" text NOT NULL,

  "milestone_id" uuid,

  "numeric_contribution" numeric(19,4),

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."goals" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "description" text,

  "goal_type" text NOT NULL,

  "status" text DEFAULT 'not_started'::text NOT NULL,

  "category_id" uuid,

  "starts_on" date DEFAULT CURRENT_DATE NOT NULL,

  "due_date" date,

  "target_value" numeric(19,4),

  "unit" text,

  "cover_storage_path" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "completed_at" timestamp with time zone,

  "deleted_at" timestamp with time zone

);

CREATE TABLE "public"."habit_checkins" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "habit_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "schedule_version_id" uuid NOT NULL,

  "performed_at" timestamp with time zone DEFAULT now() NOT NULL,

  "performed_on" date NOT NULL,

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "quantity" numeric(19,4),

  "quantity_unit" text,

  "note" text,

  "client_operation_id" uuid NOT NULL,

  "voided_at" timestamp with time zone,

  "void_reason" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."habit_pauses" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "habit_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "starts_on" date NOT NULL,

  "ends_on" date,

  "reason" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."habit_reminders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "habit_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "reminder_time" time without time zone NOT NULL,

  "weekdays" smallint[],

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "channel" text DEFAULT 'push'::text NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."habit_schedule_versions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "habit_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "frequency_type" text NOT NULL,

  "interval_value" integer DEFAULT 1 NOT NULL,

  "target_count" smallint,

  "weekdays" smallint[],

  "quantity_target" numeric(19,4),

  "quantity_unit" text,

  "effective_from" date NOT NULL,

  "effective_until" date,

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "schedule_config" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."habits" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "description" text,

  "category_id" uuid,

  "status" text DEFAULT 'active'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "deleted_at" timestamp with time zone

);

CREATE TABLE "public"."note_event_links" (

  "note_id" uuid NOT NULL,

  "event_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_folders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "parent_id" uuid,

  "name" text NOT NULL,

  "position" integer DEFAULT 0 NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_goal_links" (

  "note_id" uuid NOT NULL,

  "goal_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_reminders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "note_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "remind_at" timestamp with time zone NOT NULL,

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "channel" text DEFAULT 'push'::text NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_revisions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "note_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "version_number" bigint NOT NULL,

  "title_snapshot" text,

  "content_doc_snapshot" jsonb NOT NULL,

  "content_text_snapshot" text NOT NULL,

  "revision_reason" text DEFAULT 'content_update'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_tag_links" (

  "note_id" uuid NOT NULL,

  "tag_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_tags" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "name" text NOT NULL,

  "color" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."note_task_links" (

  "note_id" uuid NOT NULL,

  "task_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."notes" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "folder_id" uuid,

  "title" text,

  "content_doc" jsonb DEFAULT '{"type": "doc", "content": []}'::jsonb NOT NULL,

  "content_schema_version" integer DEFAULT 1 NOT NULL,

  "content_text" text DEFAULT ''::text NOT NULL,

  "is_favorite" boolean DEFAULT false NOT NULL,

  "version" bigint DEFAULT 1 NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "deleted_at" timestamp with time zone,

  "trash_expires_at" timestamp with time zone,

  "search_vector" tsvector GENERATED ALWAYS AS (to_tsvector('portuguese'::regconfig, ((COALESCE(title, ''::text) || ' '::text) || content_text))) STORED

);

CREATE TABLE "public"."notification_deliveries" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "notification_id" uuid NOT NULL,

  "channel" text NOT NULL,

  "push_subscription_id" uuid,

  "status" text DEFAULT 'queued'::text NOT NULL,

  "available_at" timestamp with time zone DEFAULT now() NOT NULL,

  "attempt_count" smallint DEFAULT 0 NOT NULL,

  "max_attempts" smallint DEFAULT 8 NOT NULL,

  "locked_by" uuid,

  "lock_token" uuid,

  "lease_expires_at" timestamp with time zone,

  "last_claimed_at" timestamp with time zone,

  "provider_message_id" text,

  "last_error_code" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "sent_at" timestamp with time zone

);

CREATE TABLE "public"."notification_delivery_attempts" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "delivery_id" uuid NOT NULL,

  "push_subscription_id" uuid,

  "attempt_number" smallint NOT NULL,

  "outcome" text NOT NULL,

  "started_at" timestamp with time zone DEFAULT now() NOT NULL,

  "finished_at" timestamp with time zone,

  "provider_status_code" smallint,

  "error_code" text,

  "elapsed_ms" integer,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."notification_jobs" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "job_type" text NOT NULL,

  "subject_type" text,

  "subject_id" uuid,

  "occurrence_key" text,

  "idempotency_key" text NOT NULL,

  "payload" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "available_at" timestamp with time zone NOT NULL,

  "status" text DEFAULT 'queued'::text NOT NULL,

  "attempt_count" smallint DEFAULT 0 NOT NULL,

  "max_attempts" smallint DEFAULT 8 NOT NULL,

  "locked_by" uuid,

  "lock_token" uuid,

  "lease_expires_at" timestamp with time zone,

  "last_error_code" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "completed_at" timestamp with time zone

);

CREATE TABLE "public"."notification_preferences" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "notification_type" text NOT NULL,

  "in_app_enabled" boolean DEFAULT true NOT NULL,

  "push_enabled" boolean DEFAULT false NOT NULL,

  "email_enabled" boolean DEFAULT false NOT NULL,

  "quiet_hours_start" time without time zone,

  "quiet_hours_end" time without time zone,

  "quiet_days" smallint[],

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "digest_mode" text DEFAULT 'none'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."notifications" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "notification_type" text NOT NULL,

  "title" text NOT NULL,

  "body" text,

  "data" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "route" text,

  "source_type" text,

  "source_key" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "expires_at" timestamp with time zone,

  "read_at" timestamp with time zone,

  "archived_at" timestamp with time zone

);

CREATE TABLE "public"."payment_attempts" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "purchase_id" uuid NOT NULL,

  "user_id" uuid,

  "provider" text NOT NULL,

  "provider_payment_id" text,

  "amount" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "status" text DEFAULT 'pending'::text NOT NULL,

  "authorized_at" timestamp with time zone,

  "settled_at" timestamp with time zone,

  "failed_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."payment_events" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "provider" text NOT NULL,

  "provider_event_id" text NOT NULL,

  "event_type" text NOT NULL,

  "payload_hash" text NOT NULL,

  "processing_status" text DEFAULT 'received'::text NOT NULL,

  "received_at" timestamp with time zone DEFAULT now() NOT NULL,

  "processed_at" timestamp with time zone,

  "failure_code" text

);

CREATE TABLE "public"."planner_categories" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "scope" text NOT NULL,

  "name" text NOT NULL,

  "icon" text,

  "color" text,

  "is_system" boolean DEFAULT false NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "archived_at" timestamp with time zone

);

CREATE TABLE "public"."product_entitlement_items" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "product_id" uuid NOT NULL,

  "resource_type" text NOT NULL,

  "theme_id" uuid,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."products" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "sku" text NOT NULL,

  "slug" text NOT NULL,

  "product_type" text NOT NULL,

  "name" text NOT NULL,

  "description" text,

  "current_price" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "billing_interval" text DEFAULT 'one_time'::text NOT NULL,

  "status" text DEFAULT 'draft'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."profiles" (

  "id" uuid NOT NULL,

  "display_name" text,

  "avatar_storage_path" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."purchase_items" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "purchase_id" uuid NOT NULL,

  "product_id" uuid NOT NULL,

  "quantity" integer DEFAULT 1 NOT NULL,

  "unit_amount" numeric(19,2) NOT NULL,

  "line_total" numeric(19,2) NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "product_snapshot" jsonb NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."purchases" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid,

  "buyer_email" text NOT NULL,

  "provider" text,

  "provider_order_id" text,

  "idempotency_key" text NOT NULL,

  "status" text DEFAULT 'created'::text NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "subtotal_amount" numeric(19,2) DEFAULT 0 NOT NULL,

  "discount_amount" numeric(19,2) DEFAULT 0 NOT NULL,

  "total_amount" numeric(19,2) DEFAULT 0 NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "checkout_token_hash" text,

  "buyer_guardian_attested_at" timestamp with time zone,

  "buyer_terms_version" text,

  "buyer_privacy_version" text

);

CREATE TABLE "public"."push_subscriptions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "device_id" uuid NOT NULL,

  "endpoint_fingerprint" bytea NOT NULL,

  "endpoint_ciphertext" bytea NOT NULL,

  "p256dh_ciphertext" bytea NOT NULL,

  "auth_ciphertext" bytea NOT NULL,

  "encryption_key_version" text NOT NULL,

  "status" text DEFAULT 'active'::text NOT NULL,

  "expires_at" timestamp with time zone,

  "last_success_at" timestamp with time zone,

  "last_failure_at" timestamp with time zone,

  "revoked_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."subscriptions" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid,

  "product_id" uuid NOT NULL,

  "provider" text NOT NULL,

  "provider_subscription_id" text,

  "status" text NOT NULL,

  "current_period_starts_at" timestamp with time zone,

  "current_period_ends_at" timestamp with time zone,

  "cancel_at_period_end" boolean DEFAULT false NOT NULL,

  "canceled_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."sync_change_log" (

  "change_id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  "user_id" uuid NOT NULL,

  "entity_type" text NOT NULL,

  "entity_id" uuid NOT NULL,

  "change_type" text NOT NULL,

  "entity_version" bigint,

  "source_device_id" uuid,

  "client_operation_id" uuid,

  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "changed_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."sync_cursors" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "device_id" uuid NOT NULL,

  "scope" text DEFAULT 'all'::text NOT NULL,

  "last_change_id" bigint DEFAULT 0 NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."sync_mutation_receipts" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "device_id" uuid NOT NULL,

  "client_operation_id" uuid NOT NULL,

  "operation_type" text NOT NULL,

  "result_status" text NOT NULL,

  "result_entity_type" text,

  "result_entity_id" uuid,

  "result_version" bigint,

  "response_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."task_event_links" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "task_id" uuid NOT NULL,

  "event_id" uuid NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."task_recurrence_rules" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "template_title" text NOT NULL,

  "template_description" text,

  "template_priority" text DEFAULT 'normal'::text NOT NULL,

  "category_id" uuid,

  "frequency" text NOT NULL,

  "interval_value" integer DEFAULT 1 NOT NULL,

  "weekdays" smallint[],

  "starts_on" date NOT NULL,

  "ends_on" date,

  "max_occurrences" integer,

  "start_offset_days" integer,

  "subtasks_template" jsonb DEFAULT '[]'::jsonb NOT NULL,

  "rule_config" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."task_reminders" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "task_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "offset_minutes" integer,

  "custom_send_at" timestamp with time zone,

  "channel" text DEFAULT 'push'::text NOT NULL,

  "is_active" boolean DEFAULT true NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."task_subtasks" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "task_id" uuid NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "is_completed" boolean DEFAULT false NOT NULL,

  "position" integer DEFAULT 0 NOT NULL,

  "completed_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."tasks" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "title" text NOT NULL,

  "description" text,

  "status" text DEFAULT 'todo'::text NOT NULL,

  "priority" text DEFAULT 'normal'::text NOT NULL,

  "start_date" date,

  "due_date" date,

  "category_id" uuid,

  "recurrence_rule_id" uuid,

  "occurrence_key" text,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,

  "completed_at" timestamp with time zone,

  "deleted_at" timestamp with time zone

);

CREATE TABLE "public"."theme_catalog" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "slug" text NOT NULL,

  "name" text NOT NULL,

  "description" text,

  "category_slug" text,

  "theme_config" jsonb DEFAULT '{}'::jsonb NOT NULL,

  "preview_assets" jsonb DEFAULT '[]'::jsonb NOT NULL,

  "version" integer DEFAULT 1 NOT NULL,

  "status" text DEFAULT 'draft'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."user_devices" (

  "id" uuid DEFAULT gen_random_uuid() NOT NULL,

  "user_id" uuid NOT NULL,

  "device_label" text,

  "platform" text DEFAULT 'other'::text NOT NULL,

  "app_version" text,

  "last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,

  "revoked_at" timestamp with time zone,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

CREATE TABLE "public"."user_preferences" (

  "user_id" uuid NOT NULL,

  "locale" text DEFAULT 'pt-BR'::text NOT NULL,

  "currency" character(3) DEFAULT 'BRL'::bpchar NOT NULL,

  "timezone" text DEFAULT 'America/Sao_Paulo'::text NOT NULL,

  "date_format" text DEFAULT 'DD/MM/YYYY'::text NOT NULL,

  "week_starts_on" smallint DEFAULT 1 NOT NULL,

  "appearance" text DEFAULT 'system'::text NOT NULL,

  "created_at" timestamp with time zone DEFAULT now() NOT NULL,

  "updated_at" timestamp with time zone DEFAULT now() NOT NULL

);

ALTER TABLE public."budget_alert_events" ADD CONSTRAINT "budget_alert_events_pkey" PRIMARY KEY (id);
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_pkey" PRIMARY KEY (id);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_pkey" PRIMARY KEY (id);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_pkey" PRIMARY KEY (id);
ALTER TABLE public."checkout_email_rate_limits" ADD CONSTRAINT "checkout_email_rate_limits_pkey" PRIMARY KEY (email_hash);
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_pkey" PRIMARY KEY (id);
ALTER TABLE public."credit_card_invoice_payments" ADD CONSTRAINT "credit_card_invoice_payments_pkey" PRIMARY KEY (id);
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_pkey" PRIMARY KEY (id);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_pkey" PRIMARY KEY (id);
ALTER TABLE public."dashboard_widget_preferences" ADD CONSTRAINT "dashboard_widget_preferences_pkey" PRIMARY KEY (id);
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_pkey" PRIMARY KEY (id);
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_pkey" PRIMARY KEY (id);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_pkey" PRIMARY KEY (id);
ALTER TABLE public."event_reminders" ADD CONSTRAINT "event_reminders_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_pkey" PRIMARY KEY (id);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_financial_sources" ADD CONSTRAINT "goal_financial_sources_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_habit_links" ADD CONSTRAINT "goal_habit_links_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_reminders" ADD CONSTRAINT "goal_reminders_pkey" PRIMARY KEY (id);
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_pkey" PRIMARY KEY (id);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_pkey" PRIMARY KEY (id);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_pkey" PRIMARY KEY (id);
ALTER TABLE public."habit_pauses" ADD CONSTRAINT "habit_pauses_pkey" PRIMARY KEY (id);
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_pkey" PRIMARY KEY (id);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_pkey" PRIMARY KEY (id);
ALTER TABLE public."habits" ADD CONSTRAINT "habits_pkey" PRIMARY KEY (id);
ALTER TABLE public."note_event_links" ADD CONSTRAINT "note_event_links_pk" PRIMARY KEY (note_id, event_id);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_pkey" PRIMARY KEY (id);
ALTER TABLE public."note_goal_links" ADD CONSTRAINT "note_goal_links_pk" PRIMARY KEY (note_id, goal_id);
ALTER TABLE public."note_reminders" ADD CONSTRAINT "note_reminders_pkey" PRIMARY KEY (id);
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_pkey" PRIMARY KEY (id);
ALTER TABLE public."note_tag_links" ADD CONSTRAINT "note_tag_links_pk" PRIMARY KEY (note_id, tag_id);
ALTER TABLE public."note_tags" ADD CONSTRAINT "note_tags_pkey" PRIMARY KEY (id);
ALTER TABLE public."note_task_links" ADD CONSTRAINT "note_task_links_pk" PRIMARY KEY (note_id, task_id);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_pkey" PRIMARY KEY (id);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_pkey" PRIMARY KEY (id);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_pkey" PRIMARY KEY (id);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_pkey" PRIMARY KEY (id);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_pkey" PRIMARY KEY (id);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_pkey" PRIMARY KEY (id);
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_pkey" PRIMARY KEY (id);
ALTER TABLE public."payment_events" ADD CONSTRAINT "payment_events_pkey" PRIMARY KEY (id);
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_pkey" PRIMARY KEY (id);
ALTER TABLE public."product_entitlement_items" ADD CONSTRAINT "product_entitlement_items_pkey" PRIMARY KEY (id);
ALTER TABLE public."products" ADD CONSTRAINT "products_pkey" PRIMARY KEY (id);
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_pkey" PRIMARY KEY (id);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_pkey" PRIMARY KEY (id);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY (id);
ALTER TABLE public."subscriptions" ADD CONSTRAINT "subscriptions_pkey" PRIMARY KEY (id);
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_pkey" PRIMARY KEY (change_id);
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_pkey" PRIMARY KEY (id);
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_pkey" PRIMARY KEY (id);
ALTER TABLE public."task_event_links" ADD CONSTRAINT "task_event_links_pkey" PRIMARY KEY (id);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_pkey" PRIMARY KEY (id);
ALTER TABLE public."task_reminders" ADD CONSTRAINT "task_reminders_pkey" PRIMARY KEY (id);
ALTER TABLE public."task_subtasks" ADD CONSTRAINT "task_subtasks_pkey" PRIMARY KEY (id);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_pkey" PRIMARY KEY (id);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_pkey" PRIMARY KEY (id);
ALTER TABLE public."user_devices" ADD CONSTRAINT "user_devices_pkey" PRIMARY KEY (id);
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_pkey" PRIMARY KEY (user_id);
ALTER TABLE public."budget_alert_events" ADD CONSTRAINT "budget_alert_events_unique" UNIQUE (budget_id, threshold_id, period_start, period_end);
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_id_budget_user_unique" UNIQUE (id, budget_id, user_id);
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_unique" UNIQUE (budget_id, percentage);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_unique_number" UNIQUE (purchase_transaction_id, installment_number);
ALTER TABLE public."credit_card_invoice_payments" ADD CONSTRAINT "credit_card_invoice_payments_transaction_unique" UNIQUE (transaction_id);
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_id_user_card_unique" UNIQUE (id, user_id, card_id);
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_period_unique" UNIQUE (card_id, cycle_start);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."dashboard_widget_preferences" ADD CONSTRAINT "dashboard_widget_preferences_unique" UNIQUE (user_id, widget_key);
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_unique" UNIQUE (event_id, occurrence_key);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_event_unique" UNIQUE (event_id);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_event_user_unique" UNIQUE (event_id, user_id);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_unique_account" UNIQUE (transaction_id, account_id);
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_unique_role" UNIQUE (transaction_id, entry_role);
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_goal_transaction_unique" UNIQUE (goal_id, transaction_id);
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_transaction_unique" UNIQUE (transaction_id);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_transaction_unique" UNIQUE (transaction_id);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_unique" UNIQUE (recurring_rule_id, occurrence_key);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_id_user_card_unique" UNIQUE (id, user_id, credit_card_id);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_operation_unique" UNIQUE (user_id, client_operation_id);
ALTER TABLE public."goal_financial_sources" ADD CONSTRAINT "goal_financial_sources_unique" UNIQUE (goal_id, account_id);
ALTER TABLE public."goal_habit_links" ADD CONSTRAINT "goal_habit_links_unique" UNIQUE (goal_id, habit_id);
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_id_goal_user_unique" UNIQUE (id, goal_id, user_id);
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_operation_unique" UNIQUE (user_id, client_operation_id);
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_unique" UNIQUE (goal_id, task_id);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_client_operation_unique" UNIQUE (user_id, client_operation_id);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_unique" UNIQUE (habit_id, reminder_time, channel);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_id_habit_user_unique" UNIQUE (id, habit_id, user_id);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_start_unique" UNIQUE (habit_id, effective_from);
ALTER TABLE public."habits" ADD CONSTRAINT "habits_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."note_reminders" ADD CONSTRAINT "note_reminders_unique" UNIQUE (note_id, remind_at, channel);
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_version_unique" UNIQUE (note_id, version_number);
ALTER TABLE public."note_tags" ADD CONSTRAINT "note_tags_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_unique_type" UNIQUE (user_id, notification_type);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."payment_events" ADD CONSTRAINT "payment_events_provider_event_unique" UNIQUE (provider, provider_event_id);
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."product_entitlement_items" ADD CONSTRAINT "product_entitlement_items_unique" UNIQUE (product_id, resource_type, theme_id);
ALTER TABLE public."products" ADD CONSTRAINT "products_sku_key" UNIQUE (sku);
ALTER TABLE public."products" ADD CONSTRAINT "products_slug_key" UNIQUE (slug);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_idempotency_key_key" UNIQUE (idempotency_key);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_device_scope_unique" UNIQUE (device_id, scope);
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_unique" UNIQUE (user_id, device_id, client_operation_id);
ALTER TABLE public."task_event_links" ADD CONSTRAINT "task_event_links_unique" UNIQUE (task_id, event_id);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_slug_key" UNIQUE (slug);
ALTER TABLE public."user_devices" ADD CONSTRAINT "user_devices_id_user_unique" UNIQUE (id, user_id);
ALTER TABLE public."budget_alert_events" ADD CONSTRAINT "budget_alert_events_period_check" CHECK (period_end >= period_start);
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_percentage_check" CHECK (percentage > 0::numeric AND percentage <= 1000::numeric);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_amount_positive" CHECK (amount_limit > 0::numeric);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_custom_period_end_check" CHECK (period_type <> 'custom'::text OR ends_on IS NOT NULL);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_dates_check" CHECK (ends_on IS NULL OR ends_on >= starts_on);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_period_type_check" CHECK (period_type = ANY (ARRAY['weekly'::text, 'monthly'::text, 'custom'::text]));
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_week_starts_check" CHECK (week_starts_on >= 0 AND week_starts_on <= 6);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_color_check" CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_dates_check" CHECK (is_all_day AND starts_at IS NULL AND ends_at IS NULL AND start_date IS NOT NULL AND end_date_exclusive IS NOT NULL AND end_date_exclusive > start_date OR NOT is_all_day AND starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at AND start_date IS NULL AND end_date_exclusive IS NULL);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
ALTER TABLE public."checkout_email_rate_limits" ADD CONSTRAINT "checkout_email_rate_limits_attempt_count_check" CHECK (attempt_count >= 0);
ALTER TABLE public."checkout_email_rate_limits" ADD CONSTRAINT "checkout_email_rate_limits_email_hash_check" CHECK (email_hash ~ '^[a-f0-9]{64}$'::text);
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_amount_check" CHECK (amount > 0::numeric);
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_number_check" CHECK (installment_count >= 1 AND installment_count <= 120 AND installment_number >= 1 AND installment_number <= installment_count);
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_status_check" CHECK (status = ANY (ARRAY['scheduled'::text, 'posted'::text]));
ALTER TABLE public."credit_card_invoice_payments" ADD CONSTRAINT "credit_card_invoice_payments_amount_check" CHECK (amount > 0::numeric);
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_dates_check" CHECK (cycle_end >= cycle_start AND closing_date >= cycle_end AND due_on > closing_date);
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_status_check" CHECK (status = ANY (ARRAY['open'::text, 'closed'::text, 'cancelled'::text]));
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_closing_day_check" CHECK (closing_day >= 1 AND closing_day <= 31);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_due_day_check" CHECK (due_day >= 1 AND due_day <= 31);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_last_four_check" CHECK (last_four_digits IS NULL OR last_four_digits ~ '^[0-9]{4}$'::text);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_limit_check" CHECK (credit_limit IS NULL OR credit_limit >= 0::numeric);
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
ALTER TABLE public."dashboard_widget_preferences" ADD CONSTRAINT "dashboard_widget_preferences_key_length" CHECK (char_length(widget_key) >= 1 AND char_length(widget_key) <= 80);
ALTER TABLE public."dashboard_widget_preferences" ADD CONSTRAINT "dashboard_widget_preferences_layout_object" CHECK (jsonb_typeof(layout_settings) = 'object'::text);
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_period_check" CHECK (ends_at IS NULL OR ends_at > starts_at);
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_resource_check" CHECK (resource_type = 'theme'::text AND theme_id IS NOT NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'finance_connected'::text])) AND theme_id IS NULL);
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_source_exactly_one" CHECK (purchase_item_id IS NOT NULL AND subscription_id IS NULL OR purchase_item_id IS NULL AND subscription_id IS NOT NULL);
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_source_resource_check" CHECK ((subscription_id IS NULL OR resource_type = 'finance_connected'::text) AND (purchase_item_id IS NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'theme'::text]))));
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_status_check" CHECK (status = ANY (ARRAY['active'::text, 'revoked'::text, 'expired'::text]));
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_occurrence_key_length" CHECK (char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_override_object" CHECK (jsonb_typeof(override_data) = 'object'::text);
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_type_check" CHECK (exception_type = ANY (ARRAY['cancelled'::text, 'modified'::text]));
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_config_object" CHECK (jsonb_typeof(rule_config) = 'object'::text);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_dates_check" CHECK (ends_on IS NULL OR ends_on >= starts_on);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_frequency_check" CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_interval_check" CHECK (interval_value > 0);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_occurrences_check" CHECK (max_occurrences IS NULL OR max_occurrences > 0);
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_weekdays_check" CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."event_reminders" ADD CONSTRAINT "event_reminders_channel_check" CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
ALTER TABLE public."event_reminders" ADD CONSTRAINT "event_reminders_occurrence_key_length" CHECK (occurrence_key IS NULL OR char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
ALTER TABLE public."event_reminders" ADD CONSTRAINT "event_reminders_one_schedule_check" CHECK (offset_minutes IS NOT NULL AND custom_send_at IS NULL AND offset_minutes >= 0 OR offset_minutes IS NULL AND custom_send_at IS NOT NULL);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_color_check" CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 100);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_notes_length" CHECK (notes IS NULL OR char_length(notes) <= 2000);
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_type_check" CHECK (account_type = ANY (ARRAY['checking'::text, 'savings'::text, 'cash'::text, 'digital_wallet'::text, 'investment'::text, 'other'::text]));
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_color_check" CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_icon_length" CHECK (icon IS NULL OR char_length(icon) <= 80);
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_type_check" CHECK (category_type = ANY (ARRAY['income'::text, 'expense'::text, 'both'::text]));
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_nonzero_check" CHECK (signed_amount <> 0::numeric);
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_role_check" CHECK (entry_role = ANY (ARRAY['primary'::text, 'transfer_out'::text, 'transfer_in'::text]));
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_amount_check" CHECK (contribution_amount > 0::numeric);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_amount_check" CHECK (amount > 0::numeric);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_description_length" CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_key_length" CHECK (char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_status_check" CHECK ((status = ANY (ARRAY['scheduled'::text, 'skipped'::text])) AND transaction_id IS NULL OR (status = ANY (ARRAY['generated'::text, 'confirmed'::text])) AND transaction_id IS NOT NULL OR status = 'cancelled'::text);
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_type_check" CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text]));
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_amount_check" CHECK (amount > 0::numeric);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_config_check" CHECK (jsonb_typeof(rule_config) = 'object'::text);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_dates_check" CHECK (ends_on IS NULL OR ends_on >= starts_on);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_description_length" CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_frequency_check" CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_interval_check" CHECK (interval_value > 0);
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_next_date_check" CHECK (next_occurrence_on IS NULL OR next_occurrence_on >= starts_on AND (ends_on IS NULL OR next_occurrence_on <= ends_on));
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_type_check" CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text]));
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_weekdays_check" CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_amount_positive" CHECK (amount > 0::numeric);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_card_installment_check" CHECK (transaction_type = 'card_purchase'::text OR installment_count = 1);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_category_shape_check" CHECK ((transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'card_purchase'::text])) AND category_id IS NOT NULL OR (transaction_type = ANY (ARRAY['transfer'::text, 'adjustment'::text, 'card_payment'::text])) AND category_id IS NULL OR transaction_type = 'refund'::text AND category_id IS NOT NULL);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_description_length" CHECK (char_length(btrim(description)) >= 1 AND char_length(btrim(description)) <= 180);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_installment_count_check" CHECK (installment_count >= 1 AND installment_count <= 120);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_notes_length" CHECK (notes IS NULL OR char_length(notes) <= 2000);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_refund_link_check" CHECK (transaction_type = 'refund'::text AND related_transaction_id IS NOT NULL OR transaction_type <> 'refund'::text AND related_transaction_id IS NULL);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_shape_check" CHECK ((transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'refund'::text, 'card_payment'::text])) AND account_id IS NOT NULL AND credit_card_id IS NULL AND installment_count = 1 OR transaction_type = 'card_purchase'::text AND account_id IS NULL AND credit_card_id IS NOT NULL OR (transaction_type = ANY (ARRAY['transfer'::text, 'adjustment'::text])) AND account_id IS NULL AND credit_card_id IS NULL AND installment_count = 1);
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'cancelled'::text]));
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_type_check" CHECK (transaction_type = ANY (ARRAY['income'::text, 'expense'::text, 'transfer'::text, 'adjustment'::text, 'card_purchase'::text, 'card_payment'::text, 'refund'::text]));
ALTER TABLE public."goal_financial_sources" ADD CONSTRAINT "goal_financial_sources_method_check" CHECK (contribution_method = ANY (ARRAY['account_balance'::text, 'contributions'::text]));
ALTER TABLE public."goal_habit_links" ADD CONSTRAINT "goal_habit_links_contribution_check" CHECK (contribution_value > 0::numeric);
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_completion_check" CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status = 'pending'::text AND completed_at IS NULL);
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_position_check" CHECK ("position" >= 0);
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'completed'::text]));
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 180);
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_amount_check" CHECK (amount > 0::numeric);
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_direction_check" CHECK (direction = ANY (ARRAY['increase'::text, 'decrease'::text]));
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_note_length" CHECK (note IS NULL OR char_length(note) <= 1000);
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_source_check" CHECK (source_type = 'manual'::text AND source_task_id IS NULL AND source_habit_checkin_id IS NULL OR source_type = 'task'::text AND source_task_id IS NOT NULL AND source_habit_checkin_id IS NULL OR source_type = 'habit_checkin'::text AND source_task_id IS NULL AND source_habit_checkin_id IS NOT NULL);
ALTER TABLE public."goal_reminders" ADD CONSTRAINT "goal_reminders_channel_check" CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_type_check" CHECK (contribution_type = 'milestone'::text AND milestone_id IS NOT NULL AND numeric_contribution IS NULL OR contribution_type = 'numeric'::text AND milestone_id IS NULL AND numeric_contribution IS NOT NULL AND numeric_contribution > 0::numeric);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_completion_check" CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_dates_check" CHECK (due_date IS NULL OR due_date >= starts_on);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_numeric_fields_check" CHECK (goal_type = 'numeric'::text AND target_value IS NOT NULL AND target_value > 0::numeric AND unit IS NOT NULL AND char_length(btrim(unit)) >= 1 AND char_length(btrim(unit)) <= 32 OR (goal_type = ANY (ARRAY['milestones'::text, 'completion'::text])) AND target_value IS NULL AND unit IS NULL);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_status_check" CHECK (status = ANY (ARRAY['not_started'::text, 'in_progress'::text, 'paused'::text, 'completed'::text, 'archived'::text]));
ALTER TABLE public."goals" ADD CONSTRAINT "goals_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_type_check" CHECK (goal_type = ANY (ARRAY['milestones'::text, 'numeric'::text, 'completion'::text]));
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_quantity_check" CHECK (quantity IS NULL AND quantity_unit IS NULL OR quantity > 0::numeric AND quantity_unit IS NOT NULL AND char_length(btrim(quantity_unit)) >= 1 AND char_length(btrim(quantity_unit)) <= 32);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_timezone_length" CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_void_fields_check" CHECK (voided_at IS NOT NULL OR void_reason IS NULL);
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_void_reason_length" CHECK (void_reason IS NULL OR char_length(void_reason) <= 500);
ALTER TABLE public."habit_pauses" ADD CONSTRAINT "habit_pauses_dates_check" CHECK (ends_on IS NULL OR ends_on >= starts_on);
ALTER TABLE public."habit_pauses" ADD CONSTRAINT "habit_pauses_reason_length" CHECK (reason IS NULL OR char_length(reason) <= 500);
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_channel_check" CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_timezone_length" CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_weekdays_check" CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_config_object" CHECK (jsonb_typeof(schedule_config) = 'object'::text);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_dates_check" CHECK (effective_until IS NULL OR effective_until >= effective_from);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_frequency_check" CHECK (frequency_type = ANY (ARRAY['daily'::text, 'specific_weekdays'::text, 'weekly_target'::text, 'interval_days'::text]));
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_frequency_shape_check" CHECK (frequency_type = 'daily'::text AND interval_value = 1 AND target_count IS NULL AND weekdays IS NULL OR frequency_type = 'specific_weekdays'::text AND interval_value = 1 AND target_count IS NULL AND weekdays IS NOT NULL OR frequency_type = 'weekly_target'::text AND interval_value = 1 AND target_count IS NOT NULL AND weekdays IS NULL OR frequency_type = 'interval_days'::text AND interval_value > 0 AND target_count IS NULL AND weekdays IS NULL);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_interval_check" CHECK (interval_value > 0);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_quantity_check" CHECK (quantity_target IS NULL AND quantity_unit IS NULL OR quantity_target > 0::numeric AND quantity_unit IS NOT NULL AND char_length(btrim(quantity_unit)) >= 1 AND char_length(btrim(quantity_unit)) <= 32);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_target_count_check" CHECK (target_count IS NULL OR target_count >= 1 AND target_count <= 7);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_timezone_length" CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_weekdays_check" CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."habits" ADD CONSTRAINT "habits_status_check" CHECK (status = ANY (ARRAY['active'::text, 'paused'::text, 'archived'::text]));
ALTER TABLE public."habits" ADD CONSTRAINT "habits_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_not_own_parent" CHECK (parent_id IS NULL OR parent_id <> id);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_position_nonnegative" CHECK ("position" >= 0);
ALTER TABLE public."note_reminders" ADD CONSTRAINT "note_reminders_channel_check" CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
ALTER TABLE public."note_reminders" ADD CONSTRAINT "note_reminders_timezone_length" CHECK (char_length(timezone) >= 1 AND char_length(timezone) <= 80);
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_reason_check" CHECK (revision_reason = ANY (ARRAY['content_update'::text, 'conflict_recovery'::text, 'manual_restore'::text]));
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_snapshot_object" CHECK (jsonb_typeof(content_doc_snapshot) = 'object'::text);
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_text_length" CHECK (char_length(content_text_snapshot) <= 300000);
ALTER TABLE public."note_tags" ADD CONSTRAINT "note_tags_color_check" CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
ALTER TABLE public."note_tags" ADD CONSTRAINT "note_tags_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 50);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_content_doc_object" CHECK (jsonb_typeof(content_doc) = 'object'::text);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_content_doc_shape" CHECK (COALESCE((content_doc ->> 'type'::text) = 'doc'::text, false) AND COALESCE(jsonb_typeof(content_doc -> 'content'::text) = 'array'::text, false));
ALTER TABLE public."notes" ADD CONSTRAINT "notes_content_schema_version_positive" CHECK (content_schema_version > 0);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_content_text_length" CHECK (char_length(content_text) <= 300000);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_title_length" CHECK (title IS NULL OR char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 160);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_trash_fields_check" CHECK (deleted_at IS NULL AND trash_expires_at IS NULL OR deleted_at IS NOT NULL AND trash_expires_at IS NOT NULL AND trash_expires_at >= deleted_at);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_version_positive" CHECK (version > 0);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_attempts_check" CHECK (attempt_count >= 0 AND attempt_count <= max_attempts AND max_attempts >= 1 AND max_attempts <= 20);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_channel_check" CHECK (channel = ANY (ARRAY['push'::text, 'email'::text]));
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_error_code_length" CHECK (last_error_code IS NULL OR char_length(last_error_code) <= 100);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_lease_state_check" CHECK (status = 'processing'::text AND locked_by IS NOT NULL AND lock_token IS NOT NULL AND lease_expires_at IS NOT NULL AND last_claimed_at IS NOT NULL OR status <> 'processing'::text AND locked_by IS NULL AND lock_token IS NULL AND lease_expires_at IS NULL AND last_claimed_at IS NULL);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_provider_id_length" CHECK (provider_message_id IS NULL OR char_length(provider_message_id) <= 200);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_sent_state_check" CHECK (status = 'sent'::text AND sent_at IS NOT NULL OR status <> 'sent'::text AND sent_at IS NULL);
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_status_check" CHECK (status = ANY (ARRAY['queued'::text, 'processing'::text, 'sent'::text, 'failed'::text, 'cancelled'::text]));
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_target_check" CHECK (channel = 'push'::text AND push_subscription_id IS NOT NULL OR channel = 'email'::text AND push_subscription_id IS NULL);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_elapsed_check" CHECK (elapsed_ms IS NULL OR elapsed_ms >= 0);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_error_length" CHECK (error_code IS NULL OR char_length(error_code) <= 100);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_finished_check" CHECK (outcome = 'started'::text AND finished_at IS NULL OR outcome <> 'started'::text AND finished_at IS NOT NULL AND finished_at >= started_at);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_number_check" CHECK (attempt_number >= 1 AND attempt_number <= 20);
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_outcome_check" CHECK (outcome = ANY (ARRAY['started'::text, 'sent'::text, 'transient_failure'::text, 'permanent_failure'::text, 'skipped'::text]));
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_status_check" CHECK (provider_status_code IS NULL OR provider_status_code >= 100 AND provider_status_code <= 599);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_attempts_check" CHECK (attempt_count >= 0 AND attempt_count <= max_attempts AND max_attempts >= 1 AND max_attempts <= 20);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_completion_state_check" CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_error_code_length" CHECK (last_error_code IS NULL OR char_length(last_error_code) <= 100);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_idempotency_length" CHECK (char_length(btrim(idempotency_key)) >= 1 AND char_length(btrim(idempotency_key)) <= 200);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_lease_state_check" CHECK (status = 'processing'::text AND locked_by IS NOT NULL AND lock_token IS NOT NULL AND lease_expires_at IS NOT NULL OR status <> 'processing'::text AND locked_by IS NULL AND lock_token IS NULL AND lease_expires_at IS NULL);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_occurrence_key_length" CHECK (occurrence_key IS NULL OR char_length(occurrence_key) >= 1 AND char_length(occurrence_key) <= 120);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_payload_object" CHECK (jsonb_typeof(payload) = 'object'::text);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_status_check" CHECK (status = ANY (ARRAY['queued'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'cancelled'::text]));
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_subject_pair_check" CHECK (subject_type IS NULL AND subject_id IS NULL OR subject_type IS NOT NULL AND subject_id IS NOT NULL);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_subject_type_check" CHECK (subject_type IS NULL OR (subject_type = ANY (ARRAY['calendar_event'::text, 'task'::text, 'habit'::text, 'goal'::text, 'note'::text, 'budget'::text, 'subscription'::text])));
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_type_check" CHECK (job_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'subscription_maintenance'::text, 'notification_cleanup'::text, 'sync_cleanup'::text]));
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_digest_check" CHECK (digest_mode = ANY (ARRAY['none'::text, 'daily'::text]));
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_quiet_days_check" CHECK (quiet_days IS NULL OR cardinality(quiet_days) >= 1 AND cardinality(quiet_days) <= 7 AND quiet_days <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_quiet_hours_check" CHECK (quiet_hours_start IS NULL AND quiet_hours_end IS NULL OR quiet_hours_start IS NOT NULL AND quiet_hours_end IS NOT NULL AND quiet_hours_start <> quiet_hours_end);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_timezone_length" CHECK (char_length(btrim(timezone)) >= 1 AND char_length(btrim(timezone)) <= 80);
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_type_check" CHECK (notification_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'account_security'::text, 'product_updates'::text, 'system'::text]));
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_body_length" CHECK (body IS NULL OR char_length(body) <= 2000);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_data_object" CHECK (jsonb_typeof(data) = 'object'::text);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_expiry_check" CHECK (expires_at IS NULL OR expires_at >= created_at);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_route_internal" CHECK (route IS NULL OR "left"(route, 1) = '/'::text AND "left"(route, 2) <> '//'::text);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_source_key_length" CHECK (source_key IS NULL OR char_length(source_key) >= 1 AND char_length(source_key) <= 200);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_source_pair_check" CHECK ((source_type IS NULL) = (source_key IS NULL));
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_source_type_check" CHECK (source_type IS NULL OR (source_type = ANY (ARRAY['calendar_event'::text, 'task'::text, 'habit'::text, 'goal'::text, 'note'::text, 'budget'::text, 'subscription'::text, 'security'::text, 'system'::text])));
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 180);
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_type_check" CHECK (notification_type = ANY (ARRAY['event_reminder'::text, 'task_reminder'::text, 'habit_reminder'::text, 'goal_reminder'::text, 'note_reminder'::text, 'budget_alert'::text, 'account_security'::text, 'product_updates'::text, 'system'::text]));
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_amount_nonnegative" CHECK (amount >= 0::numeric);
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'authorized'::text, 'settled'::text, 'failed'::text, 'cancelled'::text, 'refunded'::text, 'disputed'::text, 'chargeback'::text]));
ALTER TABLE public."payment_events" ADD CONSTRAINT "payment_events_status_check" CHECK (processing_status = ANY (ARRAY['received'::text, 'processing'::text, 'processed'::text, 'failed'::text, 'ignored'::text]));
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_color_check" CHECK (color IS NULL OR color ~ '^#[0-9A-Fa-f]{6}$'::text);
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_icon_length" CHECK (icon IS NULL OR char_length(icon) <= 80);
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_name_length" CHECK (char_length(btrim(name)) >= 1 AND char_length(btrim(name)) <= 60);
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_scope_check" CHECK (scope = ANY (ARRAY['calendar'::text, 'task'::text, 'habit'::text, 'goal'::text]));
ALTER TABLE public."product_entitlement_items" ADD CONSTRAINT "product_entitlement_items_resource_check" CHECK (resource_type = 'theme'::text AND theme_id IS NOT NULL OR (resource_type = ANY (ARRAY['planner_access'::text, 'finance_connected'::text])) AND theme_id IS NULL);
ALTER TABLE public."products" ADD CONSTRAINT "products_billing_interval_check" CHECK (billing_interval = ANY (ARRAY['one_time'::text, 'monthly'::text, 'annual'::text]));
ALTER TABLE public."products" ADD CONSTRAINT "products_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."products" ADD CONSTRAINT "products_price_nonnegative" CHECK (current_price >= 0::numeric);
ALTER TABLE public."products" ADD CONSTRAINT "products_status_check" CHECK (status = ANY (ARRAY['draft'::text, 'published'::text, 'retired'::text]));
ALTER TABLE public."products" ADD CONSTRAINT "products_type_check" CHECK (product_type = ANY (ARRAY['planner'::text, 'theme'::text, 'theme_bundle'::text, 'subscription'::text]));
ALTER TABLE public."products" ADD CONSTRAINT "products_type_interval_check" CHECK (product_type = 'subscription'::text AND (billing_interval = ANY (ARRAY['monthly'::text, 'annual'::text])) OR product_type <> 'subscription'::text AND billing_interval = 'one_time'::text);
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_display_name_length" CHECK (display_name IS NULL OR char_length(display_name) <= 80);
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_amounts_nonnegative" CHECK (unit_amount >= 0::numeric AND line_total >= 0::numeric);
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_quantity_positive" CHECK (quantity > 0);
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_snapshot_object" CHECK (jsonb_typeof(product_snapshot) = 'object'::text);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_amounts_nonnegative" CHECK (subtotal_amount >= 0::numeric AND discount_amount >= 0::numeric AND total_amount >= 0::numeric);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_checkout_token_hash_check" CHECK (checkout_token_hash IS NULL OR checkout_token_hash ~ '^[a-f0-9]{64}$'::text);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_email_length" CHECK (char_length(buyer_email) >= 3 AND char_length(buyer_email) <= 320);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_guardian_consent_fields_complete" CHECK (buyer_guardian_attested_at IS NULL AND buyer_terms_version IS NULL AND buyer_privacy_version IS NULL OR buyer_guardian_attested_at IS NOT NULL AND NULLIF(btrim(buyer_terms_version), ''::text) IS NOT NULL AND NULLIF(btrim(buyer_privacy_version), ''::text) IS NOT NULL);
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_status_check" CHECK (status = ANY (ARRAY['created'::text, 'pending'::text, 'paid'::text, 'partially_refunded'::text, 'refunded'::text, 'cancelled'::text, 'disputed'::text, 'chargeback'::text]));
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_ciphertext_nonempty" CHECK (octet_length(endpoint_ciphertext) > 0 AND octet_length(p256dh_ciphertext) > 0 AND octet_length(auth_ciphertext) > 0);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_fingerprint_length" CHECK (octet_length(endpoint_fingerprint) = 32);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_key_version_length" CHECK (char_length(btrim(encryption_key_version)) >= 1 AND char_length(btrim(encryption_key_version)) <= 80);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_revoked_check" CHECK (status = 'revoked'::text AND revoked_at IS NOT NULL OR status <> 'revoked'::text AND revoked_at IS NULL);
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_status_check" CHECK (status = ANY (ARRAY['active'::text, 'revoked'::text, 'expired'::text]));
ALTER TABLE public."subscriptions" ADD CONSTRAINT "subscriptions_period_check" CHECK (current_period_starts_at IS NULL OR current_period_ends_at IS NULL OR current_period_ends_at > current_period_starts_at);
ALTER TABLE public."subscriptions" ADD CONSTRAINT "subscriptions_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'past_due'::text, 'grace_period'::text, 'cancel_scheduled'::text, 'canceled'::text, 'expired'::text, 'paused'::text]));
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_change_type_check" CHECK (change_type = ANY (ARRAY['upsert'::text, 'delete'::text]));
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_entity_type_check" CHECK (entity_type = ANY (ARRAY['profile'::text, 'user_preferences'::text, 'user_device'::text, 'dashboard_widget_preference'::text, 'planner_category'::text, 'calendar_event'::text, 'event_recurrence_rule'::text, 'event_exception'::text, 'event_reminder'::text, 'task'::text, 'task_recurrence_rule'::text, 'task_subtask'::text, 'task_reminder'::text, 'task_event_link'::text, 'habit'::text, 'habit_schedule_version'::text, 'habit_checkin'::text, 'habit_pause'::text, 'habit_reminder'::text, 'goal'::text, 'goal_milestone'::text, 'goal_task_link'::text, 'goal_habit_link'::text, 'goal_progress_entry'::text, 'goal_reminder'::text, 'note_folder'::text, 'note'::text, 'note_tag'::text, 'note_tag_link'::text, 'note_reminder'::text, 'note_task_link'::text, 'note_event_link'::text, 'note_goal_link'::text, 'financial_category'::text, 'financial_account'::text, 'financial_transaction'::text, 'financial_entry'::text, 'credit_card'::text, 'credit_card_invoice'::text, 'credit_card_installment'::text, 'credit_card_invoice_payment'::text, 'financial_recurring_rule'::text, 'financial_recurring_occurrence'::text, 'budget'::text, 'budget_alert_threshold'::text, 'budget_alert_event'::text, 'goal_financial_source'::text, 'financial_goal_transaction_link'::text, 'notification_preference'::text]));
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_entity_version_check" CHECK (entity_version IS NULL OR entity_version > 0);
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_metadata_object" CHECK (jsonb_typeof(metadata) = 'object'::text);
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_operation_pair_check" CHECK (source_device_id IS NULL AND client_operation_id IS NULL OR source_device_id IS NOT NULL AND client_operation_id IS NOT NULL);
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_change_id_check" CHECK (last_change_id >= 0);
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_scope_check" CHECK (scope = ANY (ARRAY['all'::text, 'planner'::text, 'habits_goals'::text, 'notes'::text, 'finance'::text, 'preferences'::text]));
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_entity_type_check" CHECK (result_entity_type IS NULL OR (result_entity_type = ANY (ARRAY['profile'::text, 'user_preferences'::text, 'user_device'::text, 'dashboard_widget_preference'::text, 'planner_category'::text, 'calendar_event'::text, 'event_recurrence_rule'::text, 'event_exception'::text, 'event_reminder'::text, 'task'::text, 'task_recurrence_rule'::text, 'task_subtask'::text, 'task_reminder'::text, 'task_event_link'::text, 'habit'::text, 'habit_schedule_version'::text, 'habit_checkin'::text, 'habit_pause'::text, 'habit_reminder'::text, 'goal'::text, 'goal_milestone'::text, 'goal_task_link'::text, 'goal_habit_link'::text, 'goal_progress_entry'::text, 'goal_reminder'::text, 'note_folder'::text, 'note'::text, 'note_tag'::text, 'note_tag_link'::text, 'note_reminder'::text, 'note_task_link'::text, 'note_event_link'::text, 'note_goal_link'::text, 'financial_category'::text, 'financial_account'::text, 'financial_transaction'::text, 'financial_entry'::text, 'credit_card'::text, 'credit_card_invoice'::text, 'credit_card_installment'::text, 'credit_card_invoice_payment'::text, 'financial_recurring_rule'::text, 'financial_recurring_occurrence'::text, 'budget'::text, 'budget_alert_threshold'::text, 'budget_alert_event'::text, 'goal_financial_source'::text, 'financial_goal_transaction_link'::text, 'notification_preference'::text])));
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_operation_length" CHECK (char_length(btrim(operation_type)) >= 1 AND char_length(btrim(operation_type)) <= 100);
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_response_object" CHECK (jsonb_typeof(response_snapshot) = 'object'::text);
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_status_check" CHECK (result_status = ANY (ARRAY['processing'::text, 'applied'::text, 'rejected'::text, 'conflict'::text]));
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_version_check" CHECK (result_version IS NULL OR result_version > 0);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_config_object" CHECK (jsonb_typeof(rule_config) = 'object'::text);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_dates_check" CHECK (ends_on IS NULL OR ends_on >= starts_on);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_frequency_check" CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'biweekly'::text, 'monthly'::text, 'yearly'::text, 'custom'::text]));
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_interval_check" CHECK (interval_value > 0);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_occurrences_check" CHECK (max_occurrences IS NULL OR max_occurrences > 0);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_offset_check" CHECK (start_offset_days IS NULL OR start_offset_days >= 0);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_priority_check" CHECK (template_priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text]));
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_subtasks_array" CHECK (jsonb_typeof(subtasks_template) = 'array'::text);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_title_length" CHECK (char_length(btrim(template_title)) >= 1 AND char_length(btrim(template_title)) <= 200);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_weekdays_check" CHECK (weekdays IS NULL OR cardinality(weekdays) >= 1 AND cardinality(weekdays) <= 7 AND weekdays <@ ARRAY[0::smallint, 1::smallint, 2::smallint, 3::smallint, 4::smallint, 5::smallint, 6::smallint]);
ALTER TABLE public."task_reminders" ADD CONSTRAINT "task_reminders_channel_check" CHECK (channel = ANY (ARRAY['internal'::text, 'push'::text, 'email'::text]));
ALTER TABLE public."task_reminders" ADD CONSTRAINT "task_reminders_one_schedule_check" CHECK (offset_minutes IS NOT NULL AND custom_send_at IS NULL AND offset_minutes >= 0 OR offset_minutes IS NULL AND custom_send_at IS NOT NULL);
ALTER TABLE public."task_subtasks" ADD CONSTRAINT "task_subtasks_completion_check" CHECK (is_completed AND completed_at IS NOT NULL OR NOT is_completed AND completed_at IS NULL);
ALTER TABLE public."task_subtasks" ADD CONSTRAINT "task_subtasks_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 200);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_completion_check" CHECK (status = 'completed'::text AND completed_at IS NOT NULL OR status <> 'completed'::text AND completed_at IS NULL);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_dates_check" CHECK (start_date IS NULL OR due_date IS NULL OR due_date >= start_date);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_priority_check" CHECK (priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text]));
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_recurrence_fields_check" CHECK (recurrence_rule_id IS NULL AND occurrence_key IS NULL OR recurrence_rule_id IS NOT NULL AND occurrence_key IS NOT NULL);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_status_check" CHECK (status = ANY (ARRAY['todo'::text, 'in_progress'::text, 'completed'::text]));
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_title_length" CHECK (char_length(btrim(title)) >= 1 AND char_length(btrim(title)) <= 200);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_config_object" CHECK (jsonb_typeof(theme_config) = 'object'::text);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_name_length" CHECK (char_length(name) >= 1 AND char_length(name) <= 100);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_preview_array" CHECK (jsonb_typeof(preview_assets) = 'array'::text);
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_status_check" CHECK (status = ANY (ARRAY['draft'::text, 'published'::text, 'retired'::text]));
ALTER TABLE public."theme_catalog" ADD CONSTRAINT "theme_catalog_version_positive" CHECK (version > 0);
ALTER TABLE public."user_devices" ADD CONSTRAINT "user_devices_label_length" CHECK (device_label IS NULL OR char_length(device_label) <= 120);
ALTER TABLE public."user_devices" ADD CONSTRAINT "user_devices_platform_check" CHECK (platform = ANY (ARRAY['android'::text, 'ios'::text, 'windows'::text, 'macos'::text, 'linux'::text, 'other'::text]));
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_appearance_check" CHECK (appearance = ANY (ARRAY['light'::text, 'dark'::text, 'system'::text]));
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_currency_check" CHECK (currency ~ '^[A-Z]{3}$'::text);
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_date_format_check" CHECK (date_format = ANY (ARRAY['DD/MM/YYYY'::text, 'MM/DD/YYYY'::text, 'YYYY-MM-DD'::text]));
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_week_starts_on_check" CHECK (week_starts_on >= 0 AND week_starts_on <= 6);
ALTER TABLE public."budget_alert_events" ADD CONSTRAINT "budget_alert_events_budget_user_fk" FOREIGN KEY (budget_id, user_id) REFERENCES budgets(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."budget_alert_events" ADD CONSTRAINT "budget_alert_events_threshold_fk" FOREIGN KEY (threshold_id, budget_id, user_id) REFERENCES budget_alert_thresholds(id, budget_id, user_id) ON DELETE CASCADE;
ALTER TABLE public."budget_alert_thresholds" ADD CONSTRAINT "budget_alert_thresholds_budget_user_fk" FOREIGN KEY (budget_id, user_id) REFERENCES budgets(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."budgets" ADD CONSTRAINT "budgets_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
ALTER TABLE public."calendar_events" ADD CONSTRAINT "calendar_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_invoice_fk" FOREIGN KEY (invoice_id, user_id, card_id) REFERENCES credit_card_invoices(id, user_id, card_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_card_installments" ADD CONSTRAINT "credit_card_installments_purchase_fk" FOREIGN KEY (purchase_transaction_id, user_id, card_id) REFERENCES financial_transactions(id, user_id, credit_card_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_card_invoice_payments" ADD CONSTRAINT "credit_card_invoice_payments_invoice_fk" FOREIGN KEY (invoice_id, user_id, card_id) REFERENCES credit_card_invoices(id, user_id, card_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_card_invoice_payments" ADD CONSTRAINT "credit_card_invoice_payments_transaction_fk" FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_card_invoices" ADD CONSTRAINT "credit_card_invoices_card_user_fk" FOREIGN KEY (card_id, user_id) REFERENCES credit_cards(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_payment_account_fk" FOREIGN KEY (payment_account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."credit_cards" ADD CONSTRAINT "credit_cards_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."dashboard_widget_preferences" ADD CONSTRAINT "dashboard_widget_preferences_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_purchase_item_id_fkey" FOREIGN KEY (purchase_item_id) REFERENCES purchase_items(id) ON DELETE RESTRICT;
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE RESTRICT;
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_theme_id_fkey" FOREIGN KEY (theme_id) REFERENCES theme_catalog(id) ON DELETE RESTRICT;
ALTER TABLE public."entitlements" ADD CONSTRAINT "entitlements_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."event_exceptions" ADD CONSTRAINT "event_exceptions_event_user_fk" FOREIGN KEY (event_id, user_id) REFERENCES event_recurrence_rules(event_id, user_id) ON DELETE CASCADE;
ALTER TABLE public."event_recurrence_rules" ADD CONSTRAINT "event_recurrence_rules_event_fk" FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."event_reminders" ADD CONSTRAINT "event_reminders_event_user_fk" FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."financial_accounts" ADD CONSTRAINT "financial_accounts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."financial_categories" ADD CONSTRAINT "financial_categories_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_account_user_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_entries" ADD CONSTRAINT "financial_entries_transaction_user_fk" FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_account_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_goal_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."financial_goal_transaction_links" ADD CONSTRAINT "financial_goal_transaction_links_transaction_fk" FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_account_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_rule_fk" FOREIGN KEY (recurring_rule_id, user_id) REFERENCES financial_recurring_rules(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."financial_recurring_occurrences" ADD CONSTRAINT "financial_recurring_occurrences_transaction_fk" FOREIGN KEY (transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_account_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_recurring_rules" ADD CONSTRAINT "financial_recurring_rules_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_account_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES financial_categories(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_credit_card_fk" FOREIGN KEY (credit_card_id, user_id) REFERENCES credit_cards(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_related_fk" FOREIGN KEY (related_transaction_id, user_id) REFERENCES financial_transactions(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."financial_transactions" ADD CONSTRAINT "financial_transactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."goal_financial_sources" ADD CONSTRAINT "goal_financial_sources_account_fk" FOREIGN KEY (account_id, user_id) REFERENCES financial_accounts(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."goal_financial_sources" ADD CONSTRAINT "goal_financial_sources_goal_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_habit_links" ADD CONSTRAINT "goal_habit_links_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_habit_links" ADD CONSTRAINT "goal_habit_links_habit_user_fk" FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_milestones" ADD CONSTRAINT "goal_milestones_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_checkin_user_fk" FOREIGN KEY (source_habit_checkin_id, user_id) REFERENCES habit_checkins(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_progress_entries" ADD CONSTRAINT "goal_progress_entries_task_user_fk" FOREIGN KEY (source_task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."goal_reminders" ADD CONSTRAINT "goal_reminders_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_milestone_fk" FOREIGN KEY (milestone_id, goal_id, user_id) REFERENCES goal_milestones(id, goal_id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."goal_task_links" ADD CONSTRAINT "goal_task_links_task_user_fk" FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."goals" ADD CONSTRAINT "goals_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
ALTER TABLE public."goals" ADD CONSTRAINT "goals_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_habit_user_fk" FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."habit_checkins" ADD CONSTRAINT "habit_checkins_schedule_fk" FOREIGN KEY (schedule_version_id, habit_id, user_id) REFERENCES habit_schedule_versions(id, habit_id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."habit_pauses" ADD CONSTRAINT "habit_pauses_habit_user_fk" FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."habit_reminders" ADD CONSTRAINT "habit_reminders_habit_user_fk" FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."habit_schedule_versions" ADD CONSTRAINT "habit_schedule_versions_habit_user_fk" FOREIGN KEY (habit_id, user_id) REFERENCES habits(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."habits" ADD CONSTRAINT "habits_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
ALTER TABLE public."habits" ADD CONSTRAINT "habits_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."note_event_links" ADD CONSTRAINT "note_event_links_event_user_fk" FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_event_links" ADD CONSTRAINT "note_event_links_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_parent_user_fk" FOREIGN KEY (parent_id, user_id) REFERENCES note_folders(id, user_id) ON DELETE SET NULL (parent_id);
ALTER TABLE public."note_folders" ADD CONSTRAINT "note_folders_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."note_goal_links" ADD CONSTRAINT "note_goal_links_goal_user_fk" FOREIGN KEY (goal_id, user_id) REFERENCES goals(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_goal_links" ADD CONSTRAINT "note_goal_links_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_reminders" ADD CONSTRAINT "note_reminders_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_revisions" ADD CONSTRAINT "note_revisions_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_tag_links" ADD CONSTRAINT "note_tag_links_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_tag_links" ADD CONSTRAINT "note_tag_links_tag_user_fk" FOREIGN KEY (tag_id, user_id) REFERENCES note_tags(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_tags" ADD CONSTRAINT "note_tags_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."note_task_links" ADD CONSTRAINT "note_task_links_note_user_fk" FOREIGN KEY (note_id, user_id) REFERENCES notes(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."note_task_links" ADD CONSTRAINT "note_task_links_task_user_fk" FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."notes" ADD CONSTRAINT "notes_folder_user_fk" FOREIGN KEY (folder_id, user_id) REFERENCES note_folders(id, user_id) ON DELETE SET NULL (folder_id);
ALTER TABLE public."notes" ADD CONSTRAINT "notes_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_notification_fk" FOREIGN KEY (notification_id, user_id) REFERENCES notifications(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."notification_deliveries" ADD CONSTRAINT "notification_deliveries_push_subscription_fk" FOREIGN KEY (push_subscription_id, user_id) REFERENCES push_subscriptions(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_delivery_fk" FOREIGN KEY (delivery_id, user_id) REFERENCES notification_deliveries(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."notification_delivery_attempts" ADD CONSTRAINT "notification_delivery_attempts_subscription_fk" FOREIGN KEY (push_subscription_id, user_id) REFERENCES push_subscriptions(id, user_id) ON DELETE SET NULL (push_subscription_id);
ALTER TABLE public."notification_jobs" ADD CONSTRAINT "notification_jobs_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_purchase_id_fkey" FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE RESTRICT;
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_purchase_user_fk" FOREIGN KEY (purchase_id, user_id) REFERENCES purchases(id, user_id) ON DELETE RESTRICT;
ALTER TABLE public."payment_attempts" ADD CONSTRAINT "payment_attempts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."planner_categories" ADD CONSTRAINT "planner_categories_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."product_entitlement_items" ADD CONSTRAINT "product_entitlement_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
ALTER TABLE public."product_entitlement_items" ADD CONSTRAINT "product_entitlement_items_theme_id_fkey" FOREIGN KEY (theme_id) REFERENCES theme_catalog(id) ON DELETE RESTRICT;
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
ALTER TABLE public."purchase_items" ADD CONSTRAINT "purchase_items_purchase_id_fkey" FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE RESTRICT;
ALTER TABLE public."purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_device_fk" FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."push_subscriptions" ADD CONSTRAINT "push_subscriptions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."subscriptions" ADD CONSTRAINT "subscriptions_product_id_fkey" FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
ALTER TABLE public."subscriptions" ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_device_fk" FOREIGN KEY (source_device_id, user_id) REFERENCES user_devices(id, user_id);
ALTER TABLE public."sync_change_log" ADD CONSTRAINT "sync_change_log_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_device_fk" FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."sync_cursors" ADD CONSTRAINT "sync_cursors_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_device_fk" FOREIGN KEY (device_id, user_id) REFERENCES user_devices(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."sync_mutation_receipts" ADD CONSTRAINT "sync_mutation_receipts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."task_event_links" ADD CONSTRAINT "task_event_links_event_user_fk" FOREIGN KEY (event_id, user_id) REFERENCES calendar_events(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."task_event_links" ADD CONSTRAINT "task_event_links_task_user_fk" FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."task_event_links" ADD CONSTRAINT "task_event_links_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
ALTER TABLE public."task_recurrence_rules" ADD CONSTRAINT "task_recurrence_rules_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."task_reminders" ADD CONSTRAINT "task_reminders_task_user_fk" FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."task_subtasks" ADD CONSTRAINT "task_subtasks_task_user_fk" FOREIGN KEY (task_id, user_id) REFERENCES tasks(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_category_fk" FOREIGN KEY (category_id, user_id) REFERENCES planner_categories(id, user_id) ON DELETE SET NULL (category_id);
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_recurrence_rule_user_fk" FOREIGN KEY (recurrence_rule_id, user_id) REFERENCES task_recurrence_rules(id, user_id) ON DELETE CASCADE;
ALTER TABLE public."tasks" ADD CONSTRAINT "tasks_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."user_devices" ADD CONSTRAINT "user_devices_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."user_preferences" ADD CONSTRAINT "user_preferences_user_id_fkey" FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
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
CREATE UNIQUE INDEX purchases_one_active_mercado_pago_per_email ON public.purchases USING btree (lower(buyer_email), provider) WHERE ((provider = 'mercado_pago'::text) AND (status = ANY (ARRAY['created'::text, 'pending'::text])));
CREATE UNIQUE INDEX purchases_one_active_mercado_pago_per_user ON public.purchases USING btree (user_id, provider) WHERE ((user_id IS NOT NULL) AND (provider = 'mercado_pago'::text) AND (status = ANY (ARRAY['created'::text, 'pending'::text])));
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
CREATE OR REPLACE FUNCTION private.assert_financial_transaction_balanced()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_transaction_id uuid;
  v_user_id uuid;
  v_type text;
  v_status text;
  v_amount numeric(19,2);
  v_count integer;
  v_positive_count integer;
  v_negative_count integer;
  v_total numeric(19,2);
  v_positive_total numeric(19,2);
  v_distinct_accounts integer;
  v_installment_count integer;
  v_installment_rows integer;
  v_installment_sum numeric(19,2);
  v_invoice_payment_count integer;
begin
  if tg_table_name = 'financial_transactions' then
    if tg_op = 'DELETE' then
      v_transaction_id := old.id;
      v_user_id := old.user_id;
    else
      v_transaction_id := new.id;
      v_user_id := new.user_id;
    end if;
  elsif tg_table_name = 'credit_card_installments' then
    if tg_op = 'DELETE' then
      v_transaction_id := old.purchase_transaction_id;
      v_user_id := old.user_id;
    else
      v_transaction_id := new.purchase_transaction_id;
      v_user_id := new.user_id;
    end if;
  else
    if tg_op = 'DELETE' then
      v_transaction_id := old.transaction_id;
      v_user_id := old.user_id;
    else
      v_transaction_id := new.transaction_id;
      v_user_id := new.user_id;
    end if;
  end if;

  select t.transaction_type, t.status, t.amount
    into v_type, v_status, v_amount
  from public.financial_transactions t
  where t.id = v_transaction_id and t.user_id = v_user_id;

  if not found then
    return null;
  end if;

  select count(*),
         count(*) filter (where e.signed_amount > 0),
         count(*) filter (where e.signed_amount < 0),
         coalesce(sum(e.signed_amount), 0),
         coalesce(sum(e.signed_amount) filter (where e.signed_amount > 0), 0),
         count(distinct e.account_id)
    into v_count, v_positive_count, v_negative_count, v_total, v_positive_total, v_distinct_accounts
  from public.financial_entries e
  where e.transaction_id = v_transaction_id and e.user_id = v_user_id;

  if v_status <> 'confirmed' then
    if v_count <> 0 then
      raise exception 'Transações não confirmadas não podem possuir lançamentos contabilizados.'
        using errcode = '23514';
    end if;
    if exists (
      select 1 from public.credit_card_installments i
      where i.purchase_transaction_id = v_transaction_id and i.user_id = v_user_id
    ) then
      raise exception 'Transações não confirmadas não podem possuir parcelas.'
        using errcode = '23514';
    end if;
  elsif v_type in ('income', 'refund') then
    if v_count <> 1 or v_total <> v_amount or v_positive_count <> 1 then
      raise exception 'Receitas e reembolsos confirmados precisam de um lançamento positivo do mesmo valor.'
        using errcode = '23514';
    end if;
  elsif v_type in ('expense', 'card_payment') then
    if v_count <> 1 or v_total <> (v_amount * -1) or v_negative_count <> 1 then
      raise exception 'Despesas e pagamentos confirmados precisam de um lançamento negativo do mesmo valor.'
        using errcode = '23514';
    end if;
  elsif v_type = 'adjustment' then
    if v_count <> 1 or pg_catalog.abs(v_total) <> v_amount then
      raise exception 'Ajuste confirmado precisa de um lançamento cujo módulo corresponda ao valor informado.'
        using errcode = '23514';
    end if;
  elsif v_type = 'transfer' then
    if v_count <> 2 or v_positive_count <> 1 or v_negative_count <> 1
       or v_total <> 0 or v_distinct_accounts <> 2 or v_positive_total <> v_amount then
      raise exception 'Transferência confirmada precisa de dois lançamentos opostos, em contas distintas e do valor informado.'
        using errcode = '23514';
    end if;
  elsif v_type = 'card_purchase' then
    if v_count <> 0 then
      raise exception 'Compra no cartão não pode gerar lançamento em conta de dinheiro.'
        using errcode = '23514';
    end if;

    select t.installment_count, count(i.id), coalesce(sum(i.amount), 0)
      into v_installment_count, v_installment_rows, v_installment_sum
    from public.financial_transactions t
    left join public.credit_card_installments i
      on i.purchase_transaction_id = t.id and i.user_id = t.user_id
    where t.id = v_transaction_id and t.user_id = v_user_id
    group by t.installment_count;

    if v_installment_rows <> v_installment_count or v_installment_sum <> v_amount then
      raise exception 'As parcelas precisam totalizar o valor da compra e corresponder à quantidade informada.'
        using errcode = '23514';
    end if;
  end if;

  if v_type = 'card_payment' and v_status = 'confirmed' then
    select count(*) into v_invoice_payment_count
    from public.credit_card_invoice_payments p
    where p.transaction_id = v_transaction_id and p.user_id = v_user_id;
    if v_invoice_payment_count <> 1 then
      raise exception 'Pagamento de fatura confirmado precisa estar vinculado a exatamente uma fatura.'
        using errcode = '23514';
    end if;
  end if;

  return null;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.assert_planner_category_scope()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_scope text;
begin
  if new.category_id is null then
    return new;
  end if;

  select c.scope into v_scope
  from public.planner_categories c
  where c.id = new.category_id and c.user_id = new.user_id;

  if v_scope is null or v_scope <> tg_argv[0] then
    raise exception 'Categoria inválida para o módulo %', tg_argv[0]
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.bump_note_version()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.version := old.version + 1;
  new.updated_at := pg_catalog.now();
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.cancel_note_reminders_on_soft_delete()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    update public.note_reminders
       set is_active = false, updated_at = pg_catalog.now()
     where note_id = new.id and user_id = new.user_id and is_active;
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.capture_note_revision()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if old.title is distinct from new.title
     or old.content_doc is distinct from new.content_doc
     or old.content_text is distinct from new.content_text then
    insert into public.note_revisions (
      note_id, user_id, version_number, title_snapshot,
      content_doc_snapshot, content_text_snapshot, revision_reason
    ) values (
      old.id, old.user_id, old.version, old.title,
      old.content_doc, old.content_text, 'content_update'
    )
    on conflict (note_id, version_number) do nothing;
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.detach_sync_changes_from_device()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  update public.sync_change_log
     set source_device_id = null,
         client_operation_id = null
   where user_id = old.user_id
     and source_device_id = old.id;
  return old;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_confirmed_financial_transaction()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.status = 'confirmed' and (
       new.user_id is distinct from old.user_id
       or new.deleted_at is distinct from old.deleted_at
       or new.status is distinct from old.status
       or new.amount is distinct from old.amount
       or new.currency is distinct from old.currency
       or new.transaction_type is distinct from old.transaction_type
       or new.account_id is distinct from old.account_id
       or new.credit_card_id is distinct from old.credit_card_id
       or new.installment_count is distinct from old.installment_count
       or new.related_transaction_id is distinct from old.related_transaction_id
       or new.transaction_date is distinct from old.transaction_date
     ) then
    raise exception 'Transação confirmada é imutável nos campos financeiros; registre um estorno ou ajuste.'
      using errcode = '23514';
  end if;

  if old.status = 'cancelled' and new.status is distinct from 'cancelled' then
    raise exception 'Transação cancelada não pode ser reativada.' using errcode = '23514';
  end if;

  if old.status = 'pending' and new.status not in ('pending', 'confirmed', 'cancelled') then
    raise exception 'Transição de situação inválida.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_credit_card_currency()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.currency is distinct from old.currency and (
       exists (select 1 from public.financial_transactions t where t.credit_card_id = old.id and t.user_id = old.user_id)
       or exists (select 1 from public.credit_card_invoices i where i.card_id = old.id and i.user_id = old.user_id)
     ) then
    raise exception 'A moeda do cartão não pode ser alterada após o primeiro uso.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_credit_card_installment()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if tg_op = 'DELETE' then
    raise exception 'Parcelas de compras confirmadas não podem ser excluídas nesta versão; utilize o fluxo de estorno futuro.'
      using errcode = '23514';
  end if;
  if new.purchase_transaction_id is distinct from old.purchase_transaction_id
     or new.user_id is distinct from old.user_id
     or new.card_id is distinct from old.card_id
     or (old.invoice_id is not null and new.invoice_id is distinct from old.invoice_id)
     or new.installment_number is distinct from old.installment_number
     or new.installment_count is distinct from old.installment_count
     or new.amount is distinct from old.amount
     or new.due_on is distinct from old.due_on then
    raise exception 'Dados financeiros da parcela são imutáveis após a criação.' using errcode = '23514';
  end if;
  if old.status = 'posted' and new.status <> old.status then
    raise exception 'Parcela contabilizada não pode retornar ao estado anterior.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_credit_card_invoice()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.card_id is distinct from new.card_id
     or old.user_id is distinct from new.user_id
     or old.cycle_start is distinct from new.cycle_start
     or old.cycle_end is distinct from new.cycle_end
     or old.closing_date is distinct from new.closing_date
     or old.due_on is distinct from new.due_on then
    if exists (select 1 from public.credit_card_installments i where i.invoice_id = old.id and i.user_id = old.user_id)
       or exists (select 1 from public.credit_card_invoice_payments p where p.invoice_id = old.id and p.user_id = old.user_id) then
      raise exception 'Período e cartão da fatura não podem ser alterados após receber parcelas ou pagamentos.'
        using errcode = '23514';
    end if;
  end if;
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'Fatura cancelada não pode ser reativada.' using errcode = '23514';
  end if;
  if old.status = 'closed' and new.status = 'open' then
    raise exception 'Fatura fechada não pode ser reaberta por edição direta.' using errcode = '23514';
  end if;
  if old.status = 'open' and new.status = 'closed' and exists (
       select 1 from public.credit_card_installments i
       where i.invoice_id = old.id and i.user_id = old.user_id and i.status <> 'posted'
     ) then
    raise exception 'Todas as parcelas da fatura precisam estar contabilizadas antes do fechamento.'
      using errcode = '23514';
  end if;
  if new.status = 'cancelled' and (
       exists (select 1 from public.credit_card_installments i where i.invoice_id = old.id and i.user_id = old.user_id)
       or exists (select 1 from public.credit_card_invoice_payments p where p.invoice_id = old.id and p.user_id = old.user_id)
     ) then
    raise exception 'Fatura com parcelas ou pagamentos não pode ser cancelada.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_financial_account_archive()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.archived_at is null and new.archived_at is not null and (
       exists (select 1 from public.financial_transactions t where t.account_id = old.id and t.user_id = old.user_id and t.status = 'pending')
       or exists (select 1 from public.financial_recurring_rules r where r.account_id = old.id and r.user_id = old.user_id and r.is_active)
       or exists (select 1 from public.financial_recurring_occurrences o where o.account_id = old.id and o.user_id = old.user_id and o.status in ('scheduled', 'generated'))
       or exists (select 1 from public.credit_cards c where c.payment_account_id = old.id and c.user_id = old.user_id)
     ) then
    raise exception 'Resolva movimentações pendentes e recorrências, ou altere a conta de pagamento dos cartões vinculados, antes de arquivar esta conta.'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.guard_financial_account_opening_balance()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if (new.opening_balance is distinct from old.opening_balance
      or new.opening_balance_date is distinct from old.opening_balance_date)
     and exists (
       select 1 from public.financial_entries e
       where e.account_id = old.id and e.user_id = old.user_id
     ) then
    raise exception 'O saldo inicial não pode ser alterado após existirem lançamentos; registre um ajuste.'
      using errcode = '23514';
  end if;
  if new.currency is distinct from old.currency and (
       exists (select 1 from public.financial_entries e where e.account_id = old.id and e.user_id = old.user_id)
       or exists (select 1 from public.financial_transactions t where t.account_id = old.id and t.user_id = old.user_id)
       or exists (select 1 from public.credit_cards c where c.payment_account_id = old.id and c.user_id = old.user_id)
       or exists (select 1 from public.financial_recurring_occurrences o where o.account_id = old.id and o.user_id = old.user_id)
     ) then
    raise exception 'A moeda da conta não pode ser alterada após uso financeiro.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.handle_new_auth_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_display_name text;
begin
  v_display_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), '');

  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.initialize_note_row()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.created_at := pg_catalog.now();
  new.updated_at := new.created_at;
  new.version := 1;
  new.deleted_at := null;
  new.trash_expires_at := null;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_confirmed_financial_transaction_delete()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.status = 'confirmed' then
    raise exception 'Transação confirmada não pode ser excluída; registre uma operação compensatória.'
      using errcode = '23514';
  end if;
  return old;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_credit_card_invoice_payment_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  raise exception 'Pagamentos de fatura são registros históricos; correções devem utilizar operações compensatórias.'
    using errcode = '23514';
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_financial_entry_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  raise exception 'Lançamentos financeiros confirmados não podem ser editados ou excluídos; utilize uma operação compensatória.'
    using errcode = '23514';
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_goal_type_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.goal_type is distinct from old.goal_type then
    raise exception 'O tipo de uma meta não pode ser alterado depois da criação.'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_product_entitlement_map_change_after_sale()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_old_product_id uuid;
  v_new_product_id uuid;
begin
  if tg_op <> 'INSERT' then
    v_old_product_id := old.product_id;
  end if;
  if tg_op <> 'DELETE' then
    v_new_product_id := new.product_id;
  end if;

  if (v_old_product_id is not null and exists (
        select 1 from public.purchase_items pi where pi.product_id = v_old_product_id
      ))
     or (v_new_product_id is not null and exists (
        select 1 from public.purchase_items pi where pi.product_id = v_new_product_id
      )) then
    raise exception 'O mapa de direitos de um produto com pedidos não pode ser alterado; crie uma nova versão de produto.'
      using errcode = '23514';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.prevent_sold_product_type_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if (new.product_type is distinct from old.product_type
      or new.billing_interval is distinct from old.billing_interval)
     and exists (select 1 from public.purchase_items pi where pi.product_id = old.id) then
    raise exception 'Tipo e recorrência de um produto com pedidos não podem ser alterados; crie um novo SKU.'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.seed_default_financial_categories()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.financial_categories (user_id, name, category_type, icon, is_system)
  values
    (new.id, 'Salário', 'income', 'wallet', true),
    (new.id, 'Vendas e serviços', 'income', 'briefcase-business', true),
    (new.id, 'Rendimentos', 'income', 'trending-up', true),
    (new.id, 'Outras receitas', 'income', 'plus-circle', true),
    (new.id, 'Alimentação', 'expense', 'utensils', true),
    (new.id, 'Moradia', 'expense', 'house', true),
    (new.id, 'Transporte', 'expense', 'car', true),
    (new.id, 'Educação', 'expense', 'graduation-cap', true),
    (new.id, 'Saúde', 'expense', 'heart-pulse', true),
    (new.id, 'Lazer', 'expense', 'gamepad-2', true),
    (new.id, 'Contas e serviços', 'expense', 'receipt', true),
    (new.id, 'Outras despesas', 'expense', 'circle-help', true)
  on conflict do nothing;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.seed_default_notification_preferences()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.notification_preferences (user_id, notification_type)
  values
    (new.id, 'event_reminder'),
    (new.id, 'task_reminder'),
    (new.id, 'habit_reminder'),
    (new.id, 'goal_reminder'),
    (new.id, 'note_reminder'),
    (new.id, 'budget_alert'),
    (new.id, 'account_security'),
    (new.id, 'product_updates'),
    (new.id, 'system')
  on conflict (user_id, notification_type) do nothing;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.seed_default_planner_categories()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.planner_categories (user_id, scope, name, icon, is_system)
  values
    (new.id, 'calendar', 'Pessoal', 'user', true),
    (new.id, 'calendar', 'Trabalho', 'briefcase', true),
    (new.id, 'calendar', 'Estudos', 'graduation-cap', true),
    (new.id, 'calendar', 'Saúde', 'heart-pulse', true),
    (new.id, 'task', 'Pessoal', 'user', true),
    (new.id, 'task', 'Trabalho', 'briefcase', true),
    (new.id, 'task', 'Estudos', 'graduation-cap', true),
    (new.id, 'task', 'Saúde', 'heart-pulse', true),
    (new.id, 'task', 'Finanças', 'wallet', true),
    (new.id, 'habit', 'Pessoal', 'user', true),
    (new.id, 'habit', 'Estudos', 'graduation-cap', true),
    (new.id, 'habit', 'Saúde', 'heart-pulse', true),
    (new.id, 'goal', 'Pessoal', 'user', true),
    (new.id, 'goal', 'Estudos', 'graduation-cap', true),
    (new.id, 'goal', 'Trabalho', 'briefcase', true)
  on conflict do nothing;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.sync_financial_recurring_occurrence_status()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.status is distinct from old.status and new.status in ('confirmed', 'cancelled') then
    update public.financial_recurring_occurrences o
       set status = new.status
     where o.transaction_id = new.id
       and o.user_id = new.user_id
       and o.status = 'generated';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_budget()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_category_type text;
begin
  if new.category_id is not null then
    select c.category_type into v_category_type
    from public.financial_categories c
    where c.id = new.category_id and c.user_id = new.user_id and c.archived_at is null;

    if v_category_type is null or v_category_type not in ('expense', 'both') then
      raise exception 'Orçamentos só podem utilizar categorias de despesas.' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_credit_card_installment()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_type text;
  v_status text;
  v_count smallint;
  v_invoice_card uuid;
  v_invoice_status text;
  v_invoice_due_on date;
begin
  select t.transaction_type, t.status, t.installment_count
    into v_type, v_status, v_count
  from public.financial_transactions t
  where t.id = new.purchase_transaction_id and t.user_id = new.user_id
    and t.credit_card_id = new.card_id;

  if v_type is distinct from 'card_purchase' or v_status <> 'confirmed' then
    raise exception 'Parcela deve pertencer a uma compra de cartão confirmada.' using errcode = '23514';
  end if;
  if new.installment_count <> v_count then
    raise exception 'Quantidade de parcelas inconsistente com a compra.' using errcode = '23514';
  end if;

  if new.invoice_id is not null then
    select i.card_id, i.status, i.due_on into v_invoice_card, v_invoice_status, v_invoice_due_on
    from public.credit_card_invoices i
    where i.id = new.invoice_id and i.user_id = new.user_id;
    if v_invoice_card is distinct from new.card_id then
      raise exception 'A fatura deve pertencer ao mesmo cartão da compra.' using errcode = '23514';
    end if;
    if tg_op = 'INSERT' then
      if v_invoice_status is distinct from 'open' then
        raise exception 'Parcelas só podem ser vinculadas a faturas abertas.' using errcode = '23514';
      end if;
    elsif new.invoice_id is distinct from old.invoice_id and v_invoice_status is distinct from 'open' then
      raise exception 'Parcelas só podem ser vinculadas a faturas abertas.' using errcode = '23514';
    end if;
    if new.due_on <> v_invoice_due_on then
      raise exception 'O vencimento da parcela deve corresponder ao vencimento da fatura.' using errcode = '23514';
    end if;
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_credit_card_invoice_payment()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_tx_type text;
  v_tx_status text;
  v_tx_amount numeric(19,2);
  v_tx_account uuid;
  v_tx_date date;
  v_expected_account uuid;
  v_invoice_status text;
  v_invoice_total numeric(19,2);
  v_paid_before numeric(19,2);
begin
  select t.transaction_type, t.status, t.amount, t.account_id, t.transaction_date
    into v_tx_type, v_tx_status, v_tx_amount, v_tx_account, v_tx_date
  from public.financial_transactions t
  where t.id = new.transaction_id and t.user_id = new.user_id;

  if v_tx_type is distinct from 'card_payment' or v_tx_status is distinct from 'confirmed'
     or v_tx_amount <> new.amount or v_tx_date <> new.paid_on then
    raise exception 'Pagamento de fatura precisa estar associado a uma transação card_payment confirmada de mesmo valor.'
      using errcode = '23514';
  end if;

  select c.payment_account_id into v_expected_account
  from public.credit_cards c
  where c.id = new.card_id and c.user_id = new.user_id;

  if v_expected_account is null or v_tx_account <> v_expected_account then
    raise exception 'O pagamento deve sair da conta definida para pagamento deste cartão.'
      using errcode = '23514';
  end if;

  select i.status into v_invoice_status
  from public.credit_card_invoices i
  where i.id = new.invoice_id and i.user_id = new.user_id and i.card_id = new.card_id
  for update;

  if v_invoice_status is null or v_invoice_status = 'cancelled' then
    raise exception 'Fatura indisponível para pagamento.' using errcode = '23514';
  end if;

  select coalesce(sum(i.amount), 0) into v_invoice_total
  from public.credit_card_installments i
  where i.invoice_id = new.invoice_id and i.user_id = new.user_id;

  select coalesce(sum(p.amount), 0) into v_paid_before
  from public.credit_card_invoice_payments p
  where p.invoice_id = new.invoice_id and p.user_id = new.user_id
    and (tg_op = 'INSERT' or p.id <> new.id);

  if (v_paid_before + new.amount) > v_invoice_total then
    raise exception 'O pagamento não pode exceder o saldo da fatura.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_credit_card_payment_account()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_card_currency char(3);
  v_account_currency char(3);
begin
  if new.payment_account_id is null then
    return new;
  end if;

  v_card_currency := new.currency;
  select a.currency into v_account_currency
  from public.financial_accounts a where a.id = new.payment_account_id and a.user_id = new.user_id and a.archived_at is null;

  if v_card_currency is distinct from v_account_currency then
    raise exception 'Cartão e conta de pagamento devem utilizar a mesma moeda.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_entitlement_source()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_purchase_user_id uuid;
  v_purchase_status text;
  v_product_id uuid;
  v_subscription_user_id uuid;
  v_subscription_status text;
begin
  if new.purchase_item_id is not null then
    select pu.user_id, pu.status, pi.product_id
      into v_purchase_user_id, v_purchase_status, v_product_id
    from public.purchase_items pi
    join public.purchases pu on pu.id = pi.purchase_id
    where pi.id = new.purchase_item_id;

    if not found or v_purchase_user_id is null or v_purchase_user_id is distinct from new.user_id then
      raise exception 'A compra de origem não pertence à conta deste direito de acesso.'
        using errcode = '23514';
    end if;

    if v_purchase_status <> 'paid' then
      raise exception 'Direitos de compra só podem ser concedidos a partir de um pedido integralmente pago.'
        using errcode = '23514';
    end if;

    if not exists (
      select 1 from public.product_entitlement_items pei
      where pei.product_id = v_product_id
        and pei.resource_type = new.resource_type
        and pei.theme_id is not distinct from new.theme_id
    ) then
      raise exception 'O item comprado não concede o recurso solicitado.' using errcode = '23514';
    end if;
  else
    select s.user_id, s.status, s.product_id
      into v_subscription_user_id, v_subscription_status, v_product_id
    from public.subscriptions s
    where s.id = new.subscription_id;

    if not found or v_subscription_user_id is null
       or v_subscription_user_id is distinct from new.user_id then
      raise exception 'A assinatura de origem não pertence à conta deste direito de acesso.'
        using errcode = '23514';
    end if;

    if v_subscription_status not in ('active', 'grace_period', 'cancel_scheduled') then
      raise exception 'A assinatura não está em situação que permita conceder acesso.'
        using errcode = '23514';
    end if;

    if new.resource_type <> 'finance_connected' or not exists (
      select 1 from public.product_entitlement_items pei
      where pei.product_id = v_product_id
        and pei.resource_type = 'finance_connected'
        and pei.theme_id is null
    ) then
      raise exception 'O plano da assinatura não concede o recurso solicitado.' using errcode = '23514';
    end if;
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_category_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.archived_at is null and new.archived_at is not null and (
       exists (select 1 from public.financial_recurring_rules r where r.category_id = old.id and r.user_id = old.user_id and r.is_active)
       or exists (select 1 from public.financial_recurring_occurrences o where o.category_id = old.id and o.user_id = old.user_id and o.status in ('scheduled', 'generated'))
     ) then
    raise exception 'Resolva ou cancele recorrências pendentes antes de arquivar esta categoria.'
      using errcode = '23514';
  end if;

  if old.category_type is distinct from new.category_type then
    if exists (
      select 1 from public.financial_transactions t
      where t.category_id = old.id and t.user_id = old.user_id and t.deleted_at is null
        and ((t.transaction_type = 'income' and new.category_type not in ('income', 'both'))
          or (t.transaction_type in ('expense', 'card_purchase', 'refund') and new.category_type not in ('expense', 'both')))
    ) or exists (
      select 1 from public.financial_recurring_rules r
      where r.category_id = old.id and r.user_id = old.user_id
        and ((r.transaction_type = 'income' and new.category_type not in ('income', 'both'))
          or (r.transaction_type = 'expense' and new.category_type not in ('expense', 'both')))
    ) or exists (
      select 1 from public.financial_recurring_occurrences o
      where o.category_id = old.id and o.user_id = old.user_id and o.status in ('scheduled', 'generated')
        and ((o.transaction_type = 'income' and new.category_type not in ('income', 'both'))
          or (o.transaction_type = 'expense' and new.category_type not in ('expense', 'both')))
    ) or exists (
      select 1 from public.budgets b
      where b.category_id = old.id and b.user_id = old.user_id
        and new.category_type not in ('expense', 'both')
    ) then
      raise exception 'Não é possível alterar o tipo da categoria enquanto existirem transações incompatíveis.'
        using errcode = '23514';
    end if;
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_entry()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_type text;
  v_status text;
  v_account_id uuid;
  v_currency char(3);
  v_opening_date date;
  v_tx_currency char(3);
  v_tx_date date;
begin
  select t.transaction_type, t.status, t.account_id, t.currency, t.transaction_date
    into v_type, v_status, v_account_id, v_tx_currency, v_tx_date
  from public.financial_transactions t
  where t.id = new.transaction_id and t.user_id = new.user_id;

  if v_type is null or v_status <> 'confirmed' then
    raise exception 'Lançamentos só podem ser criados para transações confirmadas.' using errcode = '23514';
  end if;

  select a.currency, a.opening_balance_date into v_currency, v_opening_date
  from public.financial_accounts a
  where a.id = new.account_id and a.user_id = new.user_id and a.archived_at is null;

  if v_currency is null or v_currency <> v_tx_currency then
    raise exception 'A moeda da conta deve corresponder à moeda da transação.' using errcode = '23514';
  end if;
  if new.effective_date <> v_tx_date or new.effective_date < v_opening_date then
    raise exception 'A data do lançamento deve corresponder à transação e não pode ser anterior ao saldo inicial.' using errcode = '23514';
  end if;

  if v_type in ('income', 'refund') then
    if new.entry_role <> 'primary' or new.account_id <> v_account_id or new.signed_amount <= 0 then
      raise exception 'Lançamento inválido para receita ou reembolso.' using errcode = '23514';
    end if;
  elsif v_type in ('expense', 'card_payment') then
    if new.entry_role <> 'primary' or new.account_id <> v_account_id or new.signed_amount >= 0 then
      raise exception 'Lançamento inválido para despesa ou pagamento de fatura.' using errcode = '23514';
    end if;
  elsif v_type = 'transfer' then
    if not ((new.entry_role = 'transfer_out' and new.signed_amount < 0)
         or (new.entry_role = 'transfer_in' and new.signed_amount > 0)) then
      raise exception 'Lançamento de transferência inválido.' using errcode = '23514';
    end if;
  elsif v_type = 'adjustment' then
    if new.entry_role <> 'primary' then
      raise exception 'Ajuste deve utilizar o papel primary.' using errcode = '23514';
    end if;
  else
    raise exception 'Compra no cartão não gera lançamento em conta de dinheiro.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_goal_links()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
  v_transaction_type text;
  v_status text;
  v_destination_amount numeric(19,2);
  v_source_is_configured boolean;
  v_goal_unit text;
  v_tx_currency char(3);
begin
  select g.goal_type, g.unit into v_goal_type, v_goal_unit
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;

  if v_goal_type is distinct from 'numeric' then
    raise exception 'Metas financeiras precisam ser metas numéricas.' using errcode = '23514';
  end if;

  select t.transaction_type, t.status, t.currency
    into v_transaction_type, v_status, v_tx_currency
  from public.financial_transactions t
  where t.id = new.transaction_id and t.user_id = new.user_id;

  if v_transaction_type is distinct from 'transfer' or v_status is distinct from 'confirmed' then
    raise exception 'Contribuições financeiras devem estar associadas a transferências confirmadas.'
      using errcode = '23514';
  end if;
  if pg_catalog.upper(pg_catalog.btrim(coalesce(v_goal_unit, ''))) <> v_tx_currency then
    raise exception 'A unidade da meta financeira deve corresponder à moeda da transferência.'
      using errcode = '23514';
  end if;

  select e.signed_amount into v_destination_amount
  from public.financial_entries e
  where e.transaction_id = new.transaction_id
    and e.user_id = new.user_id
    and e.account_id = new.account_id
    and e.entry_role = 'transfer_in';

  if v_destination_amount is null or new.contribution_amount > v_destination_amount then
    raise exception 'A contribuição deve corresponder a uma conta de destino da transferência e não pode exceder seu valor.'
      using errcode = '23514';
  end if;

  select exists (
    select 1 from public.goal_financial_sources s
    where s.goal_id = new.goal_id and s.user_id = new.user_id
      and s.account_id = new.account_id and s.contribution_method = 'contributions'
  ) into v_source_is_configured;

  if not v_source_is_configured then
    raise exception 'A conta de destino precisa estar configurada como fonte de contribuições desta meta.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_recurring_occurrence()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_rule_type text;
  v_rule_description text;
  v_rule_amount numeric(19,2);
  v_rule_currency char(3);
  v_rule_account_id uuid;
  v_rule_category_id uuid;
  v_rule_starts_on date;
  v_rule_ends_on date;
  v_tx_type text;
  v_tx_status text;
  v_tx_amount numeric(19,2);
  v_tx_currency char(3);
  v_tx_account_id uuid;
  v_tx_category_id uuid;
  v_tx_description text;
  v_tx_date date;
  v_snapshot_account_currency char(3);
  v_snapshot_category_type text;
begin
  if tg_op = 'INSERT' then
    select r.transaction_type, r.description, r.amount, r.currency, r.account_id,
           r.category_id, r.starts_on, r.ends_on
      into v_rule_type, v_rule_description, v_rule_amount, v_rule_currency,
           v_rule_account_id, v_rule_category_id, v_rule_starts_on, v_rule_ends_on
    from public.financial_recurring_rules r
    where r.id = new.recurring_rule_id and r.user_id = new.user_id;

    if not found then
      raise exception 'Regra de recorrência não encontrada para esta conta.' using errcode = '23503';
    end if;
    if new.scheduled_on < v_rule_starts_on
       or (v_rule_ends_on is not null and new.scheduled_on > v_rule_ends_on) then
      raise exception 'Data da ocorrência está fora do período da regra.' using errcode = '23514';
    end if;

    new.transaction_type := v_rule_type;
    new.description := v_rule_description;
    new.amount := v_rule_amount;
    new.currency := v_rule_currency;
    new.account_id := v_rule_account_id;
    new.category_id := v_rule_category_id;
  elsif old.transaction_id is not null and (
       new.user_id is distinct from old.user_id
       or new.recurring_rule_id is distinct from old.recurring_rule_id
       or new.occurrence_key is distinct from old.occurrence_key
       or new.transaction_id is distinct from old.transaction_id
       or new.scheduled_on is distinct from old.scheduled_on
       or new.transaction_type is distinct from old.transaction_type
       or new.description is distinct from old.description
       or new.amount is distinct from old.amount
       or new.currency is distinct from old.currency
       or new.account_id is distinct from old.account_id
       or new.category_id is distinct from old.category_id
     ) then
    raise exception 'Uma ocorrência vinculada a transação preserva seu snapshot financeiro.'
      using errcode = '23514';
  end if;

  select a.currency into v_snapshot_account_currency
  from public.financial_accounts a
  where a.id = new.account_id and a.user_id = new.user_id and a.archived_at is null;
  if v_snapshot_account_currency is null or v_snapshot_account_currency <> new.currency then
    raise exception 'Conta da ocorrência recorrente está indisponível ou possui moeda incompatível.'
      using errcode = '23514';
  end if;

  select c.category_type into v_snapshot_category_type
  from public.financial_categories c
  where c.id = new.category_id and c.user_id = new.user_id and c.archived_at is null;
  if v_snapshot_category_type is null
     or (new.transaction_type = 'income' and v_snapshot_category_type not in ('income', 'both'))
     or (new.transaction_type = 'expense' and v_snapshot_category_type not in ('expense', 'both')) then
    raise exception 'Categoria do snapshot recorrente está indisponível ou é incompatível.'
      using errcode = '23514';
  end if;

  if new.transaction_id is null then
    if new.status not in ('scheduled', 'skipped', 'cancelled') then
      raise exception 'Esta situação de ocorrência exige uma transação vinculada.' using errcode = '23514';
    end if;
    return new;
  end if;

  select t.transaction_type, t.status, t.amount, t.currency, t.account_id,
         t.category_id, t.description, t.transaction_date
    into v_tx_type, v_tx_status, v_tx_amount, v_tx_currency,
         v_tx_account_id, v_tx_category_id, v_tx_description, v_tx_date
  from public.financial_transactions t
  where t.id = new.transaction_id and t.user_id = new.user_id;

  if v_tx_type is distinct from new.transaction_type
     or v_tx_amount is distinct from new.amount
     or v_tx_currency is distinct from new.currency
     or v_tx_account_id is distinct from new.account_id
     or v_tx_category_id is distinct from new.category_id
     or v_tx_description is distinct from new.description
     or v_tx_date is distinct from new.scheduled_on then
    raise exception 'A transação gerada deve corresponder ao snapshot e à data da ocorrência.'
      using errcode = '23514';
  end if;
  if (new.status = 'generated' and v_tx_status is distinct from 'pending')
     or (new.status = 'confirmed' and v_tx_status is distinct from 'confirmed')
     or (new.status = 'cancelled' and v_tx_status is distinct from 'cancelled')
     or new.status in ('scheduled', 'skipped') then
    raise exception 'A situação da ocorrência deve corresponder à situação da transação.'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_recurring_rule()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_account_currency char(3);
  v_category_type text;
begin
  select a.currency into v_account_currency
  from public.financial_accounts a
  where a.id = new.account_id and a.user_id = new.user_id and a.archived_at is null;

  if v_account_currency is null or v_account_currency <> new.currency then
    raise exception 'A moeda da regra recorrente deve corresponder à conta.' using errcode = '23514';
  end if;

  select c.category_type into v_category_type
  from public.financial_categories c
  where c.id = new.category_id and c.user_id = new.user_id and c.archived_at is null;

  if v_category_type is null
     or (new.transaction_type = 'income' and v_category_type not in ('income', 'both'))
     or (new.transaction_type = 'expense' and v_category_type not in ('expense', 'both')) then
    raise exception 'Categoria incompatível com a regra financeira recorrente.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_financial_transaction()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_category_type text;
  v_account_currency char(3);
  v_card_currency char(3);
  v_original_type text;
  v_original_status text;
  v_original_amount numeric(19,2);
  v_original_date date;
  v_original_account_id uuid;
  v_refunded_amount numeric(19,2);
begin
  if new.category_id is not null then
    select c.category_type into v_category_type
    from public.financial_categories c
    where c.id = new.category_id and c.user_id = new.user_id and c.archived_at is null;

    if v_category_type is null then
      raise exception 'Categoria financeira indisponível para esta conta.' using errcode = '23503';
    end if;

    if new.transaction_type = 'income' and v_category_type not in ('income', 'both') then
      raise exception 'A categoria selecionada não permite receitas.' using errcode = '23514';
    end if;

    if new.transaction_type in ('expense', 'card_purchase', 'refund')
       and v_category_type not in ('expense', 'both') then
      raise exception 'A categoria selecionada não permite despesas ou reembolsos.' using errcode = '23514';
    end if;
  end if;

  if new.account_id is not null then
    select a.currency into v_account_currency
    from public.financial_accounts a
    where a.id = new.account_id and a.user_id = new.user_id and a.archived_at is null;

    if v_account_currency is null or v_account_currency <> new.currency then
      raise exception 'Conta financeira indisponível ou moeda incompatível.' using errcode = '23514';
    end if;
  end if;

  if new.credit_card_id is not null then
    select c.currency into v_card_currency
    from public.credit_cards c
    where c.id = new.credit_card_id and c.user_id = new.user_id and c.archived_at is null;

    if v_card_currency is null or v_card_currency <> new.currency then
      raise exception 'Cartão indisponível ou moeda incompatível.' using errcode = '23514';
    end if;
  end if;

  if new.transaction_type = 'refund' then
    select t.transaction_type, t.status, t.amount, t.transaction_date, t.account_id
      into v_original_type, v_original_status, v_original_amount, v_original_date, v_original_account_id
    from public.financial_transactions t
    where t.id = new.related_transaction_id and t.user_id = new.user_id
    for update;

    if v_original_type is distinct from 'expense' or v_original_status is distinct from 'confirmed' then
      raise exception 'O reembolso precisa estar ligado a uma despesa confirmada.'
        using errcode = '23514';
    end if;

    if new.account_id is distinct from v_original_account_id then
      raise exception 'O reembolso deve retornar à mesma conta utilizada na despesa original.'
        using errcode = '23514';
    end if;

    if new.currency <> (select t.currency from public.financial_transactions t
                         where t.id = new.related_transaction_id and t.user_id = new.user_id) then
      raise exception 'A moeda do reembolso deve corresponder à despesa original.' using errcode = '23514';
    end if;
    if new.transaction_date < v_original_date then
      raise exception 'A data do reembolso não pode ser anterior à despesa original.' using errcode = '23514';
    end if;

    select coalesce(pg_catalog.sum(t.amount), 0) into v_refunded_amount
    from public.financial_transactions t
    where t.related_transaction_id = new.related_transaction_id
      and t.user_id = new.user_id
      and t.transaction_type = 'refund'
      and t.status = 'confirmed'
      and (tg_op = 'INSERT' or t.id <> new.id);

    if new.status = 'confirmed' and (v_refunded_amount + new.amount) > v_original_amount then
      raise exception 'O total de reembolsos não pode exceder a despesa original.' using errcode = '23514';
    end if;
  end if;

  if new.transaction_type = 'card_purchase'
     and new.installment_count > 1
     and (new.amount * 100) < new.installment_count then
    raise exception 'O valor da compra não comporta a quantidade de parcelas em centavos.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_goal_financial_source()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
  v_goal_unit text;
  v_account_currency char(3);
begin
  select g.goal_type, g.unit into v_goal_type, v_goal_unit
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;
  if v_goal_type is distinct from 'numeric' then
    raise exception 'Fontes financeiras só podem ser vinculadas a metas numéricas.' using errcode = '23514';
  end if;
  select a.currency into v_account_currency
  from public.financial_accounts a
  where a.id = new.account_id and a.user_id = new.user_id and a.archived_at is null;
  if v_account_currency is null then
    raise exception 'A conta vinculada à meta precisa estar ativa.' using errcode = '23514';
  end if;
  if pg_catalog.upper(pg_catalog.btrim(coalesce(v_goal_unit, ''))) <> v_account_currency then
    raise exception 'A unidade da meta deve corresponder à moeda da conta vinculada.' using errcode = '23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_goal_habit_link_type()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
begin
  select g.goal_type into v_goal_type
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;

  if v_goal_type is distinct from 'numeric' then
    raise exception 'Vínculos de hábitos exigem uma meta numérica.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_goal_milestone_type()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
begin
  select g.goal_type into v_goal_type
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;

  if v_goal_type is distinct from 'milestones' then
    raise exception 'Etapas só podem ser adicionadas a metas do tipo milestones.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_goal_progress_entry()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
  v_expected numeric(19,4);
begin
  select g.goal_type into v_goal_type
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;

  if v_goal_type is distinct from 'numeric' then
    raise exception 'Lançamentos numéricos só podem ser associados a metas numéricas.'
      using errcode = '23514';
  end if;

  if new.source_type = 'task' then
    select l.numeric_contribution into v_expected
    from public.goal_task_links l
    where l.goal_id = new.goal_id
      and l.task_id = new.source_task_id
      and l.user_id = new.user_id
      and l.contribution_type = 'numeric'
      and l.is_active;

    if v_expected is null or new.direction <> 'increase' or new.amount <> v_expected then
      raise exception 'Contribuição de tarefa inválida ou sem vínculo numérico ativo.'
        using errcode = '23514';
    end if;
  elsif new.source_type = 'habit_checkin' then
    select l.contribution_value into v_expected
    from public.goal_habit_links l
    join public.habit_checkins h
      on h.habit_id = l.habit_id and h.id = new.source_habit_checkin_id and h.user_id = l.user_id
    where l.goal_id = new.goal_id
      and l.user_id = new.user_id
      and l.is_active
      and h.voided_at is null;

    if v_expected is null or new.direction <> 'increase' or new.amount <> v_expected then
      raise exception 'Contribuição de hábito inválida ou sem vínculo ativo.'
        using errcode = '23514';
    end if;
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_goal_task_link_type()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_goal_type text;
begin
  select g.goal_type into v_goal_type
  from public.goals g
  where g.id = new.goal_id and g.user_id = new.user_id;

  if new.contribution_type = 'milestone' and v_goal_type is distinct from 'milestones' then
    raise exception 'Vínculos de etapa exigem uma meta do tipo milestones.'
      using errcode = '23514';
  end if;

  if new.contribution_type = 'numeric' and v_goal_type is distinct from 'numeric' then
    raise exception 'Contribuições numéricas exigem uma meta do tipo numeric.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_habit_checkin_schedule()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_from date;
  v_until date;
begin
  select s.effective_from, s.effective_until
    into v_from, v_until
  from public.habit_schedule_versions s
  where s.id = new.schedule_version_id
    and s.habit_id = new.habit_id
    and s.user_id = new.user_id;

  if not found then
    raise exception 'Versão de frequência não encontrada para este hábito.'
      using errcode = '23503';
  end if;

  if new.performed_on < v_from or (v_until is not null and new.performed_on > v_until) then
    raise exception 'A data da realização está fora da vigência da frequência selecionada.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_note_folder_hierarchy()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_parent_depth integer := 0;
  v_descendant_depth integer := 0;
  v_cycle_found boolean := false;
begin
  if new.parent_id is not null then
    with recursive ancestors(id, parent_id, depth) as (
      select f.id, f.parent_id, 1
      from public.note_folders f
      where f.id = new.parent_id and f.user_id = new.user_id
      union all
      select parent.id, parent.parent_id, a.depth + 1
      from public.note_folders parent
      join ancestors a on parent.id = a.parent_id
      where parent.user_id = new.user_id
    )
    select coalesce(pg_catalog.max(depth), 0),
           coalesce(pg_catalog.bool_or(id = new.id), false)
      into v_parent_depth, v_cycle_found
    from ancestors;

    if v_parent_depth = 0 then
      raise exception 'A pasta superior não foi encontrada para este usuário.'
        using errcode = '23503';
    end if;

    if v_cycle_found then
      raise exception 'A operação criaria um ciclo na hierarquia de pastas.'
        using errcode = '23514';
    end if;
  end if;

  if tg_op = 'UPDATE' then
    with recursive descendants(id, depth) as (
      select f.id, 0
      from public.note_folders f
      where f.id = new.id and f.user_id = new.user_id
      union all
      select child.id, d.depth + 1
      from public.note_folders child
      join descendants d on child.parent_id = d.id
      where child.user_id = new.user_id
    )
    select coalesce(pg_catalog.max(depth), 0)
      into v_descendant_depth
    from descendants;
  end if;

  if (v_parent_depth + 1 + v_descendant_depth) > 4 then
    raise exception 'A hierarquia de pastas pode ter no máximo quatro níveis.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_product_entitlement_item()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_product_type text;
begin
  select p.product_type into v_product_type
  from public.products p
  where p.id = new.product_id;

  if not found then
    raise exception 'Produto não encontrado para o direito de acesso.' using errcode = '23503';
  end if;

  if (v_product_type = 'planner' and new.resource_type not in ('planner_access', 'theme'))
     or (v_product_type in ('theme', 'theme_bundle') and new.resource_type <> 'theme')
     or (v_product_type = 'subscription' and new.resource_type <> 'finance_connected') then
    raise exception 'O recurso concedido é incompatível com o tipo de produto.' using errcode = '23514';
  end if;

  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.validate_push_subscription_device()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not exists (
    select 1 from public.user_devices d
    where d.id = new.device_id and d.user_id = new.user_id and d.revoked_at is null
  ) then
    raise exception 'Push subscription exige um dispositivo ativo do mesmo usuário.'
      using errcode = '23514';
  end if;
  return new;
end;
$function$
;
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
$function$
;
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
$function$
;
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
$function$
;
CREATE OR REPLACE FUNCTION public.claim_paid_planner_purchases_for_current_user()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_email_confirmed_at timestamptz;
  v_purchase_ids uuid[];
  v_claimed_count integer;
begin
  if v_user_id is null then
    raise exception 'Autenticação necessária.' using errcode = '28000';
  end if;

  select pg_catalog.lower(u.email), u.email_confirmed_at
    into v_email, v_email_confirmed_at
  from auth.users u
  where u.id = v_user_id
  for share;

  if v_email is null or v_email_confirmed_at is null then
    raise exception 'Confirme o e-mail antes de resgatar sua compra.' using errcode = '42501';
  end if;

  with claimed as (
    update public.purchases p
      set user_id = v_user_id,
          updated_at = pg_catalog.now()
    where p.user_id is null
      and p.provider = 'mercado_pago'
      and p.status = 'paid'
      and pg_catalog.lower(p.buyer_email) = v_email
    returning p.id
  )
  select coalesce(pg_catalog.array_agg(c.id), array[]::uuid[])
    into v_purchase_ids
  from claimed c;

  v_claimed_count := pg_catalog.cardinality(v_purchase_ids);
  if v_claimed_count = 0 then
    return 0;
  end if;

  update public.payment_attempts pa
    set user_id = v_user_id,
        updated_at = pg_catalog.now()
  where pa.purchase_id = any(v_purchase_ids)
    and pa.user_id is null;

  update public.entitlements e
    set user_id = v_user_id
  where e.user_id is null
    and e.purchase_item_id in (
      select pi.id from public.purchase_items pi
      where pi.purchase_id = any(v_purchase_ids)
    );

  insert into public.entitlements (
    user_id, resource_type, theme_id, purchase_item_id, status
  )
  select v_user_id, pei.resource_type, pei.theme_id, pi.id, 'active'
  from public.purchase_items pi
  join public.product_entitlement_items pei on pei.product_id = pi.product_id
  where pi.purchase_id = any(v_purchase_ids)
    and not exists (
      select 1 from public.entitlements e
      where e.purchase_item_id = pi.id
        and e.resource_type = pei.resource_type
        and e.theme_id is not distinct from pei.theme_id
    );

  return v_claimed_count;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.consume_guest_checkout_attempt(p_email_hash text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_attempt_count integer;
begin
  if p_email_hash is null or p_email_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Identificador de e-mail inválido.' using errcode = '22023';
  end if;

  insert into public.checkout_email_rate_limits (email_hash, window_started_at, attempt_count, updated_at)
  values (p_email_hash, pg_catalog.now(), 1, pg_catalog.now())
  on conflict (email_hash) do update
  set window_started_at = case
        when public.checkout_email_rate_limits.window_started_at < pg_catalog.now() - interval '1 hour'
          then pg_catalog.now()
        else public.checkout_email_rate_limits.window_started_at
      end,
      attempt_count = case
        when public.checkout_email_rate_limits.window_started_at < pg_catalog.now() - interval '1 hour'
          then 1
        else public.checkout_email_rate_limits.attempt_count + 1
      end,
      updated_at = pg_catalog.now()
  returning attempt_count into v_attempt_count;

  return v_attempt_count <= 3;
end;
$function$
;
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
$function$
;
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
$function$
;
CREATE OR REPLACE FUNCTION public.process_mercadopago_order_event(p_event_id text, p_event_type text, p_payload_hash text, p_order_id text, p_payment_id text, p_order_status text, p_payment_status text, p_total_amount numeric, p_payment_amount numeric, p_country_code text, p_payment_method_id text, p_payment_method_type text, p_external_reference text, p_live_mode boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_purchase public.purchases%rowtype;
  v_attempt public.payment_attempts%rowtype;
  v_event_id uuid;
  v_existing_event_status text;
  v_order_status text := coalesce(p_order_status, '');
  v_payment_status text := coalesce(p_payment_status, '');
  v_attempt_status text;
  v_purchase_status text;
  v_has_payment boolean := p_payment_id is not null;
begin
  if nullif(pg_catalog.btrim(p_event_id), '') is null
     or nullif(pg_catalog.btrim(p_order_id), '') is null
     or nullif(pg_catalog.btrim(p_external_reference), '') is null
     or nullif(pg_catalog.btrim(p_payload_hash), '') is null then
    raise exception 'Dados obrigatórios do evento de order ausentes.' using errcode = '22023';
  end if;

  if p_live_mode is distinct from false then
    raise exception 'Esta integração aceita somente orders de teste.' using errcode = '22023';
  end if;

  select pu.*
    into v_purchase
  from public.purchases pu
  where pu.id::text = p_external_reference
    and pu.provider = 'mercado_pago'
    and pu.provider_order_id = p_order_id
  for update;

  if not found then
    raise exception 'A order não corresponde a uma compra conhecida.' using errcode = 'P0002';
  end if;

  select pa.*
    into v_attempt
  from public.payment_attempts pa
  where pa.purchase_id = v_purchase.id
    and pa.provider = 'mercado_pago'
  order by pa.created_at desc
  limit 1
  for update;

  if not found
     or v_purchase.user_id is distinct from v_attempt.user_id
     or p_country_code is distinct from 'BRA'
     or p_total_amount is distinct from v_purchase.total_amount then
    raise exception 'País ou valor da order não correspondem à compra.' using errcode = '23514';
  end if;

  if v_has_payment then
    if p_payment_method_id is distinct from 'pix'
       or p_payment_method_type is distinct from 'bank_transfer'
       or p_payment_amount is distinct from v_attempt.amount
       or p_payment_amount is distinct from v_purchase.total_amount
       or (v_attempt.provider_payment_id is not null
           and v_attempt.provider_payment_id is distinct from p_payment_id) then
      raise exception 'O pagamento não corresponde ao Pix esperado para esta compra.' using errcode = '23514';
    end if;

    update public.payment_attempts
      set provider_payment_id = p_payment_id,
          updated_at = pg_catalog.now()
    where id = v_attempt.id
      and provider_payment_id is null;
  elsif v_order_status not in ('failed', 'canceled', 'cancelled', 'expired') then
    raise exception 'A order não contém uma transação Pix identificável.' using errcode = '23514';
  end if;

  insert into public.payment_events (
    provider, provider_event_id, event_type, payload_hash, processing_status
  )
  values (
    'mercado_pago',
    p_event_id,
    coalesce(p_event_type, 'order'),
    p_payload_hash,
    'processing'
  )
  on conflict (provider, provider_event_id) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select pe.id, pe.processing_status
      into v_event_id, v_existing_event_status
    from public.payment_events pe
    where pe.provider = 'mercado_pago'
      and pe.provider_event_id = p_event_id
    for update;

    if v_existing_event_status = 'processed' then
      return 'duplicate';
    end if;

    update public.payment_events
      set processing_status = 'processing',
          event_type = coalesce(p_event_type, 'order'),
          payload_hash = p_payload_hash,
          failure_code = null
    where id = v_event_id;
  end if;

  if v_order_status = 'processed' and v_payment_status = 'processed' then
    if v_purchase.status in ('cancelled', 'refunded', 'chargeback', 'disputed') then
      update public.payment_events
        set processing_status = 'ignored',
            processed_at = pg_catalog.now(),
            failure_code = 'stale_approval_after_terminal_state'
      where id = v_event_id;
      return 'ignored_stale';
    end if;

    update public.payment_attempts
      set status = 'settled',
          authorized_at = coalesce(authorized_at, pg_catalog.now()),
          settled_at = coalesce(settled_at, pg_catalog.now()),
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'paid',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'active',
          starts_at = pg_catalog.now(),
          revoked_at = null,
          revocation_reason = null
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    );

    insert into public.entitlements (
      user_id, resource_type, theme_id, purchase_item_id, status
    )
    select
      v_purchase.user_id,
      pei.resource_type,
      pei.theme_id,
      pi.id,
      'active'
    from public.purchase_items pi
    join public.product_entitlement_items pei
      on pei.product_id = pi.product_id
    where pi.purchase_id = v_purchase.id
    on conflict do nothing;

    v_attempt_status := 'settled';
    v_purchase_status := 'paid';

  elsif v_order_status = 'refunded' or v_payment_status = 'refunded' then
    update public.payment_attempts
      set status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'mercado_pago_refunded'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'refunded';
    v_purchase_status := 'refunded';

  elsif v_order_status = 'charged_back' or v_payment_status = 'charged_back' then
    update public.payment_attempts
      set status = 'chargeback',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'chargeback',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'mercado_pago_chargeback'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'chargeback';
    v_purchase_status := 'chargeback';

  elsif v_order_status = 'in_mediation' or v_payment_status = 'in_mediation' then
    update public.payment_attempts
      set status = 'disputed',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'disputed',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'mercado_pago_dispute'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'disputed';
    v_purchase_status := 'disputed';

  elsif v_order_status = 'failed' or v_payment_status = 'failed' then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = 'failed',
            failed_at = pg_catalog.now(),
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'cancelled',
            updated_at = pg_catalog.now()
        where id = v_purchase.id;
    end if;
    v_attempt_status := 'failed';
    v_purchase_status := v_purchase.status;

  elsif v_order_status in ('canceled', 'cancelled', 'expired')
        or v_payment_status in ('canceled', 'cancelled', 'expired') then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = 'cancelled',
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'cancelled',
            updated_at = pg_catalog.now()
      where id = v_purchase.id;
    end if;
    v_attempt_status := 'cancelled';
    v_purchase_status := v_purchase.status;

  elsif v_order_status in ('created', 'processing', 'action_required')
        or v_payment_status in ('created', 'processing', 'action_required') then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = 'pending',
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'pending',
            updated_at = pg_catalog.now()
      where id = v_purchase.id;
    end if;
    v_attempt_status := 'pending';
    v_purchase_status := v_purchase.status;

  else
    update public.payment_events
      set processing_status = 'ignored',
          processed_at = pg_catalog.now(),
          failure_code = 'unsupported_order_status'
    where id = v_event_id;
    return 'ignored_status';
  end if;

  update public.payment_events
    set processing_status = 'processed',
        processed_at = pg_catalog.now(),
        failure_code = null
  where id = v_event_id;

  return v_purchase_status || ':' || v_attempt_status;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.process_mercadopago_payment_event(p_event_id text, p_event_type text, p_payload_hash text, p_payment_id text, p_payment_status text, p_transaction_amount numeric, p_currency text, p_payment_method_id text, p_external_reference text, p_payer_email text, p_live_mode boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_attempt public.payment_attempts%rowtype;
  v_purchase public.purchases%rowtype;
  v_event_id uuid;
  v_existing_event_status text;
  v_attempt_status text;
  v_purchase_status text;
begin
  if nullif(pg_catalog.btrim(p_event_id), '') is null
     or nullif(pg_catalog.btrim(p_payment_id), '') is null
     or nullif(pg_catalog.btrim(p_external_reference), '') is null
     or nullif(pg_catalog.btrim(p_payload_hash), '') is null then
    raise exception 'Dados obrigatórios do evento de pagamento ausentes.' using errcode = '22023';
  end if;

  if p_live_mode is distinct from false then
    raise exception 'Esta integração aceita somente pagamentos de teste.' using errcode = '22023';
  end if;

  select pa.*
    into v_attempt
  from public.payment_attempts pa
  where pa.provider = 'mercado_pago'
    and pa.provider_payment_id = p_payment_id
  for update;

  if not found then
    raise exception 'Tentativa de pagamento não encontrada para o pagamento informado.' using errcode = 'P0002';
  end if;

  select pu.*
    into v_purchase
  from public.purchases pu
  where pu.id = v_attempt.purchase_id
  for update;

  if not found
     or v_purchase.provider <> 'mercado_pago'
     or v_purchase.user_id is distinct from v_attempt.user_id
     or p_external_reference <> v_purchase.id::text then
    raise exception 'A referência do pagamento não corresponde à compra.' using errcode = '23514';
  end if;

  if p_payment_method_id is distinct from 'pix'
     or p_currency is distinct from v_purchase.currency
     or p_currency is distinct from 'BRL'
     or p_transaction_amount is distinct from v_attempt.amount
     or p_transaction_amount is distinct from v_purchase.total_amount
     or p_payer_email is null
     or pg_catalog.lower(p_payer_email) is distinct from pg_catalog.lower(v_purchase.buyer_email) then
    raise exception 'Valor, moeda, método ou pagador do pagamento não correspondem à compra.' using errcode = '23514';
  end if;

  insert into public.payment_events (
    provider, provider_event_id, event_type, payload_hash, processing_status
  )
  values (
    'mercado_pago',
    p_event_id,
    coalesce(p_event_type, 'payment'),
    p_payload_hash,
    'processing'
  )
  on conflict (provider, provider_event_id) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select pe.id, pe.processing_status
      into v_event_id, v_existing_event_status
    from public.payment_events pe
    where pe.provider = 'mercado_pago'
      and pe.provider_event_id = p_event_id
    for update;

    if v_existing_event_status = 'processed' then
      return 'duplicate';
    end if;

    update public.payment_events
      set processing_status = 'processing',
          event_type = coalesce(p_event_type, 'payment'),
          payload_hash = p_payload_hash,
          failure_code = null
    where id = v_event_id;
  end if;

  case p_payment_status
    when 'approved' then
      if v_purchase.status in ('cancelled', 'refunded', 'chargeback') then
        update public.payment_events
          set processing_status = 'ignored',
              processed_at = pg_catalog.now(),
              failure_code = 'stale_approval_after_terminal_state'
        where id = v_event_id;
        return 'ignored_stale';
      end if;

      update public.payment_attempts
        set status = 'settled',
            authorized_at = coalesce(authorized_at, pg_catalog.now()),
            settled_at = coalesce(settled_at, pg_catalog.now()),
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'paid',
            provider = 'mercado_pago',
            provider_order_id = p_payment_id,
            updated_at = pg_catalog.now()
      where id = v_purchase.id;

      -- Re-activate the existing grant if a dispute was resolved in the seller's favor.
      update public.entitlements e
        set status = 'active',
            starts_at = pg_catalog.now(),
            revoked_at = null,
            revocation_reason = null
      where e.purchase_item_id in (
        select pi.id from public.purchase_items pi where pi.purchase_id = v_purchase.id
      );

      insert into public.entitlements (
        user_id, resource_type, theme_id, purchase_item_id, status
      )
      select
        v_purchase.user_id,
        pei.resource_type,
        pei.theme_id,
        pi.id,
        'active'
      from public.purchase_items pi
      join public.product_entitlement_items pei
        on pei.product_id = pi.product_id
      where pi.purchase_id = v_purchase.id
      on conflict do nothing;

      v_attempt_status := 'settled';
      v_purchase_status := 'paid';

    when 'pending', 'in_process' then
      if v_purchase.status <> 'paid' then
        update public.payment_attempts
          set status = 'pending', updated_at = pg_catalog.now()
        where id = v_attempt.id;
        update public.purchases
          set status = 'pending', updated_at = pg_catalog.now()
        where id = v_purchase.id;
      end if;
      v_attempt_status := 'pending';
      v_purchase_status := v_purchase.status;

    when 'authorized' then
      if v_purchase.status <> 'paid' then
        update public.payment_attempts
          set status = 'authorized',
              authorized_at = coalesce(authorized_at, pg_catalog.now()),
              updated_at = pg_catalog.now()
        where id = v_attempt.id;
        update public.purchases
          set status = 'pending', updated_at = pg_catalog.now()
        where id = v_purchase.id;
      end if;
      v_attempt_status := 'authorized';
      v_purchase_status := v_purchase.status;

    when 'rejected' then
      if v_purchase.status <> 'paid' then
        update public.payment_attempts
          set status = 'failed', failed_at = pg_catalog.now(), updated_at = pg_catalog.now()
        where id = v_attempt.id;
        update public.purchases
          set status = 'cancelled', updated_at = pg_catalog.now()
        where id = v_purchase.id;
      end if;
      v_attempt_status := 'failed';
      v_purchase_status := v_purchase.status;

    when 'cancelled' then
      if v_purchase.status <> 'paid' then
        update public.payment_attempts
          set status = 'cancelled', updated_at = pg_catalog.now()
        where id = v_attempt.id;
        update public.purchases
          set status = 'cancelled', updated_at = pg_catalog.now()
        where id = v_purchase.id;
      end if;
      v_attempt_status := 'cancelled';
      v_purchase_status := v_purchase.status;

    when 'refunded' then
      update public.payment_attempts
        set status = 'refunded', updated_at = pg_catalog.now()
      where id = v_attempt.id;
      update public.purchases
        set status = 'refunded', updated_at = pg_catalog.now()
      where id = v_purchase.id;
      update public.entitlements e
        set status = 'revoked',
            revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
            revocation_reason = 'mercado_pago_refunded'
      where e.purchase_item_id in (
        select pi.id from public.purchase_items pi where pi.purchase_id = v_purchase.id
      )
        and e.status = 'active';
      v_attempt_status := 'refunded';
      v_purchase_status := 'refunded';

    when 'charged_back' then
      update public.payment_attempts
        set status = 'chargeback', updated_at = pg_catalog.now()
      where id = v_attempt.id;
      update public.purchases
        set status = 'chargeback', updated_at = pg_catalog.now()
      where id = v_purchase.id;
      update public.entitlements e
        set status = 'revoked',
            revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
            revocation_reason = 'mercado_pago_chargeback'
      where e.purchase_item_id in (
        select pi.id from public.purchase_items pi where pi.purchase_id = v_purchase.id
      )
        and e.status = 'active';
      v_attempt_status := 'chargeback';
      v_purchase_status := 'chargeback';

    when 'in_mediation' then
      update public.payment_attempts
        set status = 'disputed', updated_at = pg_catalog.now()
      where id = v_attempt.id;
      update public.purchases
        set status = 'disputed', updated_at = pg_catalog.now()
      where id = v_purchase.id;
      update public.entitlements e
        set status = 'revoked',
            revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
            revocation_reason = 'mercado_pago_dispute'
      where e.purchase_item_id in (
        select pi.id from public.purchase_items pi where pi.purchase_id = v_purchase.id
      )
        and e.status = 'active';
      v_attempt_status := 'disputed';
      v_purchase_status := 'disputed';

    else
      update public.payment_events
        set processing_status = 'ignored',
            processed_at = pg_catalog.now(),
            failure_code = 'unsupported_payment_status'
      where id = v_event_id;
      return 'ignored_status';
  end case;

  update public.payment_events
    set processing_status = 'processed',
        processed_at = pg_catalog.now(),
        failure_code = null
  where id = v_event_id;

  return v_purchase_status || ':' || v_attempt_status;
end;
$function$
;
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
$function$
;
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
$function$
;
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
$function$
;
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
$function$
;
CREATE TRIGGER on_auth_user_created_project_zero AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION private.handle_new_auth_user();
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
CREATE POLICY "budget_alert_events_select_own" ON public."budget_alert_events" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "budget_alert_thresholds_select_own" ON public."budget_alert_thresholds" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "budgets_select_own" ON public."budgets" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "calendar_events_user_all" ON public."calendar_events" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "credit_card_installments_select_own" ON public."credit_card_installments" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "credit_card_invoice_payments_select_own" ON public."credit_card_invoice_payments" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "credit_card_invoices_select_own" ON public."credit_card_invoices" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "credit_cards_select_own" ON public."credit_cards" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "dashboard_widget_preferences_delete_own" ON public."dashboard_widget_preferences" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "dashboard_widget_preferences_insert_own" ON public."dashboard_widget_preferences" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "dashboard_widget_preferences_select_own" ON public."dashboard_widget_preferences" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "dashboard_widget_preferences_update_own" ON public."dashboard_widget_preferences" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "entitlements_read_own" ON public."entitlements" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "event_exceptions_user_all" ON public."event_exceptions" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "event_recurrence_rules_user_all" ON public."event_recurrence_rules" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "event_reminders_user_all" ON public."event_reminders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_accounts_select_own" ON public."financial_accounts" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_categories_select_own" ON public."financial_categories" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_entries_select_own" ON public."financial_entries" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_goal_transaction_links_select_own" ON public."financial_goal_transaction_links" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_recurring_occurrences_select_own" ON public."financial_recurring_occurrences" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_recurring_rules_select_own" ON public."financial_recurring_rules" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "financial_transactions_select_own" ON public."financial_transactions" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_financial_sources_select_own" ON public."goal_financial_sources" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_habit_links_user_all" ON public."goal_habit_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_milestones_user_all" ON public."goal_milestones" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_progress_entries_user_all" ON public."goal_progress_entries" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_reminders_user_all" ON public."goal_reminders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goal_task_links_user_all" ON public."goal_task_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "goals_user_all" ON public."goals" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "habit_checkins_user_all" ON public."habit_checkins" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "habit_pauses_user_all" ON public."habit_pauses" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "habit_reminders_user_all" ON public."habit_reminders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "habit_schedule_versions_user_all" ON public."habit_schedule_versions" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "habits_user_all" ON public."habits" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_event_links_user_all" ON public."note_event_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_folders_user_all" ON public."note_folders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_goal_links_user_all" ON public."note_goal_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_reminders_user_all" ON public."note_reminders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_revisions_select_own" ON public."note_revisions" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_tag_links_user_all" ON public."note_tag_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_tags_user_all" ON public."note_tags" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "note_task_links_user_all" ON public."note_task_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "notes_user_all" ON public."notes" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "notification_preferences_user_all" ON public."notification_preferences" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "notifications_select_own" ON public."notifications" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "notifications_update_own" ON public."notifications" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "payment_attempts_read_own" ON public."payment_attempts" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "planner_categories_user_all" ON public."planner_categories" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "products_public_published_read" ON public."products" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING ((status = 'published'::text));
CREATE POLICY "profiles_select_own" ON public."profiles" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = id));
CREATE POLICY "profiles_update_own" ON public."profiles" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = id)) WITH CHECK ((( SELECT auth.uid() AS uid) = id));
CREATE POLICY "purchase_items_read_own" ON public."purchase_items" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM purchases p
  WHERE ((p.id = purchase_items.purchase_id) AND (p.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY "purchases_read_own" ON public."purchases" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "subscriptions_read_own" ON public."subscriptions" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "sync_change_log_select_own" ON public."sync_change_log" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "sync_cursors_select_own" ON public."sync_cursors" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "task_event_links_user_all" ON public."task_event_links" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "task_recurrence_rules_user_all" ON public."task_recurrence_rules" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "task_reminders_user_all" ON public."task_reminders" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "task_subtasks_user_all" ON public."task_subtasks" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "tasks_user_all" ON public."tasks" AS PERMISSIVE FOR ALL TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "theme_catalog_public_published_read" ON public."theme_catalog" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING ((status = 'published'::text));
CREATE POLICY "user_devices_delete_own" ON public."user_devices" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "user_devices_insert_own" ON public."user_devices" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "user_devices_select_own" ON public."user_devices" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "user_devices_update_own" ON public."user_devices" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "user_preferences_select_own" ON public."user_preferences" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "user_preferences_update_own" ON public."user_preferences" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
ALTER TABLE public."budget_alert_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."budget_alert_thresholds" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."budgets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."calendar_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."checkout_email_rate_limits" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."credit_card_installments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."credit_card_invoice_payments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."credit_card_invoices" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."credit_cards" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."dashboard_widget_preferences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."entitlements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."event_exceptions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."event_recurrence_rules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."event_reminders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_goal_transaction_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_recurring_occurrences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_recurring_rules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."financial_transactions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_financial_sources" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_habit_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_milestones" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_progress_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_reminders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goal_task_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."goals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habit_checkins" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habit_pauses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habit_reminders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habit_schedule_versions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."habits" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_event_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_folders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_goal_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_reminders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_revisions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_tag_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_tags" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."note_task_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notification_deliveries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notification_delivery_attempts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notification_jobs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notification_preferences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."notifications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."payment_attempts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."payment_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."planner_categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."product_entitlement_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."purchase_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."purchases" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."push_subscriptions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."subscriptions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."sync_change_log" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."sync_cursors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."sync_mutation_receipts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."task_event_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."task_recurrence_rules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."task_reminders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."task_subtasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."theme_catalog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."user_devices" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."user_preferences" ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public."budget_alert_events" TO "authenticated";
GRANT DELETE ON TABLE public."budget_alert_events" TO "service_role";
GRANT INSERT ON TABLE public."budget_alert_events" TO "service_role";
GRANT REFERENCES ON TABLE public."budget_alert_events" TO "service_role";
GRANT SELECT ON TABLE public."budget_alert_events" TO "service_role";
GRANT TRIGGER ON TABLE public."budget_alert_events" TO "service_role";
GRANT TRUNCATE ON TABLE public."budget_alert_events" TO "service_role";
GRANT UPDATE ON TABLE public."budget_alert_events" TO "service_role";
GRANT SELECT ON TABLE public."budget_alert_thresholds" TO "authenticated";
GRANT DELETE ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT INSERT ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT REFERENCES ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT SELECT ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT TRIGGER ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT TRUNCATE ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT UPDATE ON TABLE public."budget_alert_thresholds" TO "service_role";
GRANT SELECT ON TABLE public."budgets" TO "authenticated";
GRANT DELETE ON TABLE public."budgets" TO "service_role";
GRANT INSERT ON TABLE public."budgets" TO "service_role";
GRANT REFERENCES ON TABLE public."budgets" TO "service_role";
GRANT SELECT ON TABLE public."budgets" TO "service_role";
GRANT TRIGGER ON TABLE public."budgets" TO "service_role";
GRANT TRUNCATE ON TABLE public."budgets" TO "service_role";
GRANT UPDATE ON TABLE public."budgets" TO "service_role";
GRANT DELETE ON TABLE public."calendar_events" TO "authenticated";
GRANT INSERT ON TABLE public."calendar_events" TO "authenticated";
GRANT SELECT ON TABLE public."calendar_events" TO "authenticated";
GRANT UPDATE ON TABLE public."calendar_events" TO "authenticated";
GRANT DELETE ON TABLE public."calendar_events" TO "service_role";
GRANT INSERT ON TABLE public."calendar_events" TO "service_role";
GRANT REFERENCES ON TABLE public."calendar_events" TO "service_role";
GRANT SELECT ON TABLE public."calendar_events" TO "service_role";
GRANT TRIGGER ON TABLE public."calendar_events" TO "service_role";
GRANT TRUNCATE ON TABLE public."calendar_events" TO "service_role";
GRANT UPDATE ON TABLE public."calendar_events" TO "service_role";
GRANT DELETE ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT INSERT ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT REFERENCES ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT SELECT ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT TRIGGER ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT TRUNCATE ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT UPDATE ON TABLE public."checkout_email_rate_limits" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_installments" TO "authenticated";
GRANT DELETE ON TABLE public."credit_card_installments" TO "service_role";
GRANT INSERT ON TABLE public."credit_card_installments" TO "service_role";
GRANT REFERENCES ON TABLE public."credit_card_installments" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_installments" TO "service_role";
GRANT TRIGGER ON TABLE public."credit_card_installments" TO "service_role";
GRANT TRUNCATE ON TABLE public."credit_card_installments" TO "service_role";
GRANT UPDATE ON TABLE public."credit_card_installments" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_invoice_payments" TO "authenticated";
GRANT DELETE ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT INSERT ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT REFERENCES ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT TRIGGER ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT TRUNCATE ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT UPDATE ON TABLE public."credit_card_invoice_payments" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_invoices" TO "authenticated";
GRANT DELETE ON TABLE public."credit_card_invoices" TO "service_role";
GRANT INSERT ON TABLE public."credit_card_invoices" TO "service_role";
GRANT REFERENCES ON TABLE public."credit_card_invoices" TO "service_role";
GRANT SELECT ON TABLE public."credit_card_invoices" TO "service_role";
GRANT TRIGGER ON TABLE public."credit_card_invoices" TO "service_role";
GRANT TRUNCATE ON TABLE public."credit_card_invoices" TO "service_role";
GRANT UPDATE ON TABLE public."credit_card_invoices" TO "service_role";
GRANT SELECT ON TABLE public."credit_cards" TO "authenticated";
GRANT DELETE ON TABLE public."credit_cards" TO "service_role";
GRANT INSERT ON TABLE public."credit_cards" TO "service_role";
GRANT REFERENCES ON TABLE public."credit_cards" TO "service_role";
GRANT SELECT ON TABLE public."credit_cards" TO "service_role";
GRANT TRIGGER ON TABLE public."credit_cards" TO "service_role";
GRANT TRUNCATE ON TABLE public."credit_cards" TO "service_role";
GRANT UPDATE ON TABLE public."credit_cards" TO "service_role";
GRANT DELETE ON TABLE public."dashboard_widget_preferences" TO "authenticated";
GRANT INSERT ON TABLE public."dashboard_widget_preferences" TO "authenticated";
GRANT SELECT ON TABLE public."dashboard_widget_preferences" TO "authenticated";
GRANT UPDATE ON TABLE public."dashboard_widget_preferences" TO "authenticated";
GRANT DELETE ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT INSERT ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT REFERENCES ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT SELECT ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT TRIGGER ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT TRUNCATE ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT UPDATE ON TABLE public."dashboard_widget_preferences" TO "service_role";
GRANT SELECT ON TABLE public."entitlements" TO "authenticated";
GRANT DELETE ON TABLE public."entitlements" TO "service_role";
GRANT INSERT ON TABLE public."entitlements" TO "service_role";
GRANT REFERENCES ON TABLE public."entitlements" TO "service_role";
GRANT SELECT ON TABLE public."entitlements" TO "service_role";
GRANT TRIGGER ON TABLE public."entitlements" TO "service_role";
GRANT TRUNCATE ON TABLE public."entitlements" TO "service_role";
GRANT UPDATE ON TABLE public."entitlements" TO "service_role";
GRANT DELETE ON TABLE public."event_exceptions" TO "authenticated";
GRANT INSERT ON TABLE public."event_exceptions" TO "authenticated";
GRANT SELECT ON TABLE public."event_exceptions" TO "authenticated";
GRANT UPDATE ON TABLE public."event_exceptions" TO "authenticated";
GRANT DELETE ON TABLE public."event_exceptions" TO "service_role";
GRANT INSERT ON TABLE public."event_exceptions" TO "service_role";
GRANT REFERENCES ON TABLE public."event_exceptions" TO "service_role";
GRANT SELECT ON TABLE public."event_exceptions" TO "service_role";
GRANT TRIGGER ON TABLE public."event_exceptions" TO "service_role";
GRANT TRUNCATE ON TABLE public."event_exceptions" TO "service_role";
GRANT UPDATE ON TABLE public."event_exceptions" TO "service_role";
GRANT DELETE ON TABLE public."event_recurrence_rules" TO "authenticated";
GRANT INSERT ON TABLE public."event_recurrence_rules" TO "authenticated";
GRANT SELECT ON TABLE public."event_recurrence_rules" TO "authenticated";
GRANT UPDATE ON TABLE public."event_recurrence_rules" TO "authenticated";
GRANT DELETE ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT INSERT ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT REFERENCES ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT SELECT ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT TRIGGER ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT TRUNCATE ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT UPDATE ON TABLE public."event_recurrence_rules" TO "service_role";
GRANT DELETE ON TABLE public."event_reminders" TO "authenticated";
GRANT INSERT ON TABLE public."event_reminders" TO "authenticated";
GRANT SELECT ON TABLE public."event_reminders" TO "authenticated";
GRANT UPDATE ON TABLE public."event_reminders" TO "authenticated";
GRANT DELETE ON TABLE public."event_reminders" TO "service_role";
GRANT INSERT ON TABLE public."event_reminders" TO "service_role";
GRANT REFERENCES ON TABLE public."event_reminders" TO "service_role";
GRANT SELECT ON TABLE public."event_reminders" TO "service_role";
GRANT TRIGGER ON TABLE public."event_reminders" TO "service_role";
GRANT TRUNCATE ON TABLE public."event_reminders" TO "service_role";
GRANT UPDATE ON TABLE public."event_reminders" TO "service_role";
GRANT SELECT ON TABLE public."financial_accounts" TO "authenticated";
GRANT DELETE ON TABLE public."financial_accounts" TO "service_role";
GRANT INSERT ON TABLE public."financial_accounts" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_accounts" TO "service_role";
GRANT SELECT ON TABLE public."financial_accounts" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_accounts" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_accounts" TO "service_role";
GRANT UPDATE ON TABLE public."financial_accounts" TO "service_role";
GRANT SELECT ON TABLE public."financial_categories" TO "authenticated";
GRANT DELETE ON TABLE public."financial_categories" TO "service_role";
GRANT INSERT ON TABLE public."financial_categories" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_categories" TO "service_role";
GRANT SELECT ON TABLE public."financial_categories" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_categories" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_categories" TO "service_role";
GRANT UPDATE ON TABLE public."financial_categories" TO "service_role";
GRANT SELECT ON TABLE public."financial_entries" TO "authenticated";
GRANT DELETE ON TABLE public."financial_entries" TO "service_role";
GRANT INSERT ON TABLE public."financial_entries" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_entries" TO "service_role";
GRANT SELECT ON TABLE public."financial_entries" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_entries" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_entries" TO "service_role";
GRANT UPDATE ON TABLE public."financial_entries" TO "service_role";
GRANT SELECT ON TABLE public."financial_goal_transaction_links" TO "authenticated";
GRANT DELETE ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT INSERT ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT SELECT ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT UPDATE ON TABLE public."financial_goal_transaction_links" TO "service_role";
GRANT SELECT ON TABLE public."financial_recurring_occurrences" TO "authenticated";
GRANT DELETE ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT INSERT ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT SELECT ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT UPDATE ON TABLE public."financial_recurring_occurrences" TO "service_role";
GRANT SELECT ON TABLE public."financial_recurring_rules" TO "authenticated";
GRANT DELETE ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT INSERT ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT SELECT ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT UPDATE ON TABLE public."financial_recurring_rules" TO "service_role";
GRANT SELECT ON TABLE public."financial_transactions" TO "authenticated";
GRANT DELETE ON TABLE public."financial_transactions" TO "service_role";
GRANT INSERT ON TABLE public."financial_transactions" TO "service_role";
GRANT REFERENCES ON TABLE public."financial_transactions" TO "service_role";
GRANT SELECT ON TABLE public."financial_transactions" TO "service_role";
GRANT TRIGGER ON TABLE public."financial_transactions" TO "service_role";
GRANT TRUNCATE ON TABLE public."financial_transactions" TO "service_role";
GRANT UPDATE ON TABLE public."financial_transactions" TO "service_role";
GRANT SELECT ON TABLE public."goal_financial_sources" TO "authenticated";
GRANT DELETE ON TABLE public."goal_financial_sources" TO "service_role";
GRANT INSERT ON TABLE public."goal_financial_sources" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_financial_sources" TO "service_role";
GRANT SELECT ON TABLE public."goal_financial_sources" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_financial_sources" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_financial_sources" TO "service_role";
GRANT UPDATE ON TABLE public."goal_financial_sources" TO "service_role";
GRANT DELETE ON TABLE public."goal_habit_links" TO "authenticated";
GRANT INSERT ON TABLE public."goal_habit_links" TO "authenticated";
GRANT SELECT ON TABLE public."goal_habit_links" TO "authenticated";
GRANT UPDATE ON TABLE public."goal_habit_links" TO "authenticated";
GRANT DELETE ON TABLE public."goal_habit_links" TO "service_role";
GRANT INSERT ON TABLE public."goal_habit_links" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_habit_links" TO "service_role";
GRANT SELECT ON TABLE public."goal_habit_links" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_habit_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_habit_links" TO "service_role";
GRANT UPDATE ON TABLE public."goal_habit_links" TO "service_role";
GRANT DELETE ON TABLE public."goal_milestones" TO "authenticated";
GRANT INSERT ON TABLE public."goal_milestones" TO "authenticated";
GRANT SELECT ON TABLE public."goal_milestones" TO "authenticated";
GRANT UPDATE ON TABLE public."goal_milestones" TO "authenticated";
GRANT DELETE ON TABLE public."goal_milestones" TO "service_role";
GRANT INSERT ON TABLE public."goal_milestones" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_milestones" TO "service_role";
GRANT SELECT ON TABLE public."goal_milestones" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_milestones" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_milestones" TO "service_role";
GRANT UPDATE ON TABLE public."goal_milestones" TO "service_role";
GRANT DELETE ON TABLE public."goal_progress_entries" TO "authenticated";
GRANT INSERT ON TABLE public."goal_progress_entries" TO "authenticated";
GRANT SELECT ON TABLE public."goal_progress_entries" TO "authenticated";
GRANT UPDATE ON TABLE public."goal_progress_entries" TO "authenticated";
GRANT DELETE ON TABLE public."goal_progress_entries" TO "service_role";
GRANT INSERT ON TABLE public."goal_progress_entries" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_progress_entries" TO "service_role";
GRANT SELECT ON TABLE public."goal_progress_entries" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_progress_entries" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_progress_entries" TO "service_role";
GRANT UPDATE ON TABLE public."goal_progress_entries" TO "service_role";
GRANT DELETE ON TABLE public."goal_reminders" TO "authenticated";
GRANT INSERT ON TABLE public."goal_reminders" TO "authenticated";
GRANT SELECT ON TABLE public."goal_reminders" TO "authenticated";
GRANT UPDATE ON TABLE public."goal_reminders" TO "authenticated";
GRANT DELETE ON TABLE public."goal_reminders" TO "service_role";
GRANT INSERT ON TABLE public."goal_reminders" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_reminders" TO "service_role";
GRANT SELECT ON TABLE public."goal_reminders" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_reminders" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_reminders" TO "service_role";
GRANT UPDATE ON TABLE public."goal_reminders" TO "service_role";
GRANT DELETE ON TABLE public."goal_task_links" TO "authenticated";
GRANT INSERT ON TABLE public."goal_task_links" TO "authenticated";
GRANT SELECT ON TABLE public."goal_task_links" TO "authenticated";
GRANT UPDATE ON TABLE public."goal_task_links" TO "authenticated";
GRANT DELETE ON TABLE public."goal_task_links" TO "service_role";
GRANT INSERT ON TABLE public."goal_task_links" TO "service_role";
GRANT REFERENCES ON TABLE public."goal_task_links" TO "service_role";
GRANT SELECT ON TABLE public."goal_task_links" TO "service_role";
GRANT TRIGGER ON TABLE public."goal_task_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."goal_task_links" TO "service_role";
GRANT UPDATE ON TABLE public."goal_task_links" TO "service_role";
GRANT DELETE ON TABLE public."goals" TO "authenticated";
GRANT INSERT ON TABLE public."goals" TO "authenticated";
GRANT SELECT ON TABLE public."goals" TO "authenticated";
GRANT UPDATE ON TABLE public."goals" TO "authenticated";
GRANT DELETE ON TABLE public."goals" TO "service_role";
GRANT INSERT ON TABLE public."goals" TO "service_role";
GRANT REFERENCES ON TABLE public."goals" TO "service_role";
GRANT SELECT ON TABLE public."goals" TO "service_role";
GRANT TRIGGER ON TABLE public."goals" TO "service_role";
GRANT TRUNCATE ON TABLE public."goals" TO "service_role";
GRANT UPDATE ON TABLE public."goals" TO "service_role";
GRANT DELETE ON TABLE public."habit_checkins" TO "authenticated";
GRANT INSERT ON TABLE public."habit_checkins" TO "authenticated";
GRANT SELECT ON TABLE public."habit_checkins" TO "authenticated";
GRANT UPDATE ON TABLE public."habit_checkins" TO "authenticated";
GRANT DELETE ON TABLE public."habit_checkins" TO "service_role";
GRANT INSERT ON TABLE public."habit_checkins" TO "service_role";
GRANT REFERENCES ON TABLE public."habit_checkins" TO "service_role";
GRANT SELECT ON TABLE public."habit_checkins" TO "service_role";
GRANT TRIGGER ON TABLE public."habit_checkins" TO "service_role";
GRANT TRUNCATE ON TABLE public."habit_checkins" TO "service_role";
GRANT UPDATE ON TABLE public."habit_checkins" TO "service_role";
GRANT DELETE ON TABLE public."habit_pauses" TO "authenticated";
GRANT INSERT ON TABLE public."habit_pauses" TO "authenticated";
GRANT SELECT ON TABLE public."habit_pauses" TO "authenticated";
GRANT UPDATE ON TABLE public."habit_pauses" TO "authenticated";
GRANT DELETE ON TABLE public."habit_pauses" TO "service_role";
GRANT INSERT ON TABLE public."habit_pauses" TO "service_role";
GRANT REFERENCES ON TABLE public."habit_pauses" TO "service_role";
GRANT SELECT ON TABLE public."habit_pauses" TO "service_role";
GRANT TRIGGER ON TABLE public."habit_pauses" TO "service_role";
GRANT TRUNCATE ON TABLE public."habit_pauses" TO "service_role";
GRANT UPDATE ON TABLE public."habit_pauses" TO "service_role";
GRANT DELETE ON TABLE public."habit_reminders" TO "authenticated";
GRANT INSERT ON TABLE public."habit_reminders" TO "authenticated";
GRANT SELECT ON TABLE public."habit_reminders" TO "authenticated";
GRANT UPDATE ON TABLE public."habit_reminders" TO "authenticated";
GRANT DELETE ON TABLE public."habit_reminders" TO "service_role";
GRANT INSERT ON TABLE public."habit_reminders" TO "service_role";
GRANT REFERENCES ON TABLE public."habit_reminders" TO "service_role";
GRANT SELECT ON TABLE public."habit_reminders" TO "service_role";
GRANT TRIGGER ON TABLE public."habit_reminders" TO "service_role";
GRANT TRUNCATE ON TABLE public."habit_reminders" TO "service_role";
GRANT UPDATE ON TABLE public."habit_reminders" TO "service_role";
GRANT DELETE ON TABLE public."habit_schedule_versions" TO "authenticated";
GRANT INSERT ON TABLE public."habit_schedule_versions" TO "authenticated";
GRANT SELECT ON TABLE public."habit_schedule_versions" TO "authenticated";
GRANT UPDATE ON TABLE public."habit_schedule_versions" TO "authenticated";
GRANT DELETE ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT INSERT ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT REFERENCES ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT SELECT ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT TRIGGER ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT TRUNCATE ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT UPDATE ON TABLE public."habit_schedule_versions" TO "service_role";
GRANT DELETE ON TABLE public."habits" TO "authenticated";
GRANT INSERT ON TABLE public."habits" TO "authenticated";
GRANT SELECT ON TABLE public."habits" TO "authenticated";
GRANT UPDATE ON TABLE public."habits" TO "authenticated";
GRANT DELETE ON TABLE public."habits" TO "service_role";
GRANT INSERT ON TABLE public."habits" TO "service_role";
GRANT REFERENCES ON TABLE public."habits" TO "service_role";
GRANT SELECT ON TABLE public."habits" TO "service_role";
GRANT TRIGGER ON TABLE public."habits" TO "service_role";
GRANT TRUNCATE ON TABLE public."habits" TO "service_role";
GRANT UPDATE ON TABLE public."habits" TO "service_role";
GRANT DELETE ON TABLE public."note_event_links" TO "authenticated";
GRANT INSERT ON TABLE public."note_event_links" TO "authenticated";
GRANT SELECT ON TABLE public."note_event_links" TO "authenticated";
GRANT UPDATE ON TABLE public."note_event_links" TO "authenticated";
GRANT DELETE ON TABLE public."note_event_links" TO "service_role";
GRANT INSERT ON TABLE public."note_event_links" TO "service_role";
GRANT REFERENCES ON TABLE public."note_event_links" TO "service_role";
GRANT SELECT ON TABLE public."note_event_links" TO "service_role";
GRANT TRIGGER ON TABLE public."note_event_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_event_links" TO "service_role";
GRANT UPDATE ON TABLE public."note_event_links" TO "service_role";
GRANT DELETE ON TABLE public."note_folders" TO "authenticated";
GRANT INSERT ON TABLE public."note_folders" TO "authenticated";
GRANT SELECT ON TABLE public."note_folders" TO "authenticated";
GRANT UPDATE ON TABLE public."note_folders" TO "authenticated";
GRANT DELETE ON TABLE public."note_folders" TO "service_role";
GRANT INSERT ON TABLE public."note_folders" TO "service_role";
GRANT REFERENCES ON TABLE public."note_folders" TO "service_role";
GRANT SELECT ON TABLE public."note_folders" TO "service_role";
GRANT TRIGGER ON TABLE public."note_folders" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_folders" TO "service_role";
GRANT UPDATE ON TABLE public."note_folders" TO "service_role";
GRANT DELETE ON TABLE public."note_goal_links" TO "authenticated";
GRANT INSERT ON TABLE public."note_goal_links" TO "authenticated";
GRANT SELECT ON TABLE public."note_goal_links" TO "authenticated";
GRANT UPDATE ON TABLE public."note_goal_links" TO "authenticated";
GRANT DELETE ON TABLE public."note_goal_links" TO "service_role";
GRANT INSERT ON TABLE public."note_goal_links" TO "service_role";
GRANT REFERENCES ON TABLE public."note_goal_links" TO "service_role";
GRANT SELECT ON TABLE public."note_goal_links" TO "service_role";
GRANT TRIGGER ON TABLE public."note_goal_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_goal_links" TO "service_role";
GRANT UPDATE ON TABLE public."note_goal_links" TO "service_role";
GRANT DELETE ON TABLE public."note_reminders" TO "authenticated";
GRANT INSERT ON TABLE public."note_reminders" TO "authenticated";
GRANT SELECT ON TABLE public."note_reminders" TO "authenticated";
GRANT UPDATE ON TABLE public."note_reminders" TO "authenticated";
GRANT DELETE ON TABLE public."note_reminders" TO "service_role";
GRANT INSERT ON TABLE public."note_reminders" TO "service_role";
GRANT REFERENCES ON TABLE public."note_reminders" TO "service_role";
GRANT SELECT ON TABLE public."note_reminders" TO "service_role";
GRANT TRIGGER ON TABLE public."note_reminders" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_reminders" TO "service_role";
GRANT UPDATE ON TABLE public."note_reminders" TO "service_role";
GRANT SELECT ON TABLE public."note_revisions" TO "authenticated";
GRANT DELETE ON TABLE public."note_revisions" TO "service_role";
GRANT INSERT ON TABLE public."note_revisions" TO "service_role";
GRANT REFERENCES ON TABLE public."note_revisions" TO "service_role";
GRANT SELECT ON TABLE public."note_revisions" TO "service_role";
GRANT TRIGGER ON TABLE public."note_revisions" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_revisions" TO "service_role";
GRANT UPDATE ON TABLE public."note_revisions" TO "service_role";
GRANT DELETE ON TABLE public."note_tag_links" TO "authenticated";
GRANT INSERT ON TABLE public."note_tag_links" TO "authenticated";
GRANT SELECT ON TABLE public."note_tag_links" TO "authenticated";
GRANT UPDATE ON TABLE public."note_tag_links" TO "authenticated";
GRANT DELETE ON TABLE public."note_tag_links" TO "service_role";
GRANT INSERT ON TABLE public."note_tag_links" TO "service_role";
GRANT REFERENCES ON TABLE public."note_tag_links" TO "service_role";
GRANT SELECT ON TABLE public."note_tag_links" TO "service_role";
GRANT TRIGGER ON TABLE public."note_tag_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_tag_links" TO "service_role";
GRANT UPDATE ON TABLE public."note_tag_links" TO "service_role";
GRANT DELETE ON TABLE public."note_tags" TO "authenticated";
GRANT INSERT ON TABLE public."note_tags" TO "authenticated";
GRANT SELECT ON TABLE public."note_tags" TO "authenticated";
GRANT UPDATE ON TABLE public."note_tags" TO "authenticated";
GRANT DELETE ON TABLE public."note_tags" TO "service_role";
GRANT INSERT ON TABLE public."note_tags" TO "service_role";
GRANT REFERENCES ON TABLE public."note_tags" TO "service_role";
GRANT SELECT ON TABLE public."note_tags" TO "service_role";
GRANT TRIGGER ON TABLE public."note_tags" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_tags" TO "service_role";
GRANT UPDATE ON TABLE public."note_tags" TO "service_role";
GRANT DELETE ON TABLE public."note_task_links" TO "authenticated";
GRANT INSERT ON TABLE public."note_task_links" TO "authenticated";
GRANT SELECT ON TABLE public."note_task_links" TO "authenticated";
GRANT UPDATE ON TABLE public."note_task_links" TO "authenticated";
GRANT DELETE ON TABLE public."note_task_links" TO "service_role";
GRANT INSERT ON TABLE public."note_task_links" TO "service_role";
GRANT REFERENCES ON TABLE public."note_task_links" TO "service_role";
GRANT SELECT ON TABLE public."note_task_links" TO "service_role";
GRANT TRIGGER ON TABLE public."note_task_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."note_task_links" TO "service_role";
GRANT UPDATE ON TABLE public."note_task_links" TO "service_role";
GRANT INSERT ON TABLE public."notes" TO "authenticated";
GRANT SELECT ON TABLE public."notes" TO "authenticated";
GRANT DELETE ON TABLE public."notes" TO "service_role";
GRANT INSERT ON TABLE public."notes" TO "service_role";
GRANT REFERENCES ON TABLE public."notes" TO "service_role";
GRANT SELECT ON TABLE public."notes" TO "service_role";
GRANT TRIGGER ON TABLE public."notes" TO "service_role";
GRANT TRUNCATE ON TABLE public."notes" TO "service_role";
GRANT UPDATE ON TABLE public."notes" TO "service_role";
GRANT DELETE ON TABLE public."notification_deliveries" TO "service_role";
GRANT INSERT ON TABLE public."notification_deliveries" TO "service_role";
GRANT REFERENCES ON TABLE public."notification_deliveries" TO "service_role";
GRANT SELECT ON TABLE public."notification_deliveries" TO "service_role";
GRANT TRIGGER ON TABLE public."notification_deliveries" TO "service_role";
GRANT TRUNCATE ON TABLE public."notification_deliveries" TO "service_role";
GRANT UPDATE ON TABLE public."notification_deliveries" TO "service_role";
GRANT DELETE ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT INSERT ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT REFERENCES ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT SELECT ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT TRIGGER ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT TRUNCATE ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT UPDATE ON TABLE public."notification_delivery_attempts" TO "service_role";
GRANT DELETE ON TABLE public."notification_jobs" TO "service_role";
GRANT INSERT ON TABLE public."notification_jobs" TO "service_role";
GRANT REFERENCES ON TABLE public."notification_jobs" TO "service_role";
GRANT SELECT ON TABLE public."notification_jobs" TO "service_role";
GRANT TRIGGER ON TABLE public."notification_jobs" TO "service_role";
GRANT TRUNCATE ON TABLE public."notification_jobs" TO "service_role";
GRANT UPDATE ON TABLE public."notification_jobs" TO "service_role";
GRANT DELETE ON TABLE public."notification_preferences" TO "authenticated";
GRANT INSERT ON TABLE public."notification_preferences" TO "authenticated";
GRANT SELECT ON TABLE public."notification_preferences" TO "authenticated";
GRANT UPDATE ON TABLE public."notification_preferences" TO "authenticated";
GRANT DELETE ON TABLE public."notification_preferences" TO "service_role";
GRANT INSERT ON TABLE public."notification_preferences" TO "service_role";
GRANT REFERENCES ON TABLE public."notification_preferences" TO "service_role";
GRANT SELECT ON TABLE public."notification_preferences" TO "service_role";
GRANT TRIGGER ON TABLE public."notification_preferences" TO "service_role";
GRANT TRUNCATE ON TABLE public."notification_preferences" TO "service_role";
GRANT UPDATE ON TABLE public."notification_preferences" TO "service_role";
GRANT SELECT ON TABLE public."notifications" TO "authenticated";
GRANT DELETE ON TABLE public."notifications" TO "service_role";
GRANT INSERT ON TABLE public."notifications" TO "service_role";
GRANT REFERENCES ON TABLE public."notifications" TO "service_role";
GRANT SELECT ON TABLE public."notifications" TO "service_role";
GRANT TRIGGER ON TABLE public."notifications" TO "service_role";
GRANT TRUNCATE ON TABLE public."notifications" TO "service_role";
GRANT UPDATE ON TABLE public."notifications" TO "service_role";
GRANT SELECT ON TABLE public."payment_attempts" TO "authenticated";
GRANT DELETE ON TABLE public."payment_attempts" TO "service_role";
GRANT INSERT ON TABLE public."payment_attempts" TO "service_role";
GRANT REFERENCES ON TABLE public."payment_attempts" TO "service_role";
GRANT SELECT ON TABLE public."payment_attempts" TO "service_role";
GRANT TRIGGER ON TABLE public."payment_attempts" TO "service_role";
GRANT TRUNCATE ON TABLE public."payment_attempts" TO "service_role";
GRANT UPDATE ON TABLE public."payment_attempts" TO "service_role";
GRANT DELETE ON TABLE public."payment_events" TO "service_role";
GRANT INSERT ON TABLE public."payment_events" TO "service_role";
GRANT REFERENCES ON TABLE public."payment_events" TO "service_role";
GRANT SELECT ON TABLE public."payment_events" TO "service_role";
GRANT TRIGGER ON TABLE public."payment_events" TO "service_role";
GRANT TRUNCATE ON TABLE public."payment_events" TO "service_role";
GRANT UPDATE ON TABLE public."payment_events" TO "service_role";
GRANT DELETE ON TABLE public."planner_categories" TO "authenticated";
GRANT INSERT ON TABLE public."planner_categories" TO "authenticated";
GRANT SELECT ON TABLE public."planner_categories" TO "authenticated";
GRANT UPDATE ON TABLE public."planner_categories" TO "authenticated";
GRANT DELETE ON TABLE public."planner_categories" TO "service_role";
GRANT INSERT ON TABLE public."planner_categories" TO "service_role";
GRANT REFERENCES ON TABLE public."planner_categories" TO "service_role";
GRANT SELECT ON TABLE public."planner_categories" TO "service_role";
GRANT TRIGGER ON TABLE public."planner_categories" TO "service_role";
GRANT TRUNCATE ON TABLE public."planner_categories" TO "service_role";
GRANT UPDATE ON TABLE public."planner_categories" TO "service_role";
GRANT DELETE ON TABLE public."product_entitlement_items" TO "service_role";
GRANT INSERT ON TABLE public."product_entitlement_items" TO "service_role";
GRANT REFERENCES ON TABLE public."product_entitlement_items" TO "service_role";
GRANT SELECT ON TABLE public."product_entitlement_items" TO "service_role";
GRANT TRIGGER ON TABLE public."product_entitlement_items" TO "service_role";
GRANT TRUNCATE ON TABLE public."product_entitlement_items" TO "service_role";
GRANT UPDATE ON TABLE public."product_entitlement_items" TO "service_role";
GRANT SELECT ON TABLE public."products" TO "anon";
GRANT SELECT ON TABLE public."products" TO "authenticated";
GRANT DELETE ON TABLE public."products" TO "service_role";
GRANT INSERT ON TABLE public."products" TO "service_role";
GRANT REFERENCES ON TABLE public."products" TO "service_role";
GRANT SELECT ON TABLE public."products" TO "service_role";
GRANT TRIGGER ON TABLE public."products" TO "service_role";
GRANT TRUNCATE ON TABLE public."products" TO "service_role";
GRANT UPDATE ON TABLE public."products" TO "service_role";
GRANT SELECT ON TABLE public."profiles" TO "authenticated";
GRANT UPDATE ON TABLE public."profiles" TO "authenticated";
GRANT DELETE ON TABLE public."profiles" TO "service_role";
GRANT INSERT ON TABLE public."profiles" TO "service_role";
GRANT REFERENCES ON TABLE public."profiles" TO "service_role";
GRANT SELECT ON TABLE public."profiles" TO "service_role";
GRANT TRIGGER ON TABLE public."profiles" TO "service_role";
GRANT TRUNCATE ON TABLE public."profiles" TO "service_role";
GRANT UPDATE ON TABLE public."profiles" TO "service_role";
GRANT SELECT ON TABLE public."purchase_items" TO "authenticated";
GRANT DELETE ON TABLE public."purchase_items" TO "service_role";
GRANT INSERT ON TABLE public."purchase_items" TO "service_role";
GRANT REFERENCES ON TABLE public."purchase_items" TO "service_role";
GRANT SELECT ON TABLE public."purchase_items" TO "service_role";
GRANT TRIGGER ON TABLE public."purchase_items" TO "service_role";
GRANT TRUNCATE ON TABLE public."purchase_items" TO "service_role";
GRANT UPDATE ON TABLE public."purchase_items" TO "service_role";
GRANT SELECT ON TABLE public."purchases" TO "authenticated";
GRANT DELETE ON TABLE public."purchases" TO "service_role";
GRANT INSERT ON TABLE public."purchases" TO "service_role";
GRANT REFERENCES ON TABLE public."purchases" TO "service_role";
GRANT SELECT ON TABLE public."purchases" TO "service_role";
GRANT TRIGGER ON TABLE public."purchases" TO "service_role";
GRANT TRUNCATE ON TABLE public."purchases" TO "service_role";
GRANT UPDATE ON TABLE public."purchases" TO "service_role";
GRANT DELETE ON TABLE public."push_subscriptions" TO "service_role";
GRANT INSERT ON TABLE public."push_subscriptions" TO "service_role";
GRANT REFERENCES ON TABLE public."push_subscriptions" TO "service_role";
GRANT SELECT ON TABLE public."push_subscriptions" TO "service_role";
GRANT TRIGGER ON TABLE public."push_subscriptions" TO "service_role";
GRANT TRUNCATE ON TABLE public."push_subscriptions" TO "service_role";
GRANT UPDATE ON TABLE public."push_subscriptions" TO "service_role";
GRANT SELECT ON TABLE public."subscriptions" TO "authenticated";
GRANT DELETE ON TABLE public."subscriptions" TO "service_role";
GRANT INSERT ON TABLE public."subscriptions" TO "service_role";
GRANT REFERENCES ON TABLE public."subscriptions" TO "service_role";
GRANT SELECT ON TABLE public."subscriptions" TO "service_role";
GRANT TRIGGER ON TABLE public."subscriptions" TO "service_role";
GRANT TRUNCATE ON TABLE public."subscriptions" TO "service_role";
GRANT UPDATE ON TABLE public."subscriptions" TO "service_role";
GRANT SELECT ON TABLE public."sync_change_log" TO "authenticated";
GRANT DELETE ON TABLE public."sync_change_log" TO "service_role";
GRANT INSERT ON TABLE public."sync_change_log" TO "service_role";
GRANT REFERENCES ON TABLE public."sync_change_log" TO "service_role";
GRANT SELECT ON TABLE public."sync_change_log" TO "service_role";
GRANT TRIGGER ON TABLE public."sync_change_log" TO "service_role";
GRANT TRUNCATE ON TABLE public."sync_change_log" TO "service_role";
GRANT UPDATE ON TABLE public."sync_change_log" TO "service_role";
GRANT SELECT ON TABLE public."sync_cursors" TO "authenticated";
GRANT DELETE ON TABLE public."sync_cursors" TO "service_role";
GRANT INSERT ON TABLE public."sync_cursors" TO "service_role";
GRANT REFERENCES ON TABLE public."sync_cursors" TO "service_role";
GRANT SELECT ON TABLE public."sync_cursors" TO "service_role";
GRANT TRIGGER ON TABLE public."sync_cursors" TO "service_role";
GRANT TRUNCATE ON TABLE public."sync_cursors" TO "service_role";
GRANT UPDATE ON TABLE public."sync_cursors" TO "service_role";
GRANT DELETE ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT INSERT ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT REFERENCES ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT SELECT ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT TRIGGER ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT TRUNCATE ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT UPDATE ON TABLE public."sync_mutation_receipts" TO "service_role";
GRANT DELETE ON TABLE public."task_event_links" TO "authenticated";
GRANT INSERT ON TABLE public."task_event_links" TO "authenticated";
GRANT SELECT ON TABLE public."task_event_links" TO "authenticated";
GRANT UPDATE ON TABLE public."task_event_links" TO "authenticated";
GRANT DELETE ON TABLE public."task_event_links" TO "service_role";
GRANT INSERT ON TABLE public."task_event_links" TO "service_role";
GRANT REFERENCES ON TABLE public."task_event_links" TO "service_role";
GRANT SELECT ON TABLE public."task_event_links" TO "service_role";
GRANT TRIGGER ON TABLE public."task_event_links" TO "service_role";
GRANT TRUNCATE ON TABLE public."task_event_links" TO "service_role";
GRANT UPDATE ON TABLE public."task_event_links" TO "service_role";
GRANT DELETE ON TABLE public."task_recurrence_rules" TO "authenticated";
GRANT INSERT ON TABLE public."task_recurrence_rules" TO "authenticated";
GRANT SELECT ON TABLE public."task_recurrence_rules" TO "authenticated";
GRANT UPDATE ON TABLE public."task_recurrence_rules" TO "authenticated";
GRANT DELETE ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT INSERT ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT REFERENCES ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT SELECT ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT TRIGGER ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT TRUNCATE ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT UPDATE ON TABLE public."task_recurrence_rules" TO "service_role";
GRANT DELETE ON TABLE public."task_reminders" TO "authenticated";
GRANT INSERT ON TABLE public."task_reminders" TO "authenticated";
GRANT SELECT ON TABLE public."task_reminders" TO "authenticated";
GRANT UPDATE ON TABLE public."task_reminders" TO "authenticated";
GRANT DELETE ON TABLE public."task_reminders" TO "service_role";
GRANT INSERT ON TABLE public."task_reminders" TO "service_role";
GRANT REFERENCES ON TABLE public."task_reminders" TO "service_role";
GRANT SELECT ON TABLE public."task_reminders" TO "service_role";
GRANT TRIGGER ON TABLE public."task_reminders" TO "service_role";
GRANT TRUNCATE ON TABLE public."task_reminders" TO "service_role";
GRANT UPDATE ON TABLE public."task_reminders" TO "service_role";
GRANT DELETE ON TABLE public."task_subtasks" TO "authenticated";
GRANT INSERT ON TABLE public."task_subtasks" TO "authenticated";
GRANT SELECT ON TABLE public."task_subtasks" TO "authenticated";
GRANT UPDATE ON TABLE public."task_subtasks" TO "authenticated";
GRANT DELETE ON TABLE public."task_subtasks" TO "service_role";
GRANT INSERT ON TABLE public."task_subtasks" TO "service_role";
GRANT REFERENCES ON TABLE public."task_subtasks" TO "service_role";
GRANT SELECT ON TABLE public."task_subtasks" TO "service_role";
GRANT TRIGGER ON TABLE public."task_subtasks" TO "service_role";
GRANT TRUNCATE ON TABLE public."task_subtasks" TO "service_role";
GRANT UPDATE ON TABLE public."task_subtasks" TO "service_role";
GRANT DELETE ON TABLE public."tasks" TO "authenticated";
GRANT INSERT ON TABLE public."tasks" TO "authenticated";
GRANT SELECT ON TABLE public."tasks" TO "authenticated";
GRANT UPDATE ON TABLE public."tasks" TO "authenticated";
GRANT DELETE ON TABLE public."tasks" TO "service_role";
GRANT INSERT ON TABLE public."tasks" TO "service_role";
GRANT REFERENCES ON TABLE public."tasks" TO "service_role";
GRANT SELECT ON TABLE public."tasks" TO "service_role";
GRANT TRIGGER ON TABLE public."tasks" TO "service_role";
GRANT TRUNCATE ON TABLE public."tasks" TO "service_role";
GRANT UPDATE ON TABLE public."tasks" TO "service_role";
GRANT SELECT ON TABLE public."theme_catalog" TO "anon";
GRANT SELECT ON TABLE public."theme_catalog" TO "authenticated";
GRANT DELETE ON TABLE public."theme_catalog" TO "service_role";
GRANT INSERT ON TABLE public."theme_catalog" TO "service_role";
GRANT REFERENCES ON TABLE public."theme_catalog" TO "service_role";
GRANT SELECT ON TABLE public."theme_catalog" TO "service_role";
GRANT TRIGGER ON TABLE public."theme_catalog" TO "service_role";
GRANT TRUNCATE ON TABLE public."theme_catalog" TO "service_role";
GRANT UPDATE ON TABLE public."theme_catalog" TO "service_role";
GRANT DELETE ON TABLE public."user_devices" TO "authenticated";
GRANT INSERT ON TABLE public."user_devices" TO "authenticated";
GRANT SELECT ON TABLE public."user_devices" TO "authenticated";
GRANT UPDATE ON TABLE public."user_devices" TO "authenticated";
GRANT DELETE ON TABLE public."user_devices" TO "service_role";
GRANT INSERT ON TABLE public."user_devices" TO "service_role";
GRANT REFERENCES ON TABLE public."user_devices" TO "service_role";
GRANT SELECT ON TABLE public."user_devices" TO "service_role";
GRANT TRIGGER ON TABLE public."user_devices" TO "service_role";
GRANT TRUNCATE ON TABLE public."user_devices" TO "service_role";
GRANT UPDATE ON TABLE public."user_devices" TO "service_role";
GRANT SELECT ON TABLE public."user_preferences" TO "authenticated";
GRANT UPDATE ON TABLE public."user_preferences" TO "authenticated";
GRANT DELETE ON TABLE public."user_preferences" TO "service_role";
GRANT INSERT ON TABLE public."user_preferences" TO "service_role";
GRANT REFERENCES ON TABLE public."user_preferences" TO "service_role";
GRANT SELECT ON TABLE public."user_preferences" TO "service_role";
GRANT TRIGGER ON TABLE public."user_preferences" TO "service_role";
GRANT TRUNCATE ON TABLE public."user_preferences" TO "service_role";
GRANT UPDATE ON TABLE public."user_preferences" TO "service_role";
GRANT EXECUTE ON FUNCTION "private"."assert_financial_transaction_balanced"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."assert_financial_transaction_balanced"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."assert_planner_category_scope"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."assert_planner_category_scope"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."bump_note_version"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."bump_note_version"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."cancel_note_reminders_on_soft_delete"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."cancel_note_reminders_on_soft_delete"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."capture_note_revision"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."capture_note_revision"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."detach_sync_changes_from_device"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_confirmed_financial_transaction"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_confirmed_financial_transaction"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_currency"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_currency"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_installment"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_installment"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_invoice"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_credit_card_invoice"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_financial_account_archive"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."guard_financial_account_archive"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_financial_account_opening_balance"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."guard_financial_account_opening_balance"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."handle_new_auth_user"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."handle_new_auth_user"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."initialize_note_row"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."initialize_note_row"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_confirmed_financial_transaction_delete"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_confirmed_financial_transaction_delete"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."prevent_credit_card_invoice_payment_mutation"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."prevent_credit_card_invoice_payment_mutation"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_financial_entry_mutation"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_financial_entry_mutation"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."prevent_goal_type_change"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_goal_type_change"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."prevent_product_entitlement_map_change_after_sale"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."prevent_product_entitlement_map_change_after_sale"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_sold_product_type_change"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."prevent_sold_product_type_change"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."seed_default_financial_categories"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."seed_default_financial_categories"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."seed_default_notification_preferences"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."seed_default_planner_categories"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."seed_default_planner_categories"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."set_updated_at"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."set_updated_at"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."sync_financial_recurring_occurrence_status"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."sync_financial_recurring_occurrence_status"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_budget"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_budget"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_installment"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_installment"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_invoice_payment"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_invoice_payment"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_payment_account"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_credit_card_payment_account"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_entitlement_source"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_entitlement_source"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_category_update"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_category_update"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_entry"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_entry"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_goal_links"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_goal_links"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_recurring_occurrence"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_recurring_occurrence"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_recurring_rule"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_financial_recurring_rule"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_transaction"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_financial_transaction"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_financial_source"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_goal_financial_source"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_habit_link_type"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_goal_habit_link_type"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_milestone_type"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_milestone_type"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_goal_progress_entry"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_progress_entry"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_goal_task_link_type"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_goal_task_link_type"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_habit_checkin_schedule"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_habit_checkin_schedule"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_note_folder_hierarchy"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_note_folder_hierarchy"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_product_entitlement_item"() TO PUBLIC;
GRANT EXECUTE ON FUNCTION "private"."validate_product_entitlement_item"() TO "postgres";
GRANT EXECUTE ON FUNCTION "private"."validate_push_subscription_device"() TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."advance_sync_cursor"(p_device_id uuid, p_scope text, p_last_change_id bigint) TO "authenticated";
GRANT EXECUTE ON FUNCTION "public"."advance_sync_cursor"(p_device_id uuid, p_scope text, p_last_change_id bigint) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."advance_sync_cursor"(p_device_id uuid, p_scope text, p_last_change_id bigint) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."claim_notification_deliveries"(p_worker_id uuid, p_batch_size integer, p_lease_seconds integer) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."claim_notification_deliveries"(p_worker_id uuid, p_batch_size integer, p_lease_seconds integer) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."claim_notification_jobs"(p_worker_id uuid, p_batch_size integer, p_lease_seconds integer) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."claim_notification_jobs"(p_worker_id uuid, p_batch_size integer, p_lease_seconds integer) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."claim_paid_planner_purchases_for_current_user"() TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."claim_paid_planner_purchases_for_current_user"() TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."claim_paid_planner_purchases_for_current_user"() TO "authenticated";
GRANT EXECUTE ON FUNCTION "public"."consume_guest_checkout_attempt"(p_email_hash text) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."consume_guest_checkout_attempt"(p_email_hash text) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."finish_notification_delivery"(p_delivery_id uuid, p_lock_token uuid, p_outcome text, p_error_code text, p_provider_message_id text, p_provider_status_code smallint, p_elapsed_ms integer, p_retry_at timestamp with time zone) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."finish_notification_delivery"(p_delivery_id uuid, p_lock_token uuid, p_outcome text, p_error_code text, p_provider_message_id text, p_provider_status_code smallint, p_elapsed_ms integer, p_retry_at timestamp with time zone) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."finish_notification_job"(p_job_id uuid, p_lock_token uuid, p_succeeded boolean, p_error_code text, p_retry_at timestamp with time zone) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."finish_notification_job"(p_job_id uuid, p_lock_token uuid, p_succeeded boolean, p_error_code text, p_retry_at timestamp with time zone) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."process_mercadopago_order_event"(p_event_id text, p_event_type text, p_payload_hash text, p_order_id text, p_payment_id text, p_order_status text, p_payment_status text, p_total_amount numeric, p_payment_amount numeric, p_country_code text, p_payment_method_id text, p_payment_method_type text, p_external_reference text, p_live_mode boolean) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."process_mercadopago_order_event"(p_event_id text, p_event_type text, p_payload_hash text, p_order_id text, p_payment_id text, p_order_status text, p_payment_status text, p_total_amount numeric, p_payment_amount numeric, p_country_code text, p_payment_method_id text, p_payment_method_type text, p_external_reference text, p_live_mode boolean) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."process_mercadopago_payment_event"(p_event_id text, p_event_type text, p_payload_hash text, p_payment_id text, p_payment_status text, p_transaction_amount numeric, p_currency text, p_payment_method_id text, p_external_reference text, p_payer_email text, p_live_mode boolean) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."process_mercadopago_payment_event"(p_event_id text, p_event_type text, p_payload_hash text, p_payment_id text, p_payment_status text, p_transaction_amount numeric, p_currency text, p_payment_method_id text, p_external_reference text, p_payer_email text, p_live_mode boolean) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."purge_note_with_version"(p_note_id uuid, p_expected_version bigint) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."purge_note_with_version"(p_note_id uuid, p_expected_version bigint) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."purge_note_with_version"(p_note_id uuid, p_expected_version bigint) TO "authenticated";
GRANT EXECUTE ON FUNCTION "public"."record_sync_change"(p_user_id uuid, p_entity_type text, p_entity_id uuid, p_change_type text, p_entity_version bigint, p_source_device_id uuid, p_client_operation_id uuid, p_metadata jsonb) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."record_sync_change"(p_user_id uuid, p_entity_type text, p_entity_id uuid, p_change_type text, p_entity_version bigint, p_source_device_id uuid, p_client_operation_id uuid, p_metadata jsonb) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."set_note_deleted_with_version"(p_note_id uuid, p_expected_version bigint, p_deleted boolean, p_trash_expires_at timestamp with time zone) TO "postgres";
GRANT EXECUTE ON FUNCTION "public"."set_note_deleted_with_version"(p_note_id uuid, p_expected_version bigint, p_deleted boolean, p_trash_expires_at timestamp with time zone) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."set_note_deleted_with_version"(p_note_id uuid, p_expected_version bigint, p_deleted boolean, p_trash_expires_at timestamp with time zone) TO "authenticated";
GRANT EXECUTE ON FUNCTION "public"."update_note_with_version"(p_note_id uuid, p_expected_version bigint, p_title text, p_content_doc jsonb, p_content_text text, p_folder_id uuid, p_is_favorite boolean) TO "authenticated";
GRANT EXECUTE ON FUNCTION "public"."update_note_with_version"(p_note_id uuid, p_expected_version bigint, p_title text, p_content_doc jsonb, p_content_text text, p_folder_id uuid, p_is_favorite boolean) TO "service_role";
GRANT EXECUTE ON FUNCTION "public"."update_note_with_version"(p_note_id uuid, p_expected_version bigint, p_title text, p_content_doc jsonb, p_content_text text, p_folder_id uuid, p_is_favorite boolean) TO "postgres";
-- ============================================================================
-- SCHEMA PROVISÓRIO — SOMENTE TESTES LOCAIS. NÃO APLICAR NO SUPABASE REAL.
-- Ver README.md nesta pasta.
-- ============================================================================
begin;

create or replace function public.pz_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

-- Aplica RLS "dono do registro" e o gatilho de updated_at.
create or replace function public.pz_owned(tbl text) returns void
language plpgsql set search_path = '' as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  execute format('revoke all on public.%I from anon', tbl);
  execute format('create policy owner_all on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', tbl);
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name=tbl and column_name='updated_at') then
    execute format('create trigger touch before update on public.%I for each row execute function public.pz_touch_updated_at()', tbl);
  end if;
end $$;

-- ---------- preferências ----------
create table public.user_preferences (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  timezone text not null default 'America/Sao_Paulo',
  dashboard jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
select public.pz_owned('user_preferences');

-- ---------- categorias do planner ----------
create table public.planner_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  color text not null default '#8a6a2b' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id)
);
select public.pz_owned('planner_categories');

-- ---------- tarefas ----------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text check (char_length(description) <= 5000),
  due_date date,
  due_time time,
  priority text not null default 'normal' check (priority in ('urgent','high','normal','low')),
  status text not null default 'pending' check (status in ('pending','in_progress','done','archived')),
  category_id uuid,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (category_id, user_id) references public.planner_categories (id, user_id) on delete set null (category_id),
  check (due_time is null or due_date is not null)
);
create index on public.tasks (user_id, status, due_date);
select public.pz_owned('tasks');

create table public.task_subtasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  task_id uuid not null,
  title text not null check (char_length(title) between 1 and 200),
  done boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  foreign key (task_id, user_id) references public.tasks (id, user_id) on delete cascade
);
create index on public.task_subtasks (task_id);
select public.pz_owned('task_subtasks');

-- ---------- agenda ----------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text check (char_length(description) <= 5000),
  location text check (char_length(location) <= 300),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default false,
  category_id uuid,
  recurrence text not null default 'none' check (recurrence in ('none','daily','weekly','monthly','yearly')),
  recurrence_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (category_id, user_id) references public.planner_categories (id, user_id) on delete set null (category_id),
  check (ends_at >= starts_at)
);
create index on public.events (user_id, starts_at);
select public.pz_owned('events');

create table public.event_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  event_id uuid not null,
  minutes_before int not null check (minutes_before between 0 and 40320),
  created_at timestamptz not null default now(),
  unique (event_id, minutes_before),
  foreign key (event_id, user_id) references public.events (id, user_id) on delete cascade
);
select public.pz_owned('event_reminders');

-- ---------- hábitos ----------
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text check (char_length(description) <= 2000),
  category_id uuid,
  frequency text not null default 'daily' check (frequency in ('daily','weekly','custom')),
  weekdays smallint[] not null default '{}',
  times_per_week smallint check (times_per_week between 1 and 7),
  tracking text not null default 'check' check (tracking in ('check','quantity')),
  target numeric(10,2) check (target > 0),
  unit text check (char_length(unit) <= 20),
  paused_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (category_id, user_id) references public.planner_categories (id, user_id) on delete set null (category_id),
  check (frequency <> 'custom' or cardinality(weekdays) > 0),
  check (frequency <> 'weekly' or times_per_week is not null),
  check (weekdays <@ array[0,1,2,3,4,5,6]::smallint[])
);
select public.pz_owned('habits');

create table public.habit_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  habit_id uuid not null,
  entry_date date not null,
  value numeric(10,2) not null default 1 check (value >= 0),
  created_at timestamptz not null default now(),
  unique (habit_id, entry_date),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
select public.pz_owned('habit_entries');

-- ---------- metas ----------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text check (char_length(description) <= 5000),
  category_id uuid,
  due_date date,
  progress_mode text not null default 'steps' check (progress_mode in ('manual','steps')),
  manual_progress smallint not null default 0 check (manual_progress between 0 and 100),
  status text not null default 'active' check (status in ('active','completed','interrupted')),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (category_id, user_id) references public.planner_categories (id, user_id) on delete set null (category_id)
);
select public.pz_owned('goals');

create table public.goal_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  goal_id uuid not null,
  title text not null check (char_length(title) between 1 and 200),
  done boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);
select public.pz_owned('goal_steps');

-- ---------- anotações ----------
create table public.note_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id)
);
select public.pz_owned('note_folders');

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  content text not null default '' check (char_length(content) <= 100000),
  folder_id uuid,
  tags text[] not null default '{}',
  pinned boolean not null default false,
  favorite boolean not null default false,
  archived_at timestamptz,
  deleted_at timestamptz,
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (folder_id, user_id) references public.note_folders (id, user_id) on delete set null (folder_id),
  check (cardinality(tags) <= 20)
);
create index on public.notes (user_id, updated_at desc);
select public.pz_owned('notes');

-- ---------- finanças ----------
create table public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  name text not null check (char_length(name) between 1 and 60),
  kind text not null default 'checking' check (kind in ('checking','savings','wallet','investment','other')),
  opening_balance numeric(14,2) not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
select public.pz_owned('financial_accounts');

create table public.financial_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  name text not null check (char_length(name) between 1 and 40),
  kind text not null check (kind in ('income','expense')),
  color text not null default '#8a6a2b' check (color ~ '^#[0-9a-fA-F]{6}$'),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, kind, name),
  unique (id, user_id)
);
select public.pz_owned('financial_categories');

create table public.credit_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  name text not null check (char_length(name) between 1 and 60),
  credit_limit numeric(14,2) check (credit_limit >= 0),
  closing_day smallint check (closing_day between 1 and 31),
  due_day smallint check (due_day between 1 and 31),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
select public.pz_owned('credit_cards');

create table public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  kind text not null check (kind in ('income','expense','transfer','card_payment')),
  amount numeric(14,2) not null check (amount > 0),
  description text not null check (char_length(description) between 1 and 160),
  occurred_on date not null,
  status text not null default 'settled' check (status in ('settled','pending')),
  account_id uuid,
  destination_account_id uuid,
  card_id uuid,
  category_id uuid,
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (account_id, user_id) references public.financial_accounts (id, user_id),
  foreign key (destination_account_id, user_id) references public.financial_accounts (id, user_id),
  foreign key (card_id, user_id) references public.credit_cards (id, user_id),
  foreign key (category_id, user_id) references public.financial_categories (id, user_id),
  check (
    (kind = 'income' and account_id is not null and card_id is null and destination_account_id is null)
    or (kind = 'expense' and destination_account_id is null and ((account_id is null) <> (card_id is null)))
    or (kind = 'transfer' and account_id is not null and destination_account_id is not null
        and account_id <> destination_account_id and card_id is null and category_id is null)
    or (kind = 'card_payment' and account_id is not null and card_id is not null
        and destination_account_id is null and category_id is null)
  )
);
create index on public.financial_transactions (user_id, occurred_on desc);
select public.pz_owned('financial_transactions');

-- Categoria precisa ser do tipo certo (receita × despesa).
create or replace function public.pz_check_tx_category() returns trigger
language plpgsql set search_path = '' as $$
declare k text;
begin
  if new.category_id is null then return new; end if;
  select kind into k from public.financial_categories where id = new.category_id;
  if (new.kind = 'income' and k <> 'income') or (new.kind = 'expense' and k <> 'expense') then
    raise exception 'categoria incompatível com o tipo do lançamento' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger check_category before insert or update on public.financial_transactions
  for each row execute function public.pz_check_tx_category();

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  category_id uuid not null,
  month date not null check (extract(day from month) = 1),
  amount numeric(14,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id, month),
  foreign key (category_id, user_id) references public.financial_categories (id, user_id) on delete cascade
);
select public.pz_owned('budgets');

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  target_amount numeric(14,2) not null check (target_amount > 0),
  target_date date,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
select public.pz_owned('savings_goals');

create table public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete restrict,
  goal_id uuid not null,
  amount numeric(14,2) not null check (amount <> 0),
  contributed_on date not null,
  note text check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  foreign key (goal_id, user_id) references public.savings_goals (id, user_id) on delete cascade
);
select public.pz_owned('savings_contributions');

-- ---------- provisionamento ao criar conta (imita o real: preferências + categorias) ----------
create or replace function public.pz_provision_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  insert into public.planner_categories (user_id, name, color) values
    (new.id, 'Pessoal', '#7d5f22'), (new.id, 'Trabalho', '#24587e'), (new.id, 'Estudos', '#634a9b'),
    (new.id, 'Saúde', '#2e6a45'), (new.id, 'Casa', '#a2482a'), (new.id, 'Lazer', '#a82e59')
  on conflict do nothing;
  insert into public.financial_categories (user_id, name, kind, color) values
    (new.id, 'Salário', 'income', '#2e6a45'), (new.id, 'Renda extra', 'income', '#24587e'), (new.id, 'Outras receitas', 'income', '#634a9b'),
    (new.id, 'Moradia', 'expense', '#a2482a'), (new.id, 'Alimentação', 'expense', '#7d5f22'), (new.id, 'Transporte', 'expense', '#24587e'),
    (new.id, 'Saúde', 'expense', '#2e6a45'), (new.id, 'Educação', 'expense', '#634a9b'), (new.id, 'Lazer', 'expense', '#a82e59'),
    (new.id, 'Compras', 'expense', '#3b4149'), (new.id, 'Contas e serviços', 'expense', '#7a2b26'), (new.id, 'Outras despesas', 'expense', '#3b4149')
  on conflict do nothing;
  return new;
end $$;
revoke all on function public.pz_provision_user() from public, anon, authenticated;
create trigger pz_on_auth_user_created after insert on auth.users
  for each row execute function public.pz_provision_user();

commit;

-- ============================================================================
-- FUNÇÕES DO SCHEMA `private` — RECONSTRUÇÃO LOCAL (NÃO É O CÓDIGO REAL)
--
-- O snapshot do banco real lista os 89 gatilhos e as funções que eles chamam,
-- mas NÃO traz o corpo das 44 funções do schema `private` nem o gatilho de
-- provisionamento em auth.users. Este arquivo reconstrói SOMENTE o que dá
-- para inferir com segurança; todas as demais funções viram stubs neutros
-- (gerados por build-schema.mjs), que NÃO aplicam as validações reais.
--
-- Consequência: a réplica local é MAIS PERMISSIVA que o banco real nas regras
-- implementadas por gatilhos (financeiro, metas, hábitos, pastas de notas...).
-- Ver docs/REAL_SCHEMA_COMPARISON.md §4.
--
-- Uso exclusivo no Supabase LOCAL. NUNCA aplicar no projeto real.
-- ============================================================================

-- [INFERIDO — padrão universal] 39 gatilhos "*_set_updated_at" BEFORE UPDATE.
create or replace function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end $$;

-- [INFERIDO das RPCs reais update/set_note_deleted_with_version] As RPCs fazem
-- UPDATE ... WHERE version = esperado e devolvem n.version como "new_version",
-- portanto o gatilho BEFORE UPDATE incrementa a versão.
create or replace function private.bump_note_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  return new;
end $$;

-- [INFERIDO do nome e das restrições] BEFORE INSERT em notes: campos de
-- sistema começam no estado inicial (versão 1, fora da lixeira).
create or replace function private.initialize_note_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := 1;
  new.deleted_at := null;
  new.trash_expires_at := null;
  return new;
end $$;

-- [INFERIDO do nome e do argumento] Gatilhos em tasks, habits, goals,
-- calendar_events e task_recurrence_rules passam o escopo esperado
-- ('task', 'habit', 'goal', 'calendar'): a categoria precisa ser do mesmo
-- usuário e do mesmo escopo.
create or replace function private.assert_planner_category_scope() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.category_id is not null and not exists (
    select 1 from public.planner_categories c
    where c.id = new.category_id and c.user_id = new.user_id and c.scope = tg_argv[0]
  ) then
    raise exception 'Categoria inválida para este tipo de registro.' using errcode = '23514';
  end if;
  return new;
end $$;

-- [CONFIRMADO PELO RELATÓRIO, CORPO RECONSTRUÍDO] DB_STATE_RECONCILIATION §13:
-- criar um usuário no Auth cria perfil e preferências (pt-BR, BRL,
-- America/Sao_Paulo — que são os padrões das colunas). O gatilho real fica no
-- schema auth e não aparece no snapshot (que cobre só `public`). O nome de
-- exibição vem dos metadados do cadastro (display_name), se houver.
create or replace function private.provision_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80), ''));
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end $$;

drop trigger if exists pz_local_on_auth_user_created on auth.users;
create trigger pz_local_on_auth_user_created
  after insert on auth.users
  for each row execute function private.provision_new_user();

-- [NÃO RECONSTRUÍDO — conteúdo desconhecido] seed_default_planner_categories
-- (15 categorias, segundo o relatório), seed_default_financial_categories e
-- seed_default_notification_preferences (9 preferências) ficam como stubs: os
-- nomes, cores e tipos reais não constam do snapshot.

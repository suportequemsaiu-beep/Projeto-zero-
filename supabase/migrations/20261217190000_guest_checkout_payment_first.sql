-- Guest checkout: buyer pays first; account is created/claimed only after confirmed payment.
alter table public.purchases
  add column if not exists checkout_token_hash text;

alter table public.purchases
  add constraint purchases_checkout_token_hash_check
  check (checkout_token_hash is null or checkout_token_hash ~ '^[a-f0-9]{64}$');

create unique index if not exists purchases_one_active_mercado_pago_per_email
on public.purchases (lower(buyer_email), provider)
where provider = 'mercado_pago'
  and status in ('created', 'pending');

create table if not exists public.checkout_email_rate_limits (
  email_hash text primary key check (email_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null default pg_catalog.now(),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  updated_at timestamptz not null default pg_catalog.now()
);

alter table public.checkout_email_rate_limits enable row level security;
revoke all on public.checkout_email_rate_limits from public, anon, authenticated;
grant all on public.checkout_email_rate_limits to service_role;

create or replace function public.consume_guest_checkout_attempt(p_email_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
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
$function$;

revoke all on function public.consume_guest_checkout_attempt(text) from public, anon, authenticated;
grant execute on function public.consume_guest_checkout_attempt(text) to service_role;

-- 20261216: validate Mercado Pago Pix payments and grant planner access atomically.
-- Only service_role may call this function, from the signed webhook handler.
create or replace function public.process_mercadopago_payment_event(
  p_event_id text,
  p_event_type text,
  p_payload_hash text,
  p_payment_id text,
  p_payment_status text,
  p_transaction_amount numeric,
  p_currency text,
  p_payment_method_id text,
  p_external_reference text,
  p_payer_email text,
  p_live_mode boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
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
$function$;

revoke all on function public.process_mercadopago_payment_event(
  text, text, text, text, text, numeric, text, text, text, text, boolean
) from public, anon, authenticated;

grant execute on function public.process_mercadopago_payment_event(
  text, text, text, text, text, numeric, text, text, text, text, boolean
) to service_role;


create or replace function public.claim_paid_planner_purchases_for_current_user()
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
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
  select pg_catalog.coalesce(pg_catalog.array_agg(c.id), array[]::uuid[])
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
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = any(v_purchase_ids)
    );

  insert into public.entitlements (
    user_id, resource_type, theme_id, purchase_item_id, status
  )
  select
    v_user_id,
    pei.resource_type,
    pei.theme_id,
    pi.id,
    'active'
  from public.purchase_items pi
  join public.product_entitlement_items pei
    on pei.product_id = pi.product_id
  where pi.purchase_id = any(v_purchase_ids)
    and not exists (
      select 1
      from public.entitlements e
      where e.purchase_item_id = pi.id
        and e.resource_type = pei.resource_type
        and e.theme_id is not distinct from pei.theme_id
    );

  return v_claimed_count;
end;
$function$;

revoke all on function public.claim_paid_planner_purchases_for_current_user() from public, anon;
grant execute on function public.claim_paid_planner_purchases_for_current_user() to authenticated;

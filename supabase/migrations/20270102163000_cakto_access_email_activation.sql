-- Allow a Cakto purchase to grant its license to a separately chosen account email.
-- The payer email remains the authoritative Cakto webhook identity. The access email
-- is selected before checkout and must be verified by Supabase Auth before claiming.

alter table public.purchases
  add column if not exists access_email text;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'purchases_access_email_format_check'
      and conrelid = 'public.purchases'::regclass
  ) then
    alter table public.purchases
      add constraint purchases_access_email_format_check
      check (
        access_email is null
        or (
          pg_catalog.length(access_email) between 3 and 320
          and access_email = pg_catalog.lower(pg_catalog.btrim(access_email))
          and access_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
        )
      );
  end if;
end
$$;

create index if not exists purchases_cakto_access_email_paid_idx
  on public.purchases (pg_catalog.lower(access_email), created_at desc)
  where provider = 'cakto'
    and status = 'paid'
    and user_id is null;

-- Versioned RPC keeps the existing function contract intact for older clients.
create or replace function public.create_cakto_guest_purchase_v2(
  p_email text,
  p_access_email text,
  p_checkout_token_hash text,
  p_email_hash text,
  p_guardian_attested_at timestamptz
)
returns table (
  purchase_id uuid,
  status text,
  amount numeric,
  currency text,
  account_linked boolean,
  access_email text
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_email text := pg_catalog.lower(pg_catalog.btrim(p_email));
  v_access_email text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_access_email, p_email)));
  v_product public.products%rowtype;
  v_purchase_id uuid;
begin
  if v_email is null
     or pg_catalog.length(v_email) < 3
     or pg_catalog.length(v_email) > 320
     or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or v_access_email is null
     or pg_catalog.length(v_access_email) < 3
     or pg_catalog.length(v_access_email) > 320
     or v_access_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or p_checkout_token_hash is null
     or p_checkout_token_hash !~ '^[a-f0-9]{64}$'
     or p_email_hash is null
     or p_email_hash !~ '^[a-f0-9]{64}$'
     or p_guardian_attested_at is null then
    raise exception 'Dados do checkout inválidos.' using errcode = '22023';
  end if;

  if not public.consume_guest_checkout_attempt(p_email_hash) then
    raise exception 'Limite de tentativas atingido. Tente novamente mais tarde.' using errcode = 'P0001';
  end if;

  -- A paid purchase is never reassigned by a new anonymous checkout request.
  select p.id
    into v_purchase_id
  from public.purchases p
  where p.provider in ('mercado_pago', 'cakto')
    and p.status = 'paid'
    and pg_catalog.lower(p.buyer_email) = v_email
    and exists (
      select 1
      from public.purchase_items pi
      join public.products pr on pr.id = pi.product_id
      where pi.purchase_id = p.id
        and pr.sku = 'SUA-PRANCHETA-DIGITAL-001'
    )
  order by p.created_at desc
  limit 1
  for update;

  if found then
    return query
      select p.id, p.status, p.total_amount, p.currency,
        (p.user_id is not null), coalesce(p.access_email, p.buyer_email)
      from public.purchases p
      where p.id = v_purchase_id;
    return;
  end if;

  if exists (
    select 1
    from public.purchases p
    where p.provider in ('mercado_pago', 'cakto')
      and p.status in ('created', 'pending')
      and pg_catalog.lower(p.buyer_email) = v_email
      and exists (
        select 1
        from public.purchase_items pi
        join public.products pr on pr.id = pi.product_id
        where pi.purchase_id = p.id
          and pr.sku = 'SUA-PRANCHETA-DIGITAL-001'
      )
  ) then
    raise exception 'Já existe um pagamento em andamento para este e-mail. Retome a tentativa anterior.' using errcode = '23505';
  end if;

  select pr.*
    into v_product
  from public.products pr
  where pr.sku = 'SUA-PRANCHETA-DIGITAL-001'
  limit 1;

  if not found
     or v_product.status <> 'published'
     or v_product.current_price <> 23
     or v_product.currency <> 'BRL'
     or v_product.billing_interval <> 'one_time' then
    raise exception 'A oferta da Prancheta não está publicada ou não corresponde ao preço configurado.' using errcode = '23514';
  end if;

  insert into public.purchases (
    user_id, buyer_email, access_email, provider, provider_order_id, idempotency_key,
    status, currency, subtotal_amount, discount_amount, total_amount,
    checkout_token_hash, buyer_guardian_attested_at, updated_at
  )
  values (
    null, v_email, v_access_email, 'cakto', null, gen_random_uuid()::text,
    'created', 'BRL', 23, 0, 23,
    p_checkout_token_hash, p_guardian_attested_at, pg_catalog.now()
  )
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id, product_id, quantity, unit_amount, line_total,
    currency, product_snapshot
  )
  values (
    v_purchase_id, v_product.id, 1, 23, 23, 'BRL',
    pg_catalog.jsonb_build_object(
      'sku', v_product.sku,
      'slug', v_product.slug,
      'name', v_product.name,
      'price', 23,
      'currency', 'BRL',
      'billing_interval', 'one_time'
    )
  );

  insert into public.payment_attempts (
    purchase_id, user_id, provider, provider_payment_id,
    amount, currency, status
  )
  values (v_purchase_id, null, 'cakto', null, 23, 'BRL', 'pending');

  return query
    select p.id, p.status, p.total_amount, p.currency, false, p.access_email
    from public.purchases p
    where p.id = v_purchase_id;
end;
$function$;

revoke all on function public.create_cakto_guest_purchase_v2(text, text, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_cakto_guest_purchase_v2(text, text, text, text, timestamptz)
  to service_role;

-- Keep legacy Mercado Pago purchase claims tied to the payer email.
-- New Cakto purchase claims use the separately selected, verified access email.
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
      and p.status = 'paid'
      and p.provider in ('mercado_pago', 'cakto')
      and (
        (
          p.provider = 'mercado_pago'
          and pg_catalog.lower(p.buyer_email) = v_email
        )
        or
        (
          p.provider = 'cakto'
          and pg_catalog.lower(coalesce(p.access_email, p.buyer_email)) = v_email
        )
      )
      and exists (
        select 1
        from public.purchase_items pi
        join public.products pr on pr.id = pi.product_id
        where pi.purchase_id = p.id
          and pr.sku = 'SUA-PRANCHETA-DIGITAL-001'
      )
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

-- Cakto hosted checkout provider.
-- Keep Mercado Pago records intact; new guest purchases are isolated by provider.

create unique index if not exists purchases_one_active_cakto_per_email
  on public.purchases (lower(buyer_email), provider)
  where provider = 'cakto'
    and status in ('created', 'pending');

create or replace function public.create_cakto_guest_purchase(
  p_email text,
  p_checkout_token_hash text,
  p_email_hash text,
  p_guardian_attested_at timestamptz
)
returns table (
  purchase_id uuid,
  status text,
  amount numeric,
  currency text
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_email text := pg_catalog.lower(pg_catalog.btrim(p_email));
  v_product public.products%rowtype;
  v_purchase_id uuid;
begin
  if v_email is null
     or pg_catalog.length(v_email) < 3
     or pg_catalog.length(v_email) > 320
     or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or p_checkout_token_hash is null
     or p_checkout_token_hash !~ '^[a-f0-9]{64}
    raise exception 'Dados do checkout inválidos.' using errcode = '22023';
  end if;

  if not public.consume_guest_checkout_attempt(p_email_hash) then
    raise exception 'Limite de tentativas atingido. Tente novamente mais tarde.' using errcode = 'P0001';
  end if;

  -- If this email already paid but has not yet claimed the purchase, let it
  -- recover the account-claim flow without creating a duplicate charge.
  select p.id
    into v_purchase_id
  from public.purchases p
  where p.provider = 'cakto'
    and p.status = 'paid'
    and p.user_id is null
    and pg_catalog.lower(p.buyer_email) = v_email
  order by p.created_at desc
  limit 1
  for update;

  if found then
    update public.purchases p
      set checkout_token_hash = p_checkout_token_hash,
          buyer_guardian_attested_at = p_guardian_attested_at,
          updated_at = pg_catalog.now()
    where p.id = v_purchase_id;

    return query
      select p.id, p.status, p.total_amount, p.currency
      from public.purchases p
      where p.id = v_purchase_id;
    return;
  end if;

  if exists (
    select 1
    from public.purchases p
    where p.provider = 'cakto'
      and p.status in ('created', 'pending')
      and pg_catalog.lower(p.buyer_email) = v_email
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
    user_id,
    buyer_email,
    provider,
    provider_order_id,
    idempotency_key,
    status,
    currency,
    subtotal_amount,
    discount_amount,
    total_amount,
    checkout_token_hash,
    buyer_guardian_attested_at,
    updated_at
  )
  values (
    null,
    v_email,
    'cakto',
    null,
    gen_random_uuid()::text,
    'created',
    'BRL',
    23,
    0,
    23,
    p_checkout_token_hash,
    p_guardian_attested_at,
    pg_catalog.now()
  )
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id,
    product_id,
    quantity,
    unit_amount,
    line_total,
    currency,
    product_snapshot
  )
  values (
    v_purchase_id,
    v_product.id,
    1,
    23,
    23,
    'BRL',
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
    purchase_id,
    user_id,
    provider,
    provider_payment_id,
    amount,
    currency,
    status
  )
  values (
    v_purchase_id,
    null,
    'cakto',
    null,
    23,
    'BRL',
    'pending'
  );

  return query
    select p.id, p.status, p.total_amount, p.currency
    from public.purchases p
    where p.id = v_purchase_id;
end;
$function$;

revoke all on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  to service_role;

create or replace function public.process_cakto_order_event(
  p_event_id text,
  p_event_type text,
  p_payload_hash text,
  p_order_id text,
  p_order_status text,
  p_amount numeric,
  p_currency text,
  p_payment_method text,
  p_buyer_email text,
  p_checkout_token_hash text
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_purchase public.purchases%rowtype;
  v_attempt public.payment_attempts%rowtype;
  v_event_id uuid;
  v_existing_status text;
  v_order_status text := coalesce(p_order_status, '');
  v_event_type text := coalesce(p_event_type, '');
  v_purchase_status text;
  v_attempt_status text;
begin
  if nullif(pg_catalog.btrim(p_event_id), '') is null
     or nullif(pg_catalog.btrim(p_order_id), '') is null
     or nullif(pg_catalog.btrim(p_payload_hash), '') is null
     or nullif(pg_catalog.btrim(p_checkout_token_hash), '') is null
     or p_checkout_token_hash !~ '^[a-f0-9]{64}$'
     or nullif(pg_catalog.btrim(p_buyer_email), '') is null then
    raise exception 'Dados obrigatórios do evento Cakto ausentes.' using errcode = '22023';
  end if;

  if p_event_type not in (
    'purchase_approved',
    'purchase_refused',
    'refund',
    'chargeback',
    'pix_gerado',
    'pix_expirado'
  ) then
    raise exception 'Evento Cakto não suportado.' using errcode = '22023';
  end if;

  if p_currency is distinct from 'BRL'
     or p_amount is distinct from 23
     or p_payment_method not in ('pix', 'credit_card', 'threeDs') then
    raise exception 'Moeda, valor ou método de pagamento não correspondem à oferta.' using errcode = '23514';
  end if;

  select p.*
    into v_purchase
  from public.purchases p
  where p.provider = 'cakto'
    and p.checkout_token_hash = p_checkout_token_hash
    and pg_catalog.lower(p.buyer_email) = pg_catalog.lower(p_buyer_email)
  for update;

  if not found then
    raise exception 'O callback não corresponde a um checkout pendente conhecido.' using errcode = 'P0002';
  end if;

  if v_purchase.provider_order_id is not null
     and v_purchase.provider_order_id is distinct from p_order_id then
    raise exception 'O pedido Cakto já está associado a outra referência.' using errcode = '23514';
  end if;

  select pa.*
    into v_attempt
  from public.payment_attempts pa
  where pa.purchase_id = v_purchase.id
    and pa.provider = 'cakto'
  order by pa.created_at desc
  limit 1
  for update;

  if not found
     or v_purchase.user_id is distinct from v_attempt.user_id
     or v_attempt.amount is distinct from p_amount
     or v_attempt.currency is distinct from p_currency then
    raise exception 'A tentativa de pagamento não corresponde à compra.' using errcode = '23514';
  end if;

  insert into public.payment_events (
    provider,
    provider_event_id,
    event_type,
    payload_hash,
    processing_status
  )
  values (
    'cakto',
    p_event_id,
    v_event_type,
    p_payload_hash,
    'processing'
  )
  on conflict (provider, provider_event_id) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select pe.id, pe.processing_status
      into v_event_id, v_existing_status
    from public.payment_events pe
    where pe.provider = 'cakto'
      and pe.provider_event_id = p_event_id
    for update;

    if v_existing_status = 'processed' then
      return 'duplicate';
    end if;

    update public.payment_events
      set processing_status = 'processing',
          event_type = v_event_type,
          payload_hash = p_payload_hash,
          failure_code = null
    where id = v_event_id;
  end if;

  update public.purchases
    set provider_order_id = p_order_id,
        updated_at = pg_catalog.now()
  where id = v_purchase.id
    and provider_order_id is null;

  if v_event_type = 'purchase_approved' then
    if v_order_status is distinct from 'paid' then
      raise exception 'A compra aprovada não está marcada como paga.' using errcode = '23514';
    end if;

    if v_purchase.status in ('refunded', 'chargeback', 'disputed') then
      -- A Cakto pode reenviar purchase_approved quando uma contestação é
      -- revertida a favor do vendedor; a assinatura do webhook foi validada.
      null;
    end if;

    update public.payment_attempts
      set provider_payment_id = p_order_id,
          status = 'settled',
          authorized_at = coalesce(authorized_at, pg_catalog.now()),
          settled_at = coalesce(settled_at, pg_catalog.now()),
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'paid',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    if v_purchase.user_id is not null then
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
        user_id,
        resource_type,
        theme_id,
        purchase_item_id,
        status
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
    end if;

    v_attempt_status := 'settled';
    v_purchase_status := 'paid';

  elsif v_event_type = 'refund' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'cakto_refunded'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'refunded';
    v_purchase_status := 'refunded';

  elsif v_event_type = 'chargeback' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = case when v_order_status = 'MED'
            then 'cakto_med'
            else 'cakto_chargeback'
          end
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := case when v_order_status = 'MED' then 'disputed' else 'chargeback' end;
    v_purchase_status := v_attempt_status;

  elsif v_event_type in ('purchase_refused', 'pix_expirado') then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = case when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end,
            failed_at = case when v_event_type = 'purchase_refused' then pg_catalog.now() else failed_at end,
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'cancelled',
            updated_at = pg_catalog.now()
      where id = v_purchase.id;
    end if;

    v_attempt_status := case when v_purchase.status = 'paid' then 'settled'
      when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end;
    v_purchase_status := v_purchase.status;

  elsif v_event_type = 'pix_gerado' then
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

    v_attempt_status := v_attempt.status;
    v_purchase_status := v_purchase.status;

  end if;

  update public.payment_events
    set processing_status = 'processed',
        processed_at = pg_catalog.now(),
        failure_code = null
  where id = v_event_id;

  return coalesce(v_purchase_status, 'ignored') || ':' || coalesce(v_attempt_status, 'ignored');
end;
$function$;

revoke all on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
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
      and p.provider in ('mercado_pago', 'cakto')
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

     or p_email_hash is null
     or p_email_hash !~ '^[a-f0-9]{64}
    raise exception 'Dados do checkout inválidos.' using errcode = '22023';
  end if;

  v_rate_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(v_email, 'UTF8'), 'sha256'),
    'hex'
  );

  if not public.consume_guest_checkout_attempt(v_rate_hash) then
    raise exception 'Limite de tentativas atingido. Tente novamente mais tarde.' using errcode = 'P0001';
  end if;

  -- If this email already paid but has not yet claimed the purchase, let it
  -- recover the account-claim flow without creating a duplicate charge.
  select p.id
    into v_purchase_id
  from public.purchases p
  where p.provider = 'cakto'
    and p.status = 'paid'
    and p.user_id is null
    and pg_catalog.lower(p.buyer_email) = v_email
  order by p.created_at desc
  limit 1
  for update;

  if found then
    update public.purchases p
      set checkout_token_hash = p_checkout_token_hash,
          buyer_guardian_attested_at = p_guardian_attested_at,
          updated_at = pg_catalog.now()
    where p.id = v_purchase_id;

    return query
      select p.id, p.status, p.total_amount, p.currency
      from public.purchases p
      where p.id = v_purchase_id;
    return;
  end if;

  if exists (
    select 1
    from public.purchases p
    where p.provider = 'cakto'
      and p.status in ('created', 'pending')
      and pg_catalog.lower(p.buyer_email) = v_email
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
    user_id,
    buyer_email,
    provider,
    provider_order_id,
    idempotency_key,
    status,
    currency,
    subtotal_amount,
    discount_amount,
    total_amount,
    checkout_token_hash,
    buyer_guardian_attested_at,
    updated_at
  )
  values (
    null,
    v_email,
    'cakto',
    null,
    gen_random_uuid()::text,
    'created',
    'BRL',
    23,
    0,
    23,
    p_checkout_token_hash,
    p_guardian_attested_at,
    pg_catalog.now()
  )
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id,
    product_id,
    quantity,
    unit_amount,
    line_total,
    currency,
    product_snapshot
  )
  values (
    v_purchase_id,
    v_product.id,
    1,
    23,
    23,
    'BRL',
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
    purchase_id,
    user_id,
    provider,
    provider_payment_id,
    amount,
    currency,
    status
  )
  values (
    v_purchase_id,
    null,
    'cakto',
    null,
    23,
    'BRL',
    'pending'
  );

  return query
    select p.id, p.status, p.total_amount, p.currency
    from public.purchases p
    where p.id = v_purchase_id;
end;
$function$;

revoke all on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  to service_role;

create or replace function public.process_cakto_order_event(
  p_event_id text,
  p_event_type text,
  p_payload_hash text,
  p_order_id text,
  p_order_status text,
  p_amount numeric,
  p_currency text,
  p_payment_method text,
  p_buyer_email text,
  p_checkout_token_hash text
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_purchase public.purchases%rowtype;
  v_attempt public.payment_attempts%rowtype;
  v_event_id uuid;
  v_existing_status text;
  v_order_status text := coalesce(p_order_status, '');
  v_event_type text := coalesce(p_event_type, '');
  v_purchase_status text;
  v_attempt_status text;
begin
  if nullif(pg_catalog.btrim(p_event_id), '') is null
     or nullif(pg_catalog.btrim(p_order_id), '') is null
     or nullif(pg_catalog.btrim(p_payload_hash), '') is null
     or nullif(pg_catalog.btrim(p_checkout_token_hash), '') is null
     or p_checkout_token_hash !~ '^[a-f0-9]{64}$'
     or nullif(pg_catalog.btrim(p_buyer_email), '') is null then
    raise exception 'Dados obrigatórios do evento Cakto ausentes.' using errcode = '22023';
  end if;

  if p_event_type not in (
    'purchase_approved',
    'purchase_refused',
    'refund',
    'chargeback',
    'pix_gerado',
    'pix_expirado'
  ) then
    raise exception 'Evento Cakto não suportado.' using errcode = '22023';
  end if;

  if p_currency is distinct from 'BRL'
     or p_amount is distinct from 23
     or p_payment_method not in ('pix', 'credit_card') then
    raise exception 'Moeda, valor ou método de pagamento não correspondem à oferta.' using errcode = '23514';
  end if;

  select p.*
    into v_purchase
  from public.purchases p
  where p.provider = 'cakto'
    and p.checkout_token_hash = p_checkout_token_hash
    and pg_catalog.lower(p.buyer_email) = pg_catalog.lower(p_buyer_email)
  for update;

  if not found then
    raise exception 'O callback não corresponde a um checkout pendente conhecido.' using errcode = 'P0002';
  end if;

  if v_purchase.provider_order_id is not null
     and v_purchase.provider_order_id is distinct from p_order_id then
    raise exception 'O pedido Cakto já está associado a outra referência.' using errcode = '23514';
  end if;

  select pa.*
    into v_attempt
  from public.payment_attempts pa
  where pa.purchase_id = v_purchase.id
    and pa.provider = 'cakto'
  order by pa.created_at desc
  limit 1
  for update;

  if not found
     or v_purchase.user_id is distinct from v_attempt.user_id
     or v_attempt.amount is distinct from p_amount
     or v_attempt.currency is distinct from p_currency then
    raise exception 'A tentativa de pagamento não corresponde à compra.' using errcode = '23514';
  end if;

  insert into public.payment_events (
    provider,
    provider_event_id,
    event_type,
    payload_hash,
    processing_status
  )
  values (
    'cakto',
    p_event_id,
    v_event_type,
    p_payload_hash,
    'processing'
  )
  on conflict (provider, provider_event_id) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select pe.id, pe.processing_status
      into v_event_id, v_existing_status
    from public.payment_events pe
    where pe.provider = 'cakto'
      and pe.provider_event_id = p_event_id
    for update;

    if v_existing_status = 'processed' then
      return 'duplicate';
    end if;

    update public.payment_events
      set processing_status = 'processing',
          event_type = v_event_type,
          payload_hash = p_payload_hash,
          failure_code = null
    where id = v_event_id;
  end if;

  update public.purchases
    set provider_order_id = p_order_id,
        updated_at = pg_catalog.now()
  where id = v_purchase.id
    and provider_order_id is null;

  if v_event_type = 'purchase_approved' then
    if v_order_status is distinct from 'paid' then
      raise exception 'A compra aprovada não está marcada como paga.' using errcode = '23514';
    end if;

    if v_purchase.status in ('refunded', 'chargeback', 'disputed') then
      -- A Cakto pode reenviar purchase_approved quando uma contestação é
      -- revertida a favor do vendedor; a assinatura do webhook foi validada.
      null;
    end if;

    update public.payment_attempts
      set provider_payment_id = p_order_id,
          status = 'settled',
          authorized_at = coalesce(authorized_at, pg_catalog.now()),
          settled_at = coalesce(settled_at, pg_catalog.now()),
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'paid',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    if v_purchase.user_id is not null then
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
        user_id,
        resource_type,
        theme_id,
        purchase_item_id,
        status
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
    end if;

    v_attempt_status := 'settled';
    v_purchase_status := 'paid';

  elsif v_event_type = 'refund' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'cakto_refunded'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'refunded';
    v_purchase_status := 'refunded';

  elsif v_event_type = 'chargeback' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = case when v_order_status = 'MED'
            then 'cakto_med'
            else 'cakto_chargeback'
          end
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := case when v_order_status = 'MED' then 'disputed' else 'chargeback' end;
    v_purchase_status := v_attempt_status;

  elsif v_event_type in ('purchase_refused', 'pix_expirado') then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = case when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end,
            failed_at = case when v_event_type = 'purchase_refused' then pg_catalog.now() else failed_at end,
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'cancelled',
            updated_at = pg_catalog.now()
      where id = v_purchase.id;
    end if;

    v_attempt_status := case when v_purchase.status = 'paid' then 'settled'
      when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end;
    v_purchase_status := v_purchase.status;

  elsif v_event_type = 'pix_gerado' then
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

    v_attempt_status := v_attempt.status;
    v_purchase_status := v_purchase.status;

  end if;

  update public.payment_events
    set processing_status = 'processed',
        processed_at = pg_catalog.now(),
        failure_code = null
  where id = v_event_id;

  return coalesce(v_purchase_status, 'ignored') || ':' || coalesce(v_attempt_status, 'ignored');
end;
$function$;

revoke all on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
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
      and p.provider in ('mercado_pago', 'cakto')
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

     or p_guardian_attested_at is null then
    raise exception 'Dados do checkout inválidos.' using errcode = '22023';
  end if;

  v_rate_hash := pg_catalog.encode(
    extensions.digest(pg_catalog.convert_to(v_email, 'UTF8'), 'sha256'),
    'hex'
  );

  if not public.consume_guest_checkout_attempt(v_rate_hash) then
    raise exception 'Limite de tentativas atingido. Tente novamente mais tarde.' using errcode = 'P0001';
  end if;

  -- If this email already paid but has not yet claimed the purchase, let it
  -- recover the account-claim flow without creating a duplicate charge.
  select p.id
    into v_purchase_id
  from public.purchases p
  where p.provider = 'cakto'
    and p.status = 'paid'
    and p.user_id is null
    and pg_catalog.lower(p.buyer_email) = v_email
  order by p.created_at desc
  limit 1
  for update;

  if found then
    update public.purchases p
      set checkout_token_hash = p_checkout_token_hash,
          buyer_guardian_attested_at = p_guardian_attested_at,
          updated_at = pg_catalog.now()
    where p.id = v_purchase_id;

    return query
      select p.id, p.status, p.total_amount, p.currency
      from public.purchases p
      where p.id = v_purchase_id;
    return;
  end if;

  if exists (
    select 1
    from public.purchases p
    where p.provider = 'cakto'
      and p.status in ('created', 'pending')
      and pg_catalog.lower(p.buyer_email) = v_email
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
    user_id,
    buyer_email,
    provider,
    provider_order_id,
    idempotency_key,
    status,
    currency,
    subtotal_amount,
    discount_amount,
    total_amount,
    checkout_token_hash,
    buyer_guardian_attested_at,
    updated_at
  )
  values (
    null,
    v_email,
    'cakto',
    null,
    gen_random_uuid()::text,
    'created',
    'BRL',
    23,
    0,
    23,
    p_checkout_token_hash,
    p_guardian_attested_at,
    pg_catalog.now()
  )
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id,
    product_id,
    quantity,
    unit_amount,
    line_total,
    currency,
    product_snapshot
  )
  values (
    v_purchase_id,
    v_product.id,
    1,
    23,
    23,
    'BRL',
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
    purchase_id,
    user_id,
    provider,
    provider_payment_id,
    amount,
    currency,
    status
  )
  values (
    v_purchase_id,
    null,
    'cakto',
    null,
    23,
    'BRL',
    'pending'
  );

  return query
    select p.id, p.status, p.total_amount, p.currency
    from public.purchases p
    where p.id = v_purchase_id;
end;
$function$;

revoke all on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_cakto_guest_purchase(text, text, text, timestamptz)
  to service_role;

create or replace function public.process_cakto_order_event(
  p_event_id text,
  p_event_type text,
  p_payload_hash text,
  p_order_id text,
  p_order_status text,
  p_amount numeric,
  p_currency text,
  p_payment_method text,
  p_buyer_email text,
  p_checkout_token_hash text
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_purchase public.purchases%rowtype;
  v_attempt public.payment_attempts%rowtype;
  v_event_id uuid;
  v_existing_status text;
  v_order_status text := coalesce(p_order_status, '');
  v_event_type text := coalesce(p_event_type, '');
  v_purchase_status text;
  v_attempt_status text;
begin
  if nullif(pg_catalog.btrim(p_event_id), '') is null
     or nullif(pg_catalog.btrim(p_order_id), '') is null
     or nullif(pg_catalog.btrim(p_payload_hash), '') is null
     or nullif(pg_catalog.btrim(p_checkout_token_hash), '') is null
     or p_checkout_token_hash !~ '^[a-f0-9]{64}$'
     or nullif(pg_catalog.btrim(p_buyer_email), '') is null then
    raise exception 'Dados obrigatórios do evento Cakto ausentes.' using errcode = '22023';
  end if;

  if p_event_type not in (
    'purchase_approved',
    'purchase_refused',
    'refund',
    'chargeback',
    'pix_gerado',
    'pix_expirado'
  ) then
    raise exception 'Evento Cakto não suportado.' using errcode = '22023';
  end if;

  if p_currency is distinct from 'BRL'
     or p_amount is distinct from 23
     or p_payment_method not in ('pix', 'credit_card') then
    raise exception 'Moeda, valor ou método de pagamento não correspondem à oferta.' using errcode = '23514';
  end if;

  select p.*
    into v_purchase
  from public.purchases p
  where p.provider = 'cakto'
    and p.checkout_token_hash = p_checkout_token_hash
    and pg_catalog.lower(p.buyer_email) = pg_catalog.lower(p_buyer_email)
  for update;

  if not found then
    raise exception 'O callback não corresponde a um checkout pendente conhecido.' using errcode = 'P0002';
  end if;

  if v_purchase.provider_order_id is not null
     and v_purchase.provider_order_id is distinct from p_order_id then
    raise exception 'O pedido Cakto já está associado a outra referência.' using errcode = '23514';
  end if;

  select pa.*
    into v_attempt
  from public.payment_attempts pa
  where pa.purchase_id = v_purchase.id
    and pa.provider = 'cakto'
  order by pa.created_at desc
  limit 1
  for update;

  if not found
     or v_purchase.user_id is distinct from v_attempt.user_id
     or v_attempt.amount is distinct from p_amount
     or v_attempt.currency is distinct from p_currency then
    raise exception 'A tentativa de pagamento não corresponde à compra.' using errcode = '23514';
  end if;

  insert into public.payment_events (
    provider,
    provider_event_id,
    event_type,
    payload_hash,
    processing_status
  )
  values (
    'cakto',
    p_event_id,
    v_event_type,
    p_payload_hash,
    'processing'
  )
  on conflict (provider, provider_event_id) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select pe.id, pe.processing_status
      into v_event_id, v_existing_status
    from public.payment_events pe
    where pe.provider = 'cakto'
      and pe.provider_event_id = p_event_id
    for update;

    if v_existing_status = 'processed' then
      return 'duplicate';
    end if;

    update public.payment_events
      set processing_status = 'processing',
          event_type = v_event_type,
          payload_hash = p_payload_hash,
          failure_code = null
    where id = v_event_id;
  end if;

  update public.purchases
    set provider_order_id = p_order_id,
        updated_at = pg_catalog.now()
  where id = v_purchase.id
    and provider_order_id is null;

  if v_event_type = 'purchase_approved' then
    if v_order_status is distinct from 'paid' then
      raise exception 'A compra aprovada não está marcada como paga.' using errcode = '23514';
    end if;

    if v_purchase.status in ('refunded', 'chargeback', 'disputed') then
      -- A Cakto pode reenviar purchase_approved quando uma contestação é
      -- revertida a favor do vendedor; a assinatura do webhook foi validada.
      null;
    end if;

    update public.payment_attempts
      set provider_payment_id = p_order_id,
          status = 'settled',
          authorized_at = coalesce(authorized_at, pg_catalog.now()),
          settled_at = coalesce(settled_at, pg_catalog.now()),
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'paid',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    if v_purchase.user_id is not null then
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
        user_id,
        resource_type,
        theme_id,
        purchase_item_id,
        status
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
    end if;

    v_attempt_status := 'settled';
    v_purchase_status := 'paid';

  elsif v_event_type = 'refund' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = 'refunded',
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = 'cakto_refunded'
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := 'refunded';
    v_purchase_status := 'refunded';

  elsif v_event_type = 'chargeback' then
    update public.payment_attempts
      set provider_payment_id = coalesce(provider_payment_id, p_order_id),
          status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_attempt.id;

    update public.purchases
      set status = case when v_order_status = 'MED' then 'disputed' else 'chargeback' end,
          updated_at = pg_catalog.now()
    where id = v_purchase.id;

    update public.entitlements e
      set status = 'revoked',
          revoked_at = coalesce(e.revoked_at, pg_catalog.now()),
          revocation_reason = case when v_order_status = 'MED'
            then 'cakto_med'
            else 'cakto_chargeback'
          end
    where e.purchase_item_id in (
      select pi.id
      from public.purchase_items pi
      where pi.purchase_id = v_purchase.id
    )
      and e.status = 'active';

    v_attempt_status := case when v_order_status = 'MED' then 'disputed' else 'chargeback' end;
    v_purchase_status := v_attempt_status;

  elsif v_event_type in ('purchase_refused', 'pix_expirado') then
    if v_purchase.status <> 'paid' then
      update public.payment_attempts
        set status = case when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end,
            failed_at = case when v_event_type = 'purchase_refused' then pg_catalog.now() else failed_at end,
            updated_at = pg_catalog.now()
      where id = v_attempt.id;

      update public.purchases
        set status = 'cancelled',
            updated_at = pg_catalog.now()
      where id = v_purchase.id;
    end if;

    v_attempt_status := case when v_purchase.status = 'paid' then 'settled'
      when v_event_type = 'purchase_refused' then 'failed' else 'cancelled' end;
    v_purchase_status := v_purchase.status;

  elsif v_event_type = 'pix_gerado' then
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

    v_attempt_status := v_attempt.status;
    v_purchase_status := v_purchase.status;

  end if;

  update public.payment_events
    set processing_status = 'processed',
        processed_at = pg_catalog.now(),
        failure_code = null
  where id = v_event_id;

  return coalesce(v_purchase_status, 'ignored') || ':' || coalesce(v_attempt_status, 'ignored');
end;
$function$;

revoke all on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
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
      and p.provider in ('mercado_pago', 'cakto')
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

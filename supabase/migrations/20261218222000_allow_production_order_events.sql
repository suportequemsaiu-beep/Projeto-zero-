-- Production companion for the existing Mercado Pago Orders event processor.
-- Apply only to the separate production Supabase project after the full migration history.
-- The webhook validates notification.live_mode against MERCADOPAGO_MODE before calling this function.
-- Both live_mode values are accepted here, but NULL is rejected and execution stays service_role-only.

-- Prepare the existing idempotent Orders event processor for a separate production database.
-- The webhook must validate that notification.live_mode matches the environment before
-- invoking this SECURITY DEFINER function. Keep execution restricted to service_role.

drop function if exists public.process_mercadopago_order_event(
  text, text, text, text, text, text, text, numeric, numeric,
  text, text, text, text, text, text, boolean
);

create or replace function public.process_mercadopago_order_event(
  p_event_id text,
  p_event_type text,
  p_payload_hash text,
  p_order_id text,
  p_payment_id text,
  p_order_status text,
  p_payment_status text,
  p_total_amount numeric,
  p_payment_amount numeric,
  p_country_code text,
  p_payment_method_id text,
  p_payment_method_type text,
  p_external_reference text,
  p_live_mode boolean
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

  if p_live_mode is null then
    raise exception 'O evento precisa identificar explicitamente o ambiente do pagamento.' using errcode = '22023';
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
$function$;

revoke all on function public.process_mercadopago_order_event(
  text, text, text, text, text, text, text, numeric, numeric, text, text, text, text, boolean
) from public, anon, authenticated;

grant execute on function public.process_mercadopago_order_event(
  text, text, text, text, text, text, text, numeric, numeric, text, text, text, text, boolean
) to service_role;

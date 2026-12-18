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
     or v_purchase.user_id is null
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

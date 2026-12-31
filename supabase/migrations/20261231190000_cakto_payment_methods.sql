-- Expand the Cakto webhook contract to all payment methods exposed by Cakto.
-- The method name is intentionally open-ended (pix, pix_auto, cards, PicPay,
-- smart_installment, Apple Pay, Google Pay and future Cakto methods).
-- This keeps Mercado Pago purchase rows intact; only future checkout operations use Cakto.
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
    'pix_expirado',
    'boleto_gerado',
    'picpay_gerado',
    'openfinance_nubank_gerado'
  ) then
    raise exception 'Evento Cakto não suportado.' using errcode = '22023';
  end if;

  if p_currency is distinct from 'BRL'
     or p_amount is distinct from 23
     or p_payment_method is null
     or p_payment_method not in ('pix', 'credit_card', 'debit_card', 'threeDs', 'picpay') then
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
    provider, provider_event_id, event_type, payload_hash, processing_status
  )
  values (
    'cakto', p_event_id, v_event_type, p_payload_hash, 'processing'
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

  elsif v_event_type in ('pix_gerado', 'boleto_gerado', 'picpay_gerado', 'openfinance_nubank_gerado') then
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

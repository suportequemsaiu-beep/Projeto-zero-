-- Rollback for 20261231174401_cakto_hosted_checkout.sql
-- Use only before enabling Cakto sales. This rollback does not delete purchase rows.
-- Any Cakto purchases recorded after launch must be handled before reverting.

drop index if exists public.purchases_one_active_cakto_per_email;

drop function if exists public.process_cakto_order_event(
  text, text, text, text, text, numeric, text, text, text, text
);

drop function if exists public.create_cakto_guest_purchase(
  text, text, text, timestamptz
);

-- Restore the exact pre-Cakto Mercado Pago purchase-claim behavior.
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
$function$;

revoke all on function public.claim_paid_planner_purchases_for_current_user()
  from public, anon;
grant execute on function public.claim_paid_planner_purchases_for_current_user()
  to authenticated, service_role;

-- Read Mercado Pago credentials from Supabase Vault on the server only.
-- The secrets themselves are created outside migrations and never committed to Git.
create or replace function public.get_checkout_secrets()
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select coalesce(
    jsonb_object_agg(d.name, d.decrypted_secret),
    '{}'::jsonb
  )
  from vault.decrypted_secrets as d
  where d.name in (
    'MERCADOPAGO_ACCESS_TOKEN',
    'MERCADOPAGO_WEBHOOK_SECRET'
  );
$function$;

revoke all on function public.get_checkout_secrets() from public, anon, authenticated;
grant execute on function public.get_checkout_secrets() to service_role;

create unique index purchases_one_active_mercado_pago_per_user
on public.purchases (user_id, provider)
where user_id is not null
  and provider = 'mercado_pago'
  and status in ('created', 'pending');

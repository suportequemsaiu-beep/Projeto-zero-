-- Catalog seed for the first commercial release.
-- Product remains in draft until checkout, terms, and delivery flow are tested.
with product as (
  insert into public.products (
    sku, slug, product_type, name, description,
    current_price, currency, billing_interval, status
  )
  values (
    'SUA-PRANCHETA-DIGITAL-001',
    'sua-prancheta-digital',
    'planner',
    'Sua Prancheta Digital',
    'Acesso individual à Sua Prancheta Digital. Pagamento único.',
    23.00,
    'BRL',
    'one_time',
    'draft'
  )
  on conflict (sku) do update
    set name = excluded.name,
        description = excluded.description,
        current_price = excluded.current_price,
        currency = excluded.currency,
        billing_interval = excluded.billing_interval
  returning id
)
insert into public.product_entitlement_items (product_id, resource_type, theme_id)
select id, 'planner_access', null
from product
on conflict (product_id, resource_type, theme_id) do nothing;

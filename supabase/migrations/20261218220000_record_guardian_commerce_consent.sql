-- Records the adult guardian declaration and legal-document versions accepted
-- before a new guest checkout request is created or resumed.
alter table public.purchases
  add column if not exists buyer_guardian_attested_at timestamptz,
  add column if not exists buyer_terms_version text,
  add column if not exists buyer_privacy_version text;

alter table public.purchases
  drop constraint if exists purchases_guardian_consent_fields_complete;

alter table public.purchases
  add constraint purchases_guardian_consent_fields_complete
  check (
    (
      buyer_guardian_attested_at is null
      and buyer_terms_version is null
      and buyer_privacy_version is null
    )
    or
    (
      buyer_guardian_attested_at is not null
      and nullif(btrim(buyer_terms_version), '') is not null
      and nullif(btrim(buyer_privacy_version), '') is not null
    )
  );

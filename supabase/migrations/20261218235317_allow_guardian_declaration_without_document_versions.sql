-- The guest checkout currently records only the adult guardian declaration.
-- It does not present or collect acceptance of versioned Terms/Privacy documents.
-- Keep the option to record both versions later, but do not reject a guardian-only
-- declaration while those documents are not part of this checkout form.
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
      and (
        (buyer_terms_version is null and buyer_privacy_version is null)
        or
        (
          nullif(btrim(buyer_terms_version), '') is not null
          and nullif(btrim(buyer_privacy_version), '') is not null
        )
      )
    )
  );

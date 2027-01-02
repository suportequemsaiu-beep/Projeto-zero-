import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(path, import.meta.url));

const app = read('../src/App.jsx');
const checkout = read('../src/CheckoutPage.jsx');
const authScreen = read('../src/AuthScreen.jsx');
const landing = read('../public/landing.html');
const legalDocs = read('../docs/legal/README.md');
const vercel = JSON.parse(read('../vercel.json'));
const guestStatus = read('../supabase/functions/get-guest-purchase-status/index.ts');
const caktoCheckout = read('../supabase/functions/create-cakto-guest-checkout/index.ts');
const caktoWebhook = read('../supabase/functions/cakto-webhook/index.ts');
const caktoMigration = read('../supabase/migrations/20261231174401_cakto_hosted_checkout.sql');
const caktoMethodsMigration = read('../supabase/migrations/20261231175432_cakto_accept_all_payment_methods.sql');
const caktoAccessEmailMigration = read('../supabase/migrations/20270102163000_cakto_access_email_activation.sql');
const supabaseConfig = read('../supabase/config.toml');
const workflow = read('../.github/workflows/commercial-build.yml');

test('the /checkout route renders the checkout page', () => {
  assert.match(
    app,
    /if\s*\(window\.location\.pathname\s*===\s*'\/checkout'\)\s*return\s*<CheckoutPage\s*\/>/
  );
  assert.doesNotMatch(app, /<CheckoutPage\s+enabled=/);
});

test('the only new checkout provider is Cakto hosted checkout', () => {
  assert.match(
    checkout,
    /const CHECKOUT_ENABLED = import\.meta\.env\.VITE_CAKTO_CHECKOUT_ENABLED === 'true';/
  );
  assert.match(checkout, /create-cakto-guest-checkout/);
  assert.match(checkout, /get-guest-purchase-status/);
  assert.match(checkout, /data\.checkout_url/);
  assert.match(caktoCheckout, /CAKTO_CHECKOUT_URL/);
  assert.match(caktoCheckout, /checkoutUrl\.hostname !== "pay\.cakto\.com\.br"/);
  assert.match(caktoCheckout, /target\.searchParams\.set\("callback", checkoutToken\)/);
  assert.doesNotMatch(checkout, /mercadopago|mercado_pago|MERCADOPAGO/i);
});

test('all three landing-page CTAs point to the same checkout route', () => {
  const checkoutLinks = landing.match(/href=["']\/checkout["']/g) || [];
  assert.equal(checkoutLinks.length, 3);
});

test('Vercel rewrites /checkout to the React app entry point', () => {
  assert.ok(
    vercel.rewrites?.some(
      (rule) => rule.source === '/checkout' && rule.destination === '/'
    )
  );
});

test('purchase status checks only the opaque local checkout token', () => {
  assert.match(guestStatus, /checkout_token_hash/);
  assert.match(guestStatus, /account_linked: data\.user_id !== null/);
  assert.match(guestStatus, /CAKTO_MODE/);
  assert.doesNotMatch(guestStatus, /MERCADOPAGO|mercadopago/i);
});

test('the webhook verifies the signed raw request and scopes every event to the Cakto product', () => {
  assert.match(caktoWebhook, /request\.text\(\)/);
  assert.match(caktoWebhook, /x-cakto-timestamp/);
  assert.match(caktoWebhook, /x-cakto-signature/);
  assert.match(caktoWebhook, /crypto\.subtle\.sign/);
  assert.match(caktoWebhook, /payload\.secret/);
  assert.match(caktoWebhook, /item\.product\?\.id/);
  assert.match(caktoWebhook, /item\.callback/);
  assert.match(caktoWebhook, /Array\.isArray\(payload\.data\)/);
  assert.match(caktoWebhook, /chargedAmount/);
  assert.match(caktoWebhook, /discount !== 0/);
  assert.match(caktoWebhook, /paymentMethod\.length > 64/);
  assert.match(caktoWebhook, /picpay_gerado/);
  assert.match(caktoWebhook, /openfinance_nubank_gerado/);
});

test('Cakto SQL functions are restricted and support paid-purchase claiming', () => {
  assert.match(caktoMigration, /revoke all on function public\.create_cakto_guest_purchase[\s\S]*from public, anon, authenticated/);
  assert.match(caktoMigration, /grant execute on function public\.create_cakto_guest_purchase[\s\S]*to service_role/);
  assert.match(caktoMigration, /revoke all on function public\.process_cakto_order_event[\s\S]*from public, anon, authenticated/);
  assert.match(caktoMigration, /grant execute on function public\.process_cakto_order_event[\s\S]*to service_role/);
  assert.match(caktoMigration, /v_email_confirmed_at is null/);
  assert.match(caktoAccessEmailMigration, /create or replace function public\\.claim_paid_planner_purchases_for_current_user/);
  assert.match(caktoAccessEmailMigration, /grant execute on function public\\.claim_paid_planner_purchases_for_current_user\\(\\) to authenticated/);
  // Keep already-paid historical purchases claimable; new checkouts use Cakto only.
  assert.match(caktoMigration, /p\.provider in \('mercado_pago', 'cakto'\)/);
});

test('Cakto migration accepts the payment methods and payment-created events it documents', () => {
  assert.match(caktoMethodsMigration, /pg_catalog\.length\(p_payment_method\) > 64/);
  assert.match(caktoMethodsMigration, /nullif\(pg_catalog\.btrim\(p_payment_method\), ''\) is null/);
  assert.doesNotMatch(caktoMethodsMigration, /p_payment_method not in/);
  // Payment-method identifiers are intentionally open-ended, including pix_auto.
  assert.match(caktoMethodsMigration, /'boleto_gerado'/);
  assert.match(caktoMethodsMigration, /'picpay_gerado'/);
  assert.match(caktoMethodsMigration, /'openfinance_nubank_gerado'/);
});

test('a paid purchase can grant access to a separately chosen account email', () => {
  assert.match(checkout, /accessEmail/);
  assert.match(checkout, /access_email: normalizedAccessEmail/);
  assert.match(checkout, /e-mail de acesso escolhido na compra/);
  assert.ok(checkout.includes('href="/?mode=login"'));
  assert.ok(checkout.includes('/?mode=signup'));
  assert.match(authScreen, /pode ser diferente do e-mail usado no pagamento/);
  assert.match(caktoCheckout, /p_access_email: accessEmail/);
  assert.match(caktoCheckout, /create_cakto_guest_purchase_v2/);
  assert.match(guestStatus, /access_email: data\.access_email/);
  assert.match(caktoAccessEmailMigration, /lower\(coalesce\(p\.access_email, p\.buyer_email\)\)/);
});

test('checkout and account creation require the adult responsible declaration', () => {
  assert.match(checkout, /guardianConsent/);
  assert.match(checkout, /guardian_consent: guardianConsent/);
  assert.match(checkout, /Confirmo que sou maior de 18 anos/);
  assert.match(authScreen, /guardianConfirmed/);
  assert.match(authScreen, /guardian_confirmed: true/);
  assert.match(caktoCheckout, /body\.guardian_consent !== true/);
  assert.match(caktoCheckout, /p_guardian_attested_at/);
});

test('legal documents remain marked as drafts until reviewed by the adult responsible', () => {
  assert.match(legalDocs, /rascunhos de pré-lançamento/i);
  assert.match(legalDocs, /não publicar como versão final/i);
  assert.match(checkout, /documentos legais precisam estar publicados antes da ativação das compras/i);
  assert.match(caktoAccessEmailMigration, /access_email text/);
});

test('buyer-facing pages disclose that app data is stored locally', () => {
  assert.match(landing, /Seus registros ficam no seu aparelho/);
  assert.match(landing, /Não há sincronização automática/);
  assert.match(checkout, /Não há sincronização entre aparelhos nem backup automático na nuvem/);
  assert.match(app, /name: 'Pista de Corrida'/);
  assert.doesNotMatch(landing, /Fórmula 1/);
  assert.doesNotMatch(app, /name: 'Fórmula 1'/);
});

test('legacy Mercado Pago payment endpoints are removed from the active source tree', () => {
  assert.equal(exists('../supabase/functions/create-pix-payment/index.ts'), false);
  assert.equal(exists('../supabase/functions/create-guest-pix-payment/index.ts'), false);
  assert.equal(exists('../supabase/functions/mercadopago-webhook/index.ts'), false);
  assert.equal(exists('../supabase/functions/mercadopago-sandbox-smoke-test/index.ts'), false);
  assert.doesNotMatch(supabaseConfig, /mercadopago|create-pix-payment|create-guest-pix-payment/i);
  assert.doesNotMatch(workflow, /mercadopago|create-pix-payment|create-guest-pix-payment/i);
});

test('Cakto checkout is the only active payment configuration in Supabase', () => {
  assert.match(supabaseConfig, /\[functions\.create-cakto-guest-checkout\]/);
  assert.match(supabaseConfig, /\[functions\.cakto-webhook\]/);
  assert.match(supabaseConfig, /\[functions\.get-guest-purchase-status\]/);
  assert.doesNotMatch(supabaseConfig, /mercadopago|create-pix-payment/i);
});

test('the public customer-support email appears on buyer-facing pages', () => {
  const email = 'simplicioj960@gmail.com';
  for (const page of [landing, checkout]) {
    assert.ok(page.includes(email), 'missing public support email');
    assert.ok(page.includes('mailto:' + email), 'missing clickable mailto link');
  }
  assert.match(legalDocs, /horário e prazo realista de atendimento/i);
});

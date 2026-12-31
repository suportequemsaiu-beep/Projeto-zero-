import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.jsx');
const checkout = read('../src/CheckoutPage.jsx');
const authScreen = read('../src/AuthScreen.jsx');
const landing = read('../public/landing.html');
const legalDocs = read('../docs/legal/README.md');
const vercel = JSON.parse(read('../vercel.json'));
const guestPayment = read('../supabase/functions/create-guest-pix-payment/index.ts');
const paymentWebhook = read('../supabase/functions/mercadopago-webhook/index.ts');
const legacyPayment = read('../supabase/functions/create-pix-payment/index.ts');
const guestStatus = read('../supabase/functions/get-guest-purchase-status/index.ts');
const caktoCheckout = read('../supabase/functions/create-cakto-guest-checkout/index.ts');
const caktoWebhook = read('../supabase/functions/cakto-webhook/index.ts');
const caktoMigration = read('../supabase/migrations/20261231150000_cakto_hosted_checkout.sql');
const ordersMigration = read('../supabase/migrations/20261218202025_mercadopago_orders_api.sql');
const ordersResponseContractMigration = read('../supabase/migrations/20261218202922_mercadopago_orders_response_contract.sql');
const ordersStatusReferenceMigration = read('../supabase/migrations/20261218203030_mercadopago_orders_preserve_status_reference.sql');

test('the /checkout route renders CheckoutPage without an undefined flag', () => {
  assert.match(
    app,
    /if\s*\(window\.location\.pathname\s*===\s*'\/checkout'\)\s*return\s*<CheckoutPage\s*\/>/
  );
  assert.doesNotMatch(app, /<CheckoutPage\s+enabled=/);
});

test('Cakto hosted checkout stays disabled until its feature flag is enabled', () => {
  assert.match(
    checkout,
    /const CHECKOUT_ENABLED = import\.meta\.env\.VITE_CAKTO_CHECKOUT_ENABLED === 'true';/
  );
  assert.match(checkout, /disabled=\{!CHECKOUT_ENABLED \|\| loading\}/);
  assert.match(checkout, /Checkout em preparação/);
  assert.match(checkout, /if \(!CHECKOUT_ENABLED \|\| !supabase \|\| loading\) return;/);
  assert.match(caktoCheckout, /CAKTO_CHECKOUT_ENABLED/);
  assert.match(caktoCheckout, /mode !== "production"/);
  assert.match(caktoCheckout, /checkoutUrl\.hostname !== "pay\.cakto\.com\.br"/);
  assert.match(guestPayment, /MERCADOPAGO_LIVE_ENABLED/);
  assert.match(caktoCheckout, /CAKTO_CHECKOUT_URL/);
  assert.match(caktoCheckout, /VERCEL_BRANCH_PREVIEW_ORIGIN/);
  assert.match(caktoCheckout, /VERCEL_DEPLOYMENT_PREVIEW_ORIGIN/);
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

test('guest Pix creation uses the current Checkout Transparente Orders API', () => {
  assert.match(guestPayment, /https:\/\/api\.mercadopago\.com\/v1\/orders/);
  assert.match(guestPayment, /processing_mode:\s*"automatic"/);
  assert.match(guestPayment, /payment_method:\s*\{\s*id:\s*"pix",\s*type:\s*"bank_transfer"/);
  assert.match(guestPayment, /expiration_time:\s*"PT30M"/);
  assert.match(guestPayment, /X-Idempotency-Key/);
  assert.doesNotMatch(guestPayment, /api\.mercadopago\.com\/v1\/payments/);
});

test('Orders webhook verifies the signed order and fetches its authoritative state', () => {
  assert.match(paymentWebhook, /notificationType !== "order"/);
  assert.match(paymentWebhook, /verifySignature\(signature, requestId, dataId, webhookSecret\)/);
  assert.match(paymentWebhook, /api\.mercadopago\.com\/v1\/orders\//);
  assert.match(paymentWebhook, /notification\.live_mode !== expectedLiveMode/);
  assert.match(paymentWebhook, /mode === "production"/);
  assert.match(paymentWebhook, /MERCADOPAGO_LIVE_ENABLED/);
  assert.match(paymentWebhook, /sandbox_smoke_test_not_allowed_in_production/);
  assert.match(paymentWebhook, /process_mercadopago_order_event/);
  assert.doesNotMatch(paymentWebhook, /api\.mercadopago\.com\/v1\/payments\//);
});

test('order processing validates Pix, amount, Brazilian country and sandbox mode', () => {
  assert.match(ordersResponseContractMigration, /p_payment_method_id is distinct from 'pix'/);
  assert.match(ordersResponseContractMigration, /p_payment_method_type is distinct from 'bank_transfer'/);
  assert.match(ordersResponseContractMigration, /p_country_code is distinct from 'BRA'/);
  assert.match(ordersResponseContractMigration, /p_live_mode is distinct from false/);
  const productionOrdersMigration = read("../supabase/migrations/20261218222000_allow_production_order_events.sql");
  assert.match(productionOrdersMigration, /if p_live_mode is null then/);
  assert.match(productionOrdersMigration, /to service_role/);
  assert.doesNotMatch(productionOrdersMigration, /grant execute[\s\S]*to public|grant execute[\s\S]*to anon|grant execute[\s\S]*to authenticated/);
  assert.match(ordersResponseContractMigration, /p_total_amount is distinct from v_purchase.total_amount/);
  assert.match(ordersResponseContractMigration, /on conflict do nothing/);
  assert.doesNotMatch(ordersResponseContractMigration, /p_currency|p_payer_email/);
  assert.match(ordersStatusReferenceMigration, /set status = 'cancelled',\s+updated_at/);
  assert.doesNotMatch(ordersStatusReferenceMigration, /checkout_token_hash = null/);
});

test('the retired legacy payment function cannot create a Payments API charge', () => {
  assert.match(legacyPayment, /legacy_endpoint_retired/);
  assert.doesNotMatch(legacyPayment, /api\.mercadopago\.com\/v1\/payments/);
});

test('guest checkout CORS recognizes branch aliases and unique Vercel deployment URLs', () => {
  assert.match(guestPayment, /git-comm/);
  assert.match(guestStatus, /sua-prancheta-digital-git-/);
  assert.match(guestPayment, /DEPLOYMENT_PREVIEW_ORIGIN/);
  assert.match(guestStatus, /DEPLOYMENT_PREVIEW_ORIGIN/);
  assert.ok(guestPayment.includes("sua-prancheta-digital-[a-z0-9]+-simplicioj960-3121"));
  assert.ok(guestStatus.includes("sua-prancheta-digital-[a-z0-9]+-simplicioj960-3121"));
});

const sandboxSmokeTest = read('../supabase/functions/mercadopago-sandbox-smoke-test/index.ts');

test('Pix sandbox smoke test follows the official fixed-value request without touching commerce records', () => {
  assert.match(sandboxSmokeTest, /MERCADOPAGO_MODE/);
  assert.match(sandboxSmokeTest, /startsWith\("APP_USR"\)/);
  assert.match(sandboxSmokeTest, /total_amount:\s*TEST_AMOUNT/);
  assert.match(sandboxSmokeTest, /const TEST_AMOUNT = "50\.00"/);
  assert.match(sandboxSmokeTest, /first_name:\s*"APRO"/);
  assert.match(sandboxSmokeTest, /EXTERNAL_REFERENCE/);
  assert.match(sandboxSmokeTest, /X-Idempotency-Key/);
  assert.match(sandboxSmokeTest, /api\.mercadopago\.com\/v1\/orders/);
  assert.doesNotMatch(sandboxSmokeTest, /createClient|\.from\(["'](?:purchases|payment_attempts|entitlements)["']/);
  assert.match(paymentWebhook, /sua-prancheta-sandbox-smoke-v1/);
  assert.match(paymentWebhook, /sandbox_smoke_test:\s*true/);
});

test('the fixed-value sandbox webhook never enters the purchase entitlement processor', () => {
  const smokeBranch = paymentWebhook.slice(
    paymentWebhook.indexOf('if (isSandboxSmokeTest)'),
    paymentWebhook.indexOf('const payloadHash')
  );
  assert.match(smokeBranch, /return json\(/);
  assert.doesNotMatch(smokeBranch, /process_mercadopago_order_event|\.from\(/);
});


test('checkout and account creation require an adult guardian declaration', () => {
  assert.match(checkout, /guardianConsent/);
  assert.match(checkout, /guardian_consent: guardianConsent/);
  assert.match(checkout, /Confirmo que sou maior de 18 anos/);
  assert.match(authScreen, /guardianConfirmed/);
  assert.match(authScreen, /guardian_confirmed: true/);
  assert.match(guestPayment, /body\.guardian_consent !== true/);
  assert.match(guestPayment, /buyer_guardian_attested_at: guardianConsentAt/);
  assert.match(caktoCheckout, /guardian_consent/);
  assert.match(caktoCheckout, /p_guardian_attested_at/);
});

test('legal documents remain marked as pre-launch drafts until adult review is complete', () => {
  assert.match(legalDocs, /rascunhos de pré-lançamento/i);
  assert.match(legalDocs, /não publicar como versão final/i);
  assert.match(legalDocs, /O titular também deverá definir/i);
  assert.match(checkout, /documentos legais precisam estar publicados antes da ativação das compras/i);
  assert.doesNotMatch(checkout, /href="\/(?:termos|privacidade|reembolso|suporte)\.html"/);
});


test('buyer-facing offer discloses local-only storage and uses a generic racing theme name', () => {
  assert.match(landing, /Seus registros ficam no seu aparelho/);
  assert.match(landing, /Não há sincronização automática/);
  assert.match(checkout, /Não há sincronização entre aparelhos nem backup automático na nuvem/);
  assert.match(app, /name: 'Pista de Corrida'/);
  assert.doesNotMatch(landing, /Fórmula 1/);
  assert.doesNotMatch(app, /name: 'Fórmula 1'/);
});



test('Cakto checkout creates an opaque callback and requires the adult declaration', () => {
  assert.match(caktoCheckout, /crypto\.getRandomValues/);
  assert.match(caktoCheckout, /checkout_token_hash/);
  assert.match(caktoCheckout, /body\.guardian_consent !== true/);
  assert.match(caktoCheckout, /target\.searchParams\.set\("callback", checkoutToken\)/);
  assert.match(caktoCheckout, /CAKTO_MODE/);
});

test('Cakto webhook verifies the signed raw request and known product callback', () => {
  assert.match(caktoWebhook, /request\.text\(\)/);
  assert.match(caktoWebhook, /x-cakto-timestamp/);
  assert.match(caktoWebhook, /x-cakto-signature/);
  assert.match(caktoWebhook, /crypto\.subtle\.sign/);
  assert.match(caktoWebhook, /payload\.secret/);
  assert.match(caktoWebhook, /item\.product\?\.id/);
  assert.match(caktoWebhook, /item\.callback/);
  assert.match(caktoWebhook, /chargedAmount/);
  assert.match(caktoWebhook, /discount !== 0/);
  assert.match(caktoWebhook, /debit_card/);
  assert.match(caktoWebhook, /picpay/);
  assert.match(caktoMigration, /and pr\.sku = 'SUA-PRANCHETA-DIGITAL-001'/);
});

test('Cakto SQL functions are restricted and claim already-paid purchases by verified account email', () => {
  assert.match(caktoMigration, /revoke all on function public\.create_cakto_guest_purchase[\s\S]*from public, anon, authenticated/);
  assert.match(caktoMigration, /grant execute on function public\.create_cakto_guest_purchase[\s\S]*to service_role/);
  assert.match(caktoMigration, /revoke all on function public\.process_cakto_order_event[\s\S]*from public, anon, authenticated/);
  assert.match(caktoMigration, /grant execute on function public\.process_cakto_order_event[\s\S]*to service_role/);
  assert.match(caktoMigration, /v_email_confirmed_at is null/);
  assert.match(caktoMigration, /p\.provider in \('mercado_pago', 'cakto'\)/);
});

test('paid Cakto status tells the checkout whether the purchase is already linked to an account', () => {
  assert.match(guestStatus, /select\("id,status,total_amount,currency,updated_at,user_id"\)/);
  assert.match(guestStatus, /account_linked: data\.user_id !== null/);
  assert.match(checkout, /accountLinked[\s\S]*?Pagamento confirmado e compra vinculada à conta/);
  assert.match(checkout, /href="\/\?mode=login"/);
});

test('the public customer-support email appears on buyer-facing pages', () => {
  const email = 'simplicioj960@gmail.com';
  for (const page of [landing, checkout]) {
    assert.ok(page.includes(email), 'missing public support email');
    assert.ok(page.includes('mailto:' + email), 'missing clickable mailto link');
  }
  assert.match(legalDocs, /horário e prazo realista de atendimento/i);
});

import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.jsx');
const checkout = read('../src/CheckoutPage.jsx');
const landing = read('../public/landing.html');
const vercel = JSON.parse(read('../vercel.json'));
const guestPayment = read('../supabase/functions/create-guest-pix-payment/index.ts');
const paymentWebhook = read('../supabase/functions/mercadopago-webhook/index.ts');
const legacyPayment = read('../supabase/functions/create-pix-payment/index.ts');
const guestStatus = read('../supabase/functions/get-guest-purchase-status/index.ts');
const ordersMigration = read('../supabase/migrations/20261218160000_mercadopago_orders_api.sql');

test('the /checkout route renders CheckoutPage without an undefined flag', () => {
  assert.match(
    app,
    /if\s*\(window\.location\.pathname\s*===\s*'\/checkout'\)\s*return\s*<CheckoutPage\s*\/>/
  );
  assert.doesNotMatch(app, /<CheckoutPage\s+enabled=/);
});

test('Pix checkout remains disabled unless explicitly enabled', () => {
  assert.match(
    checkout,
    /const CHECKOUT_ENABLED = import\.meta\.env\.VITE_CHECKOUT_ENABLED === 'true';/
  );
  assert.match(checkout, /disabled=\{!CHECKOUT_ENABLED \|\| loading\}/);
  assert.match(checkout, /Pix em preparação/);
  assert.match(checkout, /if \(!CHECKOUT_ENABLED \|\| !supabase \|\| loading\) return;/);
  assert.match(guestPayment, /mode !== "test"/);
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
  assert.match(paymentWebhook, /notification\.live_mode !== false/);
  assert.match(paymentWebhook, /process_mercadopago_order_event/);
  assert.doesNotMatch(paymentWebhook, /api\.mercadopago\.com\/v1\/payments\//);
});

test('order processing validates Pix, value, buyer, BRL and Brazilian account', () => {
  assert.match(ordersMigration, /p_payment_method_id is distinct from 'pix'/);
  assert.match(ordersMigration, /p_payment_method_type is distinct from 'bank_transfer'/);
  assert.match(ordersMigration, /p_currency is distinct from 'BRL'/);
  assert.match(ordersMigration, /p_country_code is distinct from 'BRA'/);
  assert.match(ordersMigration, /p_live_mode is distinct from false/);
  assert.match(ordersMigration, /on conflict do nothing/);
});

test('the retired legacy payment function cannot create a Payments API charge', () => {
  assert.match(legacyPayment, /legacy_endpoint_retired/);
  assert.doesNotMatch(legacyPayment, /api\.mercadopago\.com\/v1\/payments/);
});

test('guest checkout CORS recognizes both Vercel commercial preview aliases', () => {
  assert.match(guestPayment, /git-comm/);
  assert.match(guestStatus, /git-comm/);
});

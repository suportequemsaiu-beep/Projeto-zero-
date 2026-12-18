import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.jsx');
const checkout = read('../src/CheckoutPage.jsx');
const landing = read('../public/landing.html');
const vercel = JSON.parse(read('../vercel.json'));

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

const guestPayment = read('../supabase/functions/create-guest-pix-payment/index.ts');
const paymentWebhook = read('../supabase/functions/mercadopago-webhook/index.ts');
const legacyPayment = read('../supabase/functions/create-pix-payment/index.ts');
const guestStatus = read('../supabase/functions/get-guest-purchase-status/index.ts');

test('Mercado Pago functions accept the current Test credential format only in test mode', () => {
  assert.match(guestPayment, /mode!=="test"\|\|!mpToken\.startsWith\("APP_USR-"\)/);
  assert.match(paymentWebhook, /Deno\.env\.get\("MERCADOPAGO_MODE"\) !== "test"/);
  assert.match(paymentWebhook, /accessToken\.startsWith\("APP_USR-"\)/);
  assert.match(legacyPayment, /accessToken\.startsWith\("APP_USR-"\)/);
  assert.match(guestPayment, /mode!=="test"/);
  assert.match(paymentWebhook, /payment\.live_mode !== false/);
});

test('guest checkout CORS recognizes the renamed Vercel preview hostname', () => {
  assert.match(guestPayment, /sua-prancheta-digital\)-git-commerc/);
  assert.match(guestStatus, /sua-prancheta-digital\)-git-commerc/);
});

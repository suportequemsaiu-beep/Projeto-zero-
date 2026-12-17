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

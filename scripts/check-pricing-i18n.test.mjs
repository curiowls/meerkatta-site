import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {pricingCopy} from '../i18n/pricing.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim().length > 0, 'empty catalog string');
  return 'string';
}

test('All nine Pricing catalogs share identical structure and unique branded titles', () => {
  const reference = shape(pricingCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = pricingCopy(code);
    assert.deepEqual(shape(data), reference, `${code} pricing catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Pricing pages render unified plans, localized toggle attributes, schema, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'pricing');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'pricing')}"`), `${code} canonical`);
    assert.ok(html.includes('href="/assets/pricing.css"'), `${code} pricing stylesheet`);
    assert.ok(html.includes('class="pr-channel-grid"'), `${code} parallel Mac & Apple channel cards`);
    assert.ok(html.includes('class="pr-cross-device"'), `${code} unified cross-device license note`);
    assert.ok(html.includes('data-managed-plan'), `${code} managed plan container`);
    assert.ok(html.includes('data-billing-toggle'), `${code} billing toggle`);
    assert.ok(html.includes('data-yearly-price='), `${code} localized yearly price dataset`);
    assert.ok(html.includes('data-monthly-price='), `${code} localized monthly price dataset`);
    assert.ok(html.includes('data-yearly-note='), `${code} localized yearly note dataset`);
    assert.ok(html.includes('data-monthly-note='), `${code} localized monthly note dataset`);
    assert.ok(html.includes('data-yearly-cta='), `${code} localized yearly CTA dataset`);
    assert.ok(html.includes('data-monthly-cta='), `${code} localized monthly CTA dataset`);

    for (const plan of ['lifetime', 'yearly', 'monthly']) {
      assert.ok(html.includes(`/pay/?plan=${plan}`), `${code} missing /pay/?plan=${plan}`);
    }
    assert.ok(!html.includes('priceId='), `${code} must not leak priceId=`);

    for (const guide of [
      'journal/dictation-with-your-own-api-key',
      'journal/dictation-cleanup-with-claude-code-and-codex-cli',
    ]) {
      assert.ok(html.includes(`href="${pagePath(code, guide)}"`), `${code} missing localized link to ${guide}`);
    }

    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should avoid 整理干净/整理乾淨`);
    }

    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"WebPage"'), `${code} WebPage JSON-LD`);
    assert.ok(html.includes('"@type":"BreadcrumbList"'), `${code} BreadcrumbList JSON-LD`);
    assert.ok(html.includes('"@type":"FAQPage"'), `${code} FAQPage JSON-LD`);

    assert.ok(!html.includes('{{'), `${code} leaked double-brace syntax`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);
    assert.ok(!/\{(?:p33|p49|p833|p999|p9999|p1989|usd33|usd999|usd9999)\}/.test(html), `${code} leaked price token`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized billing toggle uses localized price, note, and CTA datasets without English fallback leaks', () => {
  const price = {};
  const note = {};
  const checkout = {
    dataset: {
      yearlyHref: '/pay/?plan=yearly',
      monthlyHref: '/pay/?plan=monthly',
      yearlyCta: '年額プランを購読',
      monthlyCta: '月額プランを購読',
    },
    tagName: 'A',
  };
  const buttons = ['yearly', 'monthly'].map(option => ({
    dataset: {billingOption: option},
    classList: {toggle() {}},
    setAttribute() {},
    addEventListener(event, handler) { this.click = handler; },
  }));
  const plan = {
    dataset: {
      yearlyPrice: 'USD 8.33 <span>/月</span>',
      monthlyPrice: 'USD 9.99 <span>/月</span>',
      yearlyNote: '年額 USD 99.99 で一括請求。',
      monthlyNote: '月額 USD 9.99 で毎月請求。',
    },
    querySelector: selector => ({'[data-managed-price]': price, '[data-managed-note]': note, '[data-managed-checkout]': checkout})[selector],
    querySelectorAll: () => buttons,
  };
  const document = {
    querySelector: () => null,
    querySelectorAll: selector => selector === '[data-managed-plan]' ? [plan] : [],
  };

  runInNewContext(read('main.js').replace("import './style.css';", ''), {document});
  buttons[1].click();
  assert.equal(price.innerHTML, 'USD 9.99 <span>/月</span>');
  assert.equal(note.textContent, '月額 USD 9.99 で毎月請求。');
  assert.equal(checkout.textContent, '月額プランを購読');
  assert.equal(checkout.href, '/pay/?plan=monthly');

  buttons[0].click();
  assert.equal(price.innerHTML, 'USD 8.33 <span>/月</span>');
  assert.equal(note.textContent, '年額 USD 99.99 で一括請求。');
  assert.equal(checkout.textContent, '年額プランを購読');
  assert.equal(checkout.href, '/pay/?plan=yearly');
});

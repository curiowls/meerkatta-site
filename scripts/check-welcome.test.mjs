import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {welcomeCopy} from '../i18n/welcome.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  if (typeof value === 'boolean' || typeof value === 'number') return typeof value;
  assert.equal(typeof value, 'string');
  assert.ok(value.trim(), 'Empty welcome translation');
  assert.ok(!/TODO|TRANSLATE|undefined/.test(value), 'Unfinished welcome translation');
  return 'string';
}

test('All nine Getting Started catalogs share identical structure and official Apple OS casing', () => {
  const reference = shape(welcomeCopy('en'));
  for (const {code} of languages) {
    const data = welcomeCopy(code);
    assert.deepEqual(shape(data), reference, `${code} welcome catalog shape`);
    assert.deepEqual(
      data.devices.cards.map(card => card.tag),
      ['macOS', 'iOS', 'watchOS'],
      `${code} official OS casing`,
    );
  }
});

test('All nine Getting Started pages render full unified content, active App Store links, and localized English labels', () => {
  for (const {code} of languages) {
    const c = catalogs[code];
    const html = renderPage(code, 'welcome');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'welcome')}"`), `${code} canonical`);
    assert.ok(html.includes('data-payment-confirmation'), `${code} payment confirmation hook`);
    assert.ok(html.includes('data-tips-intro'), `${code} intro hook`);
    assert.ok(html.includes('data-page-nav'), `${code} floating page nav`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download CTA`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(!html.includes('Permissions &amp; About'), `${code} stale Permissions & About`);
    assert.ok(!html.includes('Wake MeerKatta'), `${code} stale Wake MeerKatta`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    // Every visible mention of "App Store" in main must be inside an anchor pointing to our App Store listing.
    const withoutAppStoreLinks = main.replaceAll(`<a class="gs-text-link" href="${appStore}">App Store</a>`, '');
    assert.ok(!withoutAppStoreLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);

    if (code !== 'en') {
      assert.ok(main.includes(`(${c.common.english})`), `${code} missing localized English guide label`);
      assert.ok(main.includes('hreflang="en"'), `${code} missing hreflang="en" on English deep guides`);
    }
  }
});

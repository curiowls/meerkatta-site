import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {macDictationCopy} from '../i18n/use-cases/ai-dictation-for-mac.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim(), 'Empty Mac dictation translation');
  assert.ok(!/TODO|TRANSLATE|undefined/.test(value), 'Unfinished Mac dictation translation');
  return 'string';
}

test('All nine Mac dictation catalogs share identical structure and unique branded titles', () => {
  const reference = shape(macDictationCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = macDictationCopy(code);
    assert.deepEqual(shape(data), reference, `${code} Mac dictation catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Mac dictation pages render interactive demo, active App Store links, schema, and zero leaked markdown', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/ai-dictation-for-mac');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/ai-dictation-for-mac')}"`), `${code} canonical`);
    assert.ok(html.includes('data-page-nav'), `${code} floating page nav`);
    assert.ok(html.includes('data-mac-hotkey-demo'), `${code} interactive fn demo`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes('"@type":"SoftwareApplication"'), `${code} SoftwareApplication JSON-LD`);
    assert.ok(!html.includes('**'), `${code} leaked bold markdown`);
    assert.ok(!html.includes('~~'), `${code} leaked cut markdown`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    const withoutAppStoreLinks = main.replaceAll(`<a href="${appStore}">App Store</a>`, '');
    assert.ok(!withoutAppStoreLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized Getting Started pages link directly to the localized Mac dictation guide', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'welcome');
    const expectedHref = pagePath(code, 'use-cases/ai-dictation-for-mac');
    assert.ok(html.includes(`href="${expectedHref}"`), `${code} welcome missing localized Mac guide link`);
    if (code !== 'en') {
      const c = catalogs[code];
      assert.ok(
        !html.includes(`href="${expectedHref}" hreflang="en"`),
        `${code} welcome still marks localized Mac guide as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${expectedHref}">${c.common.english}`),
        `${code} welcome still appends English tag to localized Mac guide`,
      );
    }
  }
});

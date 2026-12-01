import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {customVocabularyCopy} from '../i18n/use-cases/custom-vocabulary.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  return 'string';
}

test('All nine Custom Vocabulary catalogs share identical structure and unique branded titles', () => {
  const reference = shape(customVocabularyCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = customVocabularyCopy(code);
    assert.deepEqual(shape(data), reference, `${code} Custom Vocabulary catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Custom Vocabulary pages render interactive voice demo, Ohlalarm quiet links, schema, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/custom-vocabulary');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/custom-vocabulary')}"`), `${code} canonical`);
    assert.ok(html.includes('data-voice-demo'), `${code} interactive voice demo`);
    for (const panel of ['light-on', 'light-off', 'balanced-on', 'balanced-off', 'heavy-on', 'heavy-off']) {
      assert.ok(html.includes(`data-voice-panel="${panel}"`), `${code} missing panel ${panel}`);
    }
    assert.ok(html.includes('class="quiet-product-link" href="https://ohlalarm.com/'), `${code} missing Ohlalarm quiet product link`);
    for (const misheard of ['Curio owls', 'old alarm', 'mere cotta']) {
      assert.ok(html.includes(misheard), `${code} missing realistic mixed-language misheard example "${misheard}"`);
    }
    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should use 整理润色/润色 or 整理潤飾/潤飾 instead of 整理干净/整理乾淨`);
    }
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"SoftwareApplication"'), `${code} SoftwareApplication JSON-LD`);
    assert.ok(!html.includes('{{'), `${code} leaked token syntax`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized Getting Started pages link directly to the localized Custom Vocabulary guide', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'welcome');
    const baseHref = pagePath(code, 'use-cases/custom-vocabulary');
    assert.ok(html.includes(`href="${baseHref}"`), `${code} welcome missing localized Custom Vocabulary guide link`);
    if (code !== 'en') {
      const c = catalogs[code];
      assert.ok(
        !html.includes(`href="${baseHref}" hreflang="en"`),
        `${code} welcome still marks localized Custom Vocabulary guide as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${baseHref}">${c.common.english}`),
        `${code} welcome still appends English tag to localized Custom Vocabulary guide`,
      );
    }
  }
});

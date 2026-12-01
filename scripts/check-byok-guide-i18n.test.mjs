import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {byokGuideCopy} from '../i18n/journal/dictation-with-your-own-api-key.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim(), 'Empty BYOK translation string');
  return 'string';
}

test('All nine BYOK guide catalogs share identical structure and unique branded titles', () => {
  const reference = shape(byokGuideCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = byokGuideCopy(code);
    assert.deepEqual(shape(data), reference, `${code} BYOK guide catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine BYOK guide pages render BlogPosting + FAQ schema, Providers & Keys screenshot, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'journal/dictation-with-your-own-api-key');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'journal/dictation-with-your-own-api-key')}"`), `${code} canonical`);
    assert.ok(html.includes('/assets/field-notes/providers-and-keys.webp'), `${code} missing Providers & Keys screenshot`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes(`href="${pagePath(code, 'pricing')}"`), `${code} localized pricing link`);
    assert.ok(html.includes(`href="${pagePath(code, 'use-cases/ai-dictation-for-mac')}"`), `${code} localized Mac guide link`);
    assert.ok(html.includes('"@type":"BlogPosting"'), `${code} BlogPosting JSON-LD`);
    assert.ok(html.includes('"@type":"FAQPage"'), `${code} FAQPage JSON-LD`);
    assert.ok(html.includes('"datePublished":"2026-11-26"'), `${code} datePublished`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);

    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should use 整理润色/润色 or 整理潤飾/潤飾`);
    }
  }
});

test('Localized Getting Started and Custom Vocabulary pages link directly to the localized BYOK guide', () => {
  for (const {code} of languages) {
    const baseHref = pagePath(code, 'journal/dictation-with-your-own-api-key');
    for (const sourcePage of ['welcome', 'use-cases/custom-vocabulary']) {
      const html = renderPage(code, sourcePage);
      assert.ok(html.includes(`href="${baseHref}"`), `${code} ${sourcePage} missing localized BYOK guide link`);
      if (code !== 'en') {
        const c = catalogs[code];
        assert.ok(
          !html.includes(`href="${baseHref}" hreflang="en"`),
          `${code} ${sourcePage} still marks localized BYOK guide as hreflang="en"`,
        );
        assert.ok(
          !html.includes(`href="${baseHref}">${c.common.english}`),
          `${code} ${sourcePage} still appends English tag to localized BYOK guide`,
        );
      }
    }
  }
});

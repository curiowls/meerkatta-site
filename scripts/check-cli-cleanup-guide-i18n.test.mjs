import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {cliCleanupGuideCopy} from '../i18n/journal/dictation-cleanup-with-claude-code-and-codex-cli.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  return 'string';
}

test('All nine CLI cleanup guide catalogs share identical structure and unique branded titles', () => {
  const reference = shape(cliCleanupGuideCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = cliCleanupGuideCopy(code);
    assert.deepEqual(shape(data), reference, `${code} CLI cleanup catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine CLI cleanup pages render BlogPosting + FAQ schema, CLI commands, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'journal/dictation-cleanup-with-claude-code-and-codex-cli');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'journal/dictation-cleanup-with-claude-code-and-codex-cli')}"`), `${code} canonical`);
    assert.ok(html.includes('/assets/field-notes/providers-and-keys.webp'), `${code} missing Providers & Keys screenshot`);
    assert.ok(html.includes('claude auth login'), `${code} missing claude auth login command`);
    assert.ok(html.includes('codex login status'), `${code} missing codex login status command`);
    assert.ok(html.includes('--sandbox read-only'), `${code} missing codex sandbox flag`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes(`href="${pagePath(code, 'journal/dictation-with-your-own-api-key')}"`), `${code} localized BYOK link`);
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

test('Localized Getting Started, Mac, and BYOK pages link directly to the localized CLI cleanup guide', () => {
  for (const {code} of languages) {
    const baseHref = pagePath(code, 'journal/dictation-cleanup-with-claude-code-and-codex-cli');
    for (const sourcePage of ['welcome', 'use-cases/ai-dictation-for-mac', 'journal/dictation-with-your-own-api-key']) {
      const html = renderPage(code, sourcePage);
      assert.ok(html.includes(`href="${baseHref}"`), `${code} ${sourcePage} missing localized CLI cleanup guide link`);
      if (code !== 'en') {
        const c = catalogs[code];
        assert.ok(
          !html.includes(`href="${baseHref}" hreflang="en"`),
          `${code} ${sourcePage} still marks localized CLI cleanup guide as hreflang="en"`,
        );
        assert.ok(
          !html.includes(`href="${baseHref}">${c.common.english}`),
          `${code} ${sourcePage} still appends English tag to localized CLI cleanup guide`,
        );
      }
    }
  }
});

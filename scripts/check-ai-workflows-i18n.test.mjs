import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {aiWorkflowsCopy} from '../i18n/use-cases/ai-workflows.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  return 'string';
}

test('All nine AI Workflows catalogs share identical structure and unique branded titles', () => {
  const reference = shape(aiWorkflowsCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = aiWorkflowsCopy(code);
    assert.deepEqual(shape(data), reference, `${code} AI Workflows catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine AI Workflows pages render interactive prompt demo, Ohlalarm quiet links, schema, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/ai-workflows');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/ai-workflows')}"`), `${code} canonical`);
    assert.ok(html.includes('data-prompt-demo'), `${code} interactive prompt demo`);
    for (const panel of ['feature', 'bug', 'spec']) {
      assert.ok(html.includes(`data-prompt-panel="${panel}"`), `${code} missing panel ${panel}`);
      assert.ok(html.includes(`data-prompt-scenario="${panel}"`), `${code} missing scenario button ${panel}`);
    }
    assert.ok(
      html.includes('class="quiet-product-link" href="https://ohlalarm.com/?utm_source=meerkatta&amp;utm_medium=referral&amp;utm_campaign=voice_example&amp;utm_content=ai_workflows"'),
      `${code} missing Ohlalarm quiet product link`,
    );
    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should use 整理润色/润色 or 整理潤飾/潤飾 instead of 整理干净/整理乾淨`);
    }
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"SoftwareApplication"'), `${code} SoftwareApplication JSON-LD`);
    assert.ok(html.includes('"@type":"FAQPage"'), `${code} FAQPage JSON-LD`);
    assert.ok(!html.includes('{{'), `${code} leaked token syntax`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized Use Cases, Custom Vocabulary, and CLI Cleanup pages link directly to the localized AI Workflows guide', () => {
  for (const {code} of languages) {
    const targetHref = pagePath(code, 'use-cases/ai-workflows');
    for (const sourcePage of ['use-cases', 'use-cases/custom-vocabulary', 'journal/dictation-cleanup-with-claude-code-and-codex-cli']) {
      const html = renderPage(code, sourcePage);
      assert.ok(html.includes(`href="${targetHref}"`), `${code} ${sourcePage} missing localized AI Workflows link`);
      if (code !== 'en') {
        const c = catalogs[code];
        assert.ok(
          !html.includes(`href="${targetHref}" hreflang="en"`),
          `${code} ${sourcePage} still marks localized AI Workflows link as hreflang="en"`,
        );
        assert.ok(
          !html.includes(`href="${targetHref}">${c.common.english}`),
          `${code} ${sourcePage} still appends English tag to localized AI Workflows link`,
        );
      }
    }
  }
});

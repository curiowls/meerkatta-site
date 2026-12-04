import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {helpCopy} from '../i18n/help.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim().length > 0, 'empty catalog string');
  return 'string';
}

test('All nine Help catalogs share identical structure and unique branded titles', () => {
  const reference = shape(helpCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = helpCopy(code);
    assert.deepEqual(shape(data), reference, `${code} help catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Help pages render quick navigation, parallel purchase callouts, cross-device note, compliance details, schema, active App Store links, and zero leaked syntax', () => {
  const linkedRoutes = [
    'pricing',
    'welcome',
    'use-cases/ai-dictation-for-mac',
    'use-cases/voice-typing-iphone-ipad',
    'use-cases/voice-notes-apple-watch',
    'use-cases/thought-capture',
    'use-cases/custom-vocabulary',
    'journal/dictation-with-your-own-api-key',
    'journal/dictation-cleanup-with-claude-code-and-codex-cli',
  ];

  for (const {code} of languages) {
    const html = renderPage(code, 'help');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'help')}"`), `${code} canonical`);
    assert.ok(html.includes('href="/assets/help.css"'), `${code} help stylesheet`);
    assert.ok(html.includes('class="hl-quick-grid"'), `${code} quick-jump cards`);
    assert.ok(html.includes('class="hl-channel-grid"'), `${code} parallel Mac & Apple channel cards`);
    assert.ok(html.includes('class="hl-cross-device"'), `${code} unified cross-device license note`);
    assert.ok(/3[.,\u00a0]?000/.test(html), `${code} missing 3,000-word iOS intro pass`);
    assert.ok(html.includes('Restore Purchases'), `${code} missing Restore Purchases guidance`);
    assert.ok(html.includes('reportaproblem.apple.com'), `${code} missing Apple refund URL`);
    assert.ok(html.includes('mailto:hello@meerkatta.com'), `${code} missing support email`);

    for (const route of linkedRoutes) {
      assert.ok(html.includes(`href="${pagePath(code, route)}"`), `${code} missing localized link to ${route}`);
    }

    for (const policy of ['/privacy/', '/terms/', '/refund/']) {
      assert.ok(html.includes(`href="${policy}"`), `${code} missing policy link ${policy}`);
    }

    if (code === 'en') {
      assert.ok(html.includes('How does Apple Watch capture work?'), 'en Watch FAQ heading');
      assert.ok(!html.includes('planned for November'), 'en stale date');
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

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

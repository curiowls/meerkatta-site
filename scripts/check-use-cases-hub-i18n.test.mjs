import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {useCasesHubCopy} from '../i18n/use-cases-hub.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  return 'string';
}

test('All nine Use Cases hub catalogs share identical structure and unique branded titles', () => {
  const reference = shape(useCasesHubCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = useCasesHubCopy(code);
    assert.deepEqual(shape(data), reference, `${code} Use Cases hub catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Use Cases hub pages render visual 6-guide grid, ecosystem snapshot, localized workflow finder, schema, active App Store links, and zero leaked syntax', () => {
  const slugs = [
    'ai-dictation-for-mac',
    'voice-typing-iphone-ipad',
    'voice-notes-apple-watch',
    'thought-capture',
    'custom-vocabulary',
    'ai-workflows',
  ];
  const workflowKeys = ['ios-capture', 'ios-focus', 'watch-capture', 'watch-focus', 'mac-capture', 'mac-focus'];

  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases')}"`), `${code} canonical`);
    assert.ok(html.includes('class="uc-ecosystem"'), `${code} hero ecosystem visual`);
    assert.ok(html.includes('data-workflow-finder'), `${code} interactive localized workflow finder`);

    for (const slug of slugs) {
      assert.ok(html.includes(`href="${pagePath(code, `use-cases/${slug}`)}"`), `${code} missing localized link for ${slug}`);
    }
    for (const key of workflowKeys) {
      assert.ok(html.includes(`data-finder-panel="${key}"`), `${code} missing finder panel ${key}`);
    }
    for (const asset of [
      '/assets/meerkat-widget-light.png',
      '/assets/use-cases/iphone-lockscreen-activity.webp',
      '/assets/use-cases/ipad-keyboard.webp',
      '/assets/use-cases/watch-complication.webp',
      '/assets/use-cases/watch-saved.webp',
      '/assets/use-cases/thought-capture-banner.webp',
      '/assets/use-cases/iphone-capture.webp',
      '/assets/use-cases/ipad-library.webp',
      '/assets/use-cases/iphone-library-watch.webp',
    ]) {
      assert.ok(html.includes(asset), `${code} missing visual asset ${asset}`);
    }
    for (const techRoute of [
      'journal/dictation-with-your-own-api-key',
      'journal/dictation-cleanup-with-claude-code-and-codex-cli',
    ]) {
      assert.ok(html.includes(`href="${pagePath(code, techRoute)}"`), `${code} missing localized link to ${techRoute}`);
    }
    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should avoid 整理干净/整理乾淨`);
    }
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"CollectionPage"'), `${code} CollectionPage JSON-LD`);
    assert.ok(html.includes('"@type":"ItemList"'), `${code} ItemList JSON-LD`);
    assert.ok(!html.includes('{{'), `${code} leaked token syntax`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

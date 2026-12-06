import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, languages, macDownload} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Mac dictation comparison guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/apple-dictation-vs-ai-voice-to-text-mac/index.html');
  const html = applySiteChrome(raw, '/journal/apple-dictation-vs-ai-voice-to-text-mac/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/apple-dictation-vs-ai-voice-to-text-mac/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('/assets/field-notes/providers-and-keys.webp'));
  assert.ok(raw.includes('/assets/field-notes/keyboard-discovery.webp'));
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(!raw.includes('priceId='));

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-06'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['macOS Dictation', 'Writing Tools', 'MacWhisper', 'Superwhisper', 'Wispr Flow', 'MeerKatta']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.equal((main.match(/class="watch-carousel-pills"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 6, 'expected 6 carousel pill links');
  assert.ok(main.includes('A missing comma costs less to fix than a changed commitment.'));
  assert.ok(main.includes('Side-by-side summary:'));

  // Enforce approachable carousel-before-summary reading order.
  assert.ok(main.indexOf('id="options"') < main.indexOf('id="differences"'));
  assert.ok(main.indexOf('id="differences"') < main.indexOf('id="self-test"'));
  assert.ok(main.indexOf('id="self-test"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  // English-only article language switcher links to localized homepages.
  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/apple-dictation-vs-ai-voice-to-text-mac/"'));
});

test('Mac dictation comparison guide is listed in sitemap, journal index, Watch guide, and all 9 Mac use-case pages', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/apple-dictation-vs-ai-voice-to-text-mac/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/apple-dictation-vs-ai-voice-to-text-mac/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/apple-dictation-vs-ai-voice-to-text-mac.css'));
  assert.ok(read('journal/best-apple-watch-dictation-apps/index.html').includes('href="/journal/apple-dictation-vs-ai-voice-to-text-mac/"'));

  for (const {code} of languages) {
    const macHtml = renderPage(code, 'use-cases/ai-dictation-for-mac');
    assert.ok(
      macHtml.includes('href="/journal/apple-dictation-vs-ai-voice-to-text-mac/"'),
      `${code} Mac use-case page missing link to Mac comparison guide`,
    );
    if (code !== 'en') {
      assert.ok(
        macHtml.includes('href="/journal/apple-dictation-vs-ai-voice-to-text-mac/" hreflang="en"'),
        `${code} Mac use-case page should mark English-only guide with hreflang="en"`,
      );
    }
  }
});

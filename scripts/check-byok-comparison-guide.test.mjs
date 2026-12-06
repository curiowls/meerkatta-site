import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, languages, macDownload} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('One-time & BYOK Mac dictation guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/one-time-payment-byok-dictation-apps-mac/index.html');
  const html = applySiteChrome(raw, '/journal/one-time-payment-byok-dictation-apps-mac/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/one-time-payment-byok-dictation-apps-mac/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('/assets/field-notes/providers-and-keys.webp'));
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(!raw.includes('priceId='));
  assert.ok(!/chosen model and API|provider\/model|model you (choose|select|pick)/i.test(raw), 'BYOK uses provider-level selection');

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-06'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['Hex', 'VoiceInk', 'Spokenly', 'BetterDictation', 'MacWhisper Pro', 'Superwhisper', 'MeerKatta', 'Wispr Flow', 'Willow Voice']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.equal((main.match(/class="watch-carousel-pills[^"]*"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 7, 'expected 7 carousel pill links');
  assert.ok(main.includes('Side-by-side summary:'));

  // Enforce carousel-before-summary flow.
  assert.ok(main.indexOf('id="apps"') < main.indexOf('id="how-byok-works"'));
  assert.ok(main.indexOf('id="how-byok-works"') < main.indexOf('id="checklist"'));
  assert.ok(main.indexOf('id="checklist"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  // English-only article language switcher links to localized homepages.
  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/one-time-payment-byok-dictation-apps-mac/"'));
});

test('One-time & BYOK Mac guide is listed in sitemap, journal index, Mac comparison guide, and all 9 BYOK decision guides', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/one-time-payment-byok-dictation-apps-mac/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/one-time-payment-byok-dictation-apps-mac/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/one-time-payment-byok-dictation-apps-mac.css'));
  assert.ok(read('journal/apple-dictation-vs-ai-voice-to-text-mac/index.html').includes('href="/journal/one-time-payment-byok-dictation-apps-mac/"'));

  for (const {code} of languages) {
    const byokHtml = renderPage(code, 'journal/dictation-with-your-own-api-key');
    assert.ok(
      byokHtml.includes('href="/journal/one-time-payment-byok-dictation-apps-mac/"'),
      `${code} BYOK guide missing link to one-time/BYOK comparison`,
    );
    if (code !== 'en') {
      assert.ok(
        byokHtml.includes('href="/journal/one-time-payment-byok-dictation-apps-mac/" hreflang="en"'),
        `${code} BYOK guide should mark English-only comparison with hreflang="en"`,
      );
    }
  }
});

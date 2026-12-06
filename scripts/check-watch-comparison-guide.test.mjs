import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, languages, macDownload} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Apple Watch comparison guide has valid structure, schema, honest limits, and active App Store links', () => {
  const raw = read('journal/best-apple-watch-dictation-apps/index.html');
  const html = applySiteChrome(raw, '/journal/best-apple-watch-dictation-apps/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/best-apple-watch-dictation-apps/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('href="/use-cases/voice-notes-apple-watch/"'));
  assert.ok(raw.includes('href="/journal/dictation-with-your-own-api-key/"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(raw.includes('Wispr Flow'));
  assert.ok(raw.includes('Superwhisper'));
  assert.ok(!raw.includes('priceId='));

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-05'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['Apple Watch Dictation', 'Apple Voice Memos', 'Just Press Record', 'Drafts', 'Bear', 'Whisper Memos', 'Voicenotes', 'MeerKatta']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.equal((main.match(/class="watch-carousel-pills"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 8, 'expected 8 carousel pill links');
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'), 'missing carousel script');
  assert.ok(main.includes('Side-by-side summary:'), 'summary heading expected after breakdown');
  assert.ok(main.indexOf('id="reviews"') < main.indexOf('id="criteria"'), 'app-by-app breakdown should appear above Watch criteria and screens');
  assert.ok(main.indexOf('id="criteria"') < main.indexOf('id="categories"'), 'Watch criteria and screens should appear above 3 categories');
  assert.ok(main.indexOf('id="categories"') < main.indexOf('id="matrix"'), '3 categories should appear above summary table');
  assert.ok(main.indexOf('id="matrix"') < main.indexOf('id="how-to-choose"'), 'summary table should appear above how to choose');
  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  // Verify English-only article language picker links to localized homepages.
  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/best-apple-watch-dictation-apps/"'));
});

test('Apple Watch comparison guide is listed in sitemap, journal index, and Watch use-case related links', () => {
  const sitemap = read('public/sitemap.xml');
  assert.ok(sitemap.includes('https://meerkatta.com/journal/best-apple-watch-dictation-apps/'));

  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/best-apple-watch-dictation-apps/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/best-apple-watch-dictation-apps.css'));

  for (const {code} of languages) {
    const watchHtml = renderPage(code, 'use-cases/voice-notes-apple-watch');
    assert.ok(
      watchHtml.includes('href="/journal/best-apple-watch-dictation-apps/"'),
      `${code} Watch use-case page missing link to comparison guide`,
    );
    if (code !== 'en') {
      assert.ok(
        watchHtml.includes('href="/journal/best-apple-watch-dictation-apps/" hreflang="en"'),
        `${code} Watch use-case page should mark English-only comparison guide with hreflang="en"`,
      );
    }
  }
});

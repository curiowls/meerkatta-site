import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, languages, macDownload} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Action Button & Lock Screen voice notes guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/iphone-action-button-lock-screen-voice-notes/index.html');
  const html = applySiteChrome(raw, '/journal/iphone-action-button-lock-screen-voice-notes/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/iphone-action-button-lock-screen-voice-notes/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('/assets/use-cases/thought-capture-banner.webp'));
  assert.ok(raw.includes('/assets/use-cases/iphone-lockscreen-activity.webp'));
  assert.ok(raw.includes('/assets/use-cases/iphone-capture.webp'));
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(!raw.includes('priceId='));
  assert.ok(!/chosen model and API|provider\/model|model you (choose|select|pick)/i.test(raw), 'BYOK uses provider-level selection');

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-17'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['Apple Voice Memos', 'Apple Shortcuts', 'Drafts', 'Whisper Memos', 'Voicenotes', 'MeerKatta']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.ok(main.includes('data-carousel-controls'), 'missing carousel controls attribute');
  assert.equal((main.match(/class="watch-carousel-pills[^"]*"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 6, 'expected 6 carousel pill links');
  assert.ok(main.includes('Side-by-side summary:'));

  // Enforce carousel-before-summary flow.
  assert.ok(main.indexOf('id="options"') < main.indexOf('id="shortcut-recipe"'));
  assert.ok(main.indexOf('id="shortcut-recipe"') < main.indexOf('id="lock-limits"'));
  assert.ok(main.indexOf('id="lock-limits"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  // English-only article language switcher links to localized homepages.
  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/iphone-action-button-lock-screen-voice-notes/"'));
});

test('Action Button & Lock Screen guide is listed in sitemap, journal index, iOS keyboard guide, and all 9 thought-capture pages', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/iphone-action-button-lock-screen-voice-notes/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/iphone-action-button-lock-screen-voice-notes/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/iphone-action-button-lock-screen-voice-notes.css'));
  assert.ok(read('journal/best-iphone-ai-dictation-keyboard-apps/index.html').includes('href="/journal/iphone-action-button-lock-screen-voice-notes/"'));

  for (const {code} of languages) {
    const tcHtml = renderPage(code, 'use-cases/thought-capture');
    assert.ok(
      tcHtml.includes('href="/journal/iphone-action-button-lock-screen-voice-notes/"'),
      `${code} thought-capture page missing link to Action Button / Lock Screen guide`,
    );
    if (code !== 'en') {
      assert.ok(
        tcHtml.includes('href="/journal/iphone-action-button-lock-screen-voice-notes/" hreflang="en"'),
        `${code} thought-capture page should mark English-only comparison with hreflang="en"`,
      );
    }
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, macDownload} from '../i18n/config.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Voice Memo Graveyard guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/escape-the-voice-memo-graveyard/index.html');
  const html = applySiteChrome(raw, '/journal/escape-the-voice-memo-graveyard/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/escape-the-voice-memo-graveyard/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('/assets/use-cases/watch-complication.webp'));
  assert.ok(raw.includes('/assets/use-cases/watch-saved.webp'));
  assert.ok(raw.includes('/assets/use-cases/ipad-library.webp'));
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(!raw.includes('priceId='));
  assert.ok(!/\bADHD\b/i.test(raw), 'keep walking voice-note guide strictly non-clinical');
  assert.ok(!/chosen model and API|provider\/model|model you (choose|select|pick)/i.test(raw), 'BYOK uses provider-level selection');

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-26'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['Apple Voice Memos', 'Apple Shortcuts', 'Whisper Memos', 'Voicenotes', 'MeerKatta']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.ok(main.includes('data-carousel-controls'), 'missing carousel controls attribute');
  assert.equal((main.match(/class="watch-carousel-pills[^"]*"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 5, 'expected 5 carousel pill links');
  assert.ok(main.includes('Side-by-side summary:'));

  assert.ok(main.indexOf('id="setups"') < main.indexOf('id="why-graveyard"'));
  assert.ok(main.indexOf('id="why-graveyard"') < main.indexOf('id="ritual"'));
  assert.ok(main.indexOf('id="ritual"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/escape-the-voice-memo-graveyard/"'));
});

test('Voice Memo Graveyard guide is wired into sitemap, journal index, return note, and Lock Screen guide', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/escape-the-voice-memo-graveyard/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/escape-the-voice-memo-graveyard/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/escape-the-voice-memo-graveyard.css'));
  assert.ok(read('journal/return-to-what-you-capture/index.html').includes('href="/journal/escape-the-voice-memo-graveyard/"'));
  assert.ok(read('journal/iphone-action-button-lock-screen-voice-notes/index.html').includes('href="/journal/escape-the-voice-memo-graveyard/"'));
});

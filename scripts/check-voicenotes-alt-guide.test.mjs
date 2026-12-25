import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, macDownload} from '../i18n/config.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Voicenotes alternatives guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/voicenotes-alternatives-apple-byok/index.html');
  const html = applySiteChrome(raw, '/journal/voicenotes-alternatives-apple-byok/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/voicenotes-alternatives-apple-byok/"'));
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
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-27'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['AudioPen', 'Letterly', 'Aiko', 'MacWhisper Pro', 'Superwhisper', 'MeerKatta', 'Voicenotes']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.ok(main.includes('data-carousel-controls'), 'missing carousel controls attribute');
  assert.equal((main.match(/class="watch-carousel-pills[^"]*"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 6, 'expected 6 carousel pill links');
  assert.ok(main.includes('Side-by-side summary:'));

  assert.ok(main.indexOf('id="alternatives"') < main.indexOf('id="why-switch"'));
  assert.ok(main.indexOf('id="why-switch"') < main.indexOf('id="cost-math"'));
  assert.ok(main.indexOf('id="cost-math"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/voicenotes-alternatives-apple-byok/"'));
});

test('Voicenotes alternatives guide is wired into sitemap, journal index, and walking guide', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/voicenotes-alternatives-apple-byok/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/voicenotes-alternatives-apple-byok/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/voicenotes-alternatives-apple-byok.css'));
  assert.ok(read('journal/escape-the-voice-memo-graveyard/index.html').includes('href="/journal/voicenotes-alternatives-apple-byok/"'));
});

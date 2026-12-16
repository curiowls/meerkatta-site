import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appStore, languages, macDownload} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {applySiteChrome} from './site-chrome-plugin.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('iPhone & iPad AI dictation keyboard guide has valid structure, order, carousel, schema, and active App Store links', () => {
  const raw = read('journal/best-iphone-ai-dictation-keyboard-apps/index.html');
  const html = applySiteChrome(raw, '/journal/best-iphone-ai-dictation-keyboard-apps/');
  assert.equal((raw.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(raw.includes('rel="canonical" href="https://meerkatta.com/journal/best-iphone-ai-dictation-keyboard-apps/"'));
  assert.ok(raw.includes('<main class="journal-article field-note">'), 'leave id injection to localizationPlugin');
  assert.ok(raw.includes(`href="${appStore}"`));
  assert.ok(raw.includes(`href="${macDownload}"`));
  assert.ok(raw.includes('/assets/use-cases/ipad-keyboard.webp'));
  assert.ok(raw.includes('/assets/use-cases/iphone-lockscreen-activity.webp'));
  assert.ok(raw.includes('/assets/use-cases/iphone-capture.webp'));
  assert.ok(raw.includes('src="/assets/field-notes/watch-carousel.js"'));
  assert.ok(raw.includes('3,000-word intro pass'));
  assert.ok(raw.includes('first 7 days free'));
  assert.ok(!raw.includes('priceId='));
  assert.ok(!/chosen model and API|provider\/model|model you (choose|select|pick)/i.test(raw), 'BYOK uses provider-level selection');

  const graph = JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'BlogPosting' && node.datePublished === '2026-12-09'));
  assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 6);

  const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  for (const name of ['Apple Dictation', 'Wispr Flow', 'Superwhisper', 'Spokenly', 'Typeless', 'Willow Voice', 'MeerKatta', 'Aqua Voice', 'KeyShift AI']) {
    assert.ok(main.includes(name), `missing ${name}`);
  }
  assert.ok(main.includes('data-watch-carousel'), 'missing carousel container');
  assert.ok(main.includes('data-carousel-controls'), 'missing carousel controls attribute');
  assert.equal((main.match(/class="watch-carousel-pills[^"]*"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 7, 'expected 7 carousel pill links');
  assert.ok(main.includes('Side-by-side summary:'));

  // Enforce carousel-before-summary flow.
  assert.ok(main.indexOf('id="apps"') < main.indexOf('id="how-ios-keyboards-work"'));
  assert.ok(main.indexOf('id="how-ios-keyboards-work"') < main.indexOf('id="checklist"'));
  assert.ok(main.indexOf('id="checklist"') < main.indexOf('id="summary"'));
  assert.ok(main.indexOf('id="summary"') < main.indexOf('id="how-to-choose"'));

  const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
  assert.ok(!withoutLinks.includes('App Store'), 'unlinked App Store mention in <main>');

  // English-only article language switcher links to localized homepages.
  assert.ok(html.includes('value="/zh-Hans/"'));
  assert.ok(!html.includes('value="/zh-Hans/journal/best-iphone-ai-dictation-keyboard-apps/"'));
});

test('iPhone & iPad AI dictation keyboard guide is listed in sitemap, journal index, BYOK comparison guide, and all 9 iOS use-case pages', () => {
  assert.ok(read('public/sitemap.xml').includes('https://meerkatta.com/journal/best-iphone-ai-dictation-keyboard-apps/'));
  const journalIndex = read('journal/index.html');
  assert.ok(journalIndex.includes('href="/journal/best-iphone-ai-dictation-keyboard-apps/"'));
  assert.ok(journalIndex.includes('/assets/field-notes/best-iphone-ai-dictation-keyboard-apps.css'));
  assert.ok(read('journal/one-time-payment-byok-dictation-apps-mac/index.html').includes('href="/journal/best-iphone-ai-dictation-keyboard-apps/"'));

  for (const {code} of languages) {
    const iosHtml = renderPage(code, 'use-cases/voice-typing-iphone-ipad');
    assert.ok(
      iosHtml.includes('href="/journal/best-iphone-ai-dictation-keyboard-apps/"'),
      `${code} iPhone/iPad use-case page missing link to comparison guide`,
    );
    if (code !== 'en') {
      assert.ok(
        iosHtml.includes('href="/journal/best-iphone-ai-dictation-keyboard-apps/" hreflang="en"'),
        `${code} iPhone/iPad use-case page should mark English-only comparison with hreflang="en"`,
      );
    }
  }
});

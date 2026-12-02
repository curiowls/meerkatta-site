import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {thoughtCaptureCopy} from '../i18n/use-cases/thought-capture.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  return 'string';
}

test('All nine Thought Capture catalogs share identical structure and unique branded titles', () => {
  const reference = shape(thoughtCaptureCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = thoughtCaptureCopy(code);
    assert.deepEqual(shape(data), reference, `${code} Thought Capture catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Thought Capture pages render interactive capture demo, real screenshots, Ohlalarm quiet links, schema, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/thought-capture');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/thought-capture')}"`), `${code} canonical`);
    assert.ok(html.includes('data-trigger-demo'), `${code} interactive hero trigger demo`);
    for (const device of ['iphone', 'watch', 'mac']) {
      assert.ok(html.includes(`data-trigger-device="${device}"`), `${code} missing hero trigger button ${device}`);
      assert.ok(html.includes(`data-trigger-panel="${device}"`), `${code} missing hero trigger panel ${device}`);
    }
    assert.ok(html.includes('data-capture-demo'), `${code} interactive capture demo`);
    for (const panel of ['walking', 'continue', 'reading']) {
      assert.ok(html.includes(`data-capture-panel="${panel}"`), `${code} missing panel ${panel}`);
      assert.ok(html.includes(`data-capture-scenario="${panel}"`), `${code} missing scenario button ${panel}`);
    }
    assert.ok(
      html.includes('class="quiet-product-link" href="https://ohlalarm.com/?utm_source=meerkatta&amp;utm_medium=referral&amp;utm_campaign=voice_example&amp;utm_content=thought_capture"'),
      `${code} missing Ohlalarm quiet product link`,
    );
    for (const asset of [
      '/assets/meerkat-widget-light.png',
      '/assets/use-cases/watch-complication.webp',
      '/assets/use-cases/thought-capture-banner.webp',
      '/assets/use-cases/iphone-capture.webp',
      '/assets/use-cases/ipad-library.webp',
    ]) {
      assert.ok(html.includes(asset), `${code} missing visual asset ${asset}`);
    }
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

test('Localized Use Cases, iPhone & iPad, and Apple Watch pages link directly to the localized Thought Capture guide', () => {
  for (const {code} of languages) {
    const targetHref = pagePath(code, 'use-cases/thought-capture');
    for (const sourcePage of ['use-cases', 'use-cases/voice-typing-iphone-ipad', 'use-cases/voice-notes-apple-watch']) {
      const html = renderPage(code, sourcePage);
      assert.ok(html.includes(`href="${targetHref}"`), `${code} ${sourcePage} missing localized Thought Capture link`);
      if (code !== 'en') {
        const c = catalogs[code];
        assert.ok(
          !html.includes(`href="${targetHref}" hreflang="en"`),
          `${code} ${sourcePage} still marks localized Thought Capture link as hreflang="en"`,
        );
        assert.ok(
          !html.includes(`href="${targetHref}">${c.common.english}`),
          `${code} ${sourcePage} still appends English tag to localized Thought Capture link`,
        );
      }
    }
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {watchGuideCopy} from '../i18n/use-cases/voice-notes-apple-watch.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim(), 'Empty Apple Watch guide translation');
  assert.ok(!/TODO|TRANSLATE|undefined/.test(value), 'Unfinished Apple Watch guide translation');
  return 'string';
}

test('All nine Apple Watch guide catalogs share identical structure and unique branded titles', () => {
  const reference = shape(watchGuideCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = watchGuideCopy(code);
    assert.deepEqual(shape(data), reference, `${code} Apple Watch catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine Apple Watch pages render hero tap visual, screens, 3-way compare, schema, active App Store links, and zero leaked markdown', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/voice-notes-apple-watch');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/voice-notes-apple-watch')}"`), `${code} canonical`);
    assert.ok(html.includes('class="watch-tap-ring"'), `${code} hero tap ring`);
    assert.ok(html.includes('class="watch-tap-finger"'), `${code} hero pointing finger silhouette`);
    assert.ok(html.includes('/assets/use-cases/watch-complication.webp'), `${code} complication image`);
    assert.ok(html.includes('/assets/use-cases/watch-recording.webp'), `${code} watch recording image`);
    assert.ok(html.includes('/assets/use-cases/watch-saved.webp'), `${code} watch saved image`);
    assert.ok(html.includes('/assets/use-cases/watch-recent.webp'), `${code} watch recent image`);
    assert.ok(html.includes('/assets/use-cases/watch-playback.webp'), `${code} watch playback image`);
    assert.ok(html.includes('/assets/use-cases/iphone-library-watch.webp'), `${code} iPhone Library watch handoff image`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"SoftwareApplication"'), `${code} SoftwareApplication JSON-LD`);
    assert.ok(html.includes('"operatingSystem":"watchOS 10.0 or later, iOS 17.0 or later"'), `${code} watchOS schema`);
    assert.ok(!html.includes('**'), `${code} leaked bold markdown`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized Getting Started pages link directly to the localized Apple Watch guide and setup anchor', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'welcome');
    const baseHref = pagePath(code, 'use-cases/voice-notes-apple-watch');
    assert.ok(html.includes(`href="${baseHref}"`), `${code} welcome missing localized Watch guide link`);
    assert.ok(html.includes(`href="${baseHref}#setup"`), `${code} welcome missing localized Watch setup anchor link`);
    if (code !== 'en') {
      const c = catalogs[code];
      assert.ok(
        !html.includes(`href="${baseHref}" hreflang="en"`),
        `${code} welcome still marks localized Watch guide as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${baseHref}#setup" hreflang="en"`),
        `${code} welcome still marks localized Watch setup link as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${baseHref}">${c.common.english}`),
        `${code} welcome still appends English tag to localized Watch guide`,
      );
    }
  }
});

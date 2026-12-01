import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {iosVoiceTypingCopy} from '../i18n/use-cases/voice-typing-iphone-ipad.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim(), 'Empty iPhone & iPad guide translation');
  assert.ok(!/TODO|TRANSLATE|undefined/.test(value), 'Unfinished iPhone & iPad guide translation');
  return 'string';
}

test('All nine iPhone & iPad guide catalogs share identical structure and unique branded titles', () => {
  const reference = shape(iosVoiceTypingCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = iosVoiceTypingCopy(code);
    assert.deepEqual(shape(data), reference, `${code} iPhone & iPad catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine iPhone & iPad pages render real screenshots, active App Store links, schema, and zero leaked markdown', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'use-cases/voice-typing-iphone-ipad');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'use-cases/voice-typing-iphone-ipad')}"`), `${code} canonical`);
    assert.ok(html.includes('data-page-nav'), `${code} floating page nav`);
    assert.ok(html.includes('/assets/use-cases/ipad-keyboard.webp'), `${code} iPad keyboard screenshot`);
    assert.ok(html.includes('/assets/use-cases/iphone-lockscreen-activity.webp'), `${code} Lock Screen screenshot`);
    assert.ok(html.includes('/assets/use-cases/iphone-capture.webp'), `${code} Capture screenshot`);
    assert.ok(html.includes('/assets/use-cases/ipad-library.webp'), `${code} iPad Library screenshot`);
    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"SoftwareApplication"'), `${code} SoftwareApplication JSON-LD`);
    assert.ok(html.includes('"operatingSystem":"iOS, iPadOS"'), `${code} OS schema`);
    assert.ok(!html.includes('**'), `${code} leaked bold markdown`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

test('Localized Getting Started pages link directly to the localized iPhone & iPad guide and keyboard anchor', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'welcome');
    const baseHref = pagePath(code, 'use-cases/voice-typing-iphone-ipad');
    assert.ok(html.includes(`href="${baseHref}"`), `${code} welcome missing localized iOS guide link`);
    assert.ok(html.includes(`href="${baseHref}#keyboard"`), `${code} welcome missing localized iOS keyboard anchor link`);
    if (code !== 'en') {
      const c = catalogs[code];
      assert.ok(
        !html.includes(`href="${baseHref}" hreflang="en"`),
        `${code} welcome still marks localized iOS guide as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${baseHref}#keyboard" hreflang="en"`),
        `${code} welcome still marks localized iOS keyboard link as hreflang="en"`,
      );
      assert.ok(
        !html.includes(`href="${baseHref}">${c.common.english}`),
        `${code} welcome still appends English tag to localized iOS guide`,
      );
    }
  }
});

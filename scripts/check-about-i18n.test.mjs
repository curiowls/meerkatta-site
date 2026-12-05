import test from 'node:test';
import assert from 'node:assert/strict';
import {appStore, languages, macDownload, pagePath} from '../i18n/config.mjs';
import {renderPage} from '../i18n/render.mjs';
import {aboutCopy} from '../i18n/about.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  assert.equal(typeof value, 'string');
  assert.ok(value.trim().length > 0, 'empty catalog string');
  return 'string';
}

test('All nine About catalogs share identical structure and unique branded titles', () => {
  const reference = shape(aboutCopy('en'));
  const titles = new Set();
  for (const {code} of languages) {
    const data = aboutCopy(code);
    assert.deepEqual(shape(data), reference, `${code} about catalog shape`);
    assert.ok(data.meta.title.includes('MeerKatta'), `${code} missing branded title`);
    assert.ok(!titles.has(data.meta.title), `${code} duplicate title`);
    titles.add(data.meta.title);
  }
});

test('All nine About pages render manifesto, Lugugul Design link, all 4 Apple devices, parallel callouts, schema, active App Store links, and zero leaked syntax', () => {
  for (const {code} of languages) {
    const html = renderPage(code, 'about');
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${code} H1 count`);
    assert.ok(html.includes(`lang="${code}"`), `${code} lang attribute`);
    assert.ok(html.includes(`href="https://meerkatta.com${pagePath(code, 'about')}"`), `${code} canonical`);
    assert.ok(html.includes('href="/assets/about.css"'), `${code} about stylesheet`);
    assert.ok(html.includes('class="ab-beats"'), `${code} manifesto beats card`);
    assert.ok(html.includes('class="ab-quote"'), `${code} founder quote`);
    assert.ok(html.includes('class="ab-channel-grid"'), `${code} parallel Mac & Apple channel cards`);
    assert.ok(html.includes('class="ab-cross-device"'), `${code} cross-device license bar`);
    assert.ok(html.includes('https://lugugul.com/'), `${code} Lugugul Design link`);
    assert.ok(html.includes('Apple Watch'), `${code} Apple Watch coverage`);
    assert.ok(/3[.,\u00a0]?000/.test(html), `${code} missing 3,000-word iOS intro pass`);

    for (const route of ['use-cases', 'use-cases/custom-vocabulary', 'pricing']) {
      assert.ok(html.includes(`href="${pagePath(code, route)}"`), `${code} missing localized link to ${route}`);
    }

    if (code === 'zh-Hans' || code === 'zh-Hant') {
      assert.ok(!html.includes('整理干净') && !html.includes('整理乾淨'), `${code} should avoid 整理干净/整理乾淨`);
    }

    assert.ok(html.includes(`href="${appStore}"`), `${code} App Store link`);
    assert.ok(html.includes(`href="${macDownload}"`), `${code} Mac download link`);
    assert.ok(html.includes('"@type":"AboutPage"'), `${code} AboutPage JSON-LD`);
    assert.ok(html.includes('"@type":"BreadcrumbList"'), `${code} BreadcrumbList JSON-LD`);

    assert.ok(!html.includes('{{'), `${code} leaked double-brace syntax`);
    assert.ok(!html.includes(']('), `${code} leaked markdown link`);

    const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(!main.includes('*'), `${code} leaked asterisk markdown in <main>`);
    const withoutLinks = main.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(!withoutLinks.includes('App Store'), `${code} has unlinked App Store mention in <main>`);
  }
});

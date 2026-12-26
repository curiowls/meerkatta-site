import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {languages, pagePath} from '../i18n/config.mjs';
import {catalogs, renderPage} from '../i18n/render.mjs';
import {homepageCopy} from '../i18n/home.mjs';

test('All nine homepages have full copy, demos, navigation and indexable metadata', () => {
  const reference = Object.keys(homepageCopy('en', catalogs.en)).sort();
  for (const {code} of languages) {
    const copy = homepageCopy(code, catalogs[code]);
    assert.deepEqual(Object.keys(copy).sort(), reference, `${code}: copy parity`);
    for (const [key, value] of Object.entries(copy)) {
      assert.ok(value.trim(), `${code}.${key}: empty`);
      assert.ok(!/<script|\son\w+\s*=|javascript:/i.test(value), `${code}.${key}: unexpected active markup`);
    }
    const html = renderPage(code, '');
    for (const id of ['dunes','lookout','work','voice','home','pricing','faq','ready','cap-iphone','cap-mac']) assert.ok(html.includes(`id="${id}"`), `${code}: missing ${id}`);
    assert.equal((html.match(/data-expand/g)||[]).length,4);
    assert.equal((html.match(/hreflang=/g)||[]).length,12);
    assert.ok(html.includes('class="panel w-journal"'));
    assert.ok(!html.includes('class="activity-stop"'), `${code}: idle Live Activity must not show stop`);
    assert.ok(html.includes('id="inject-ios"'));
    assert.ok(html.includes('id="inject-mac"'));
    assert.equal((html.match(new RegExp(copy.t62.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, 2, `${code}: shared result in both tabs`);
    assert.ok(html.includes('class="language-display"'));
    assert.ok(!html.includes('Português (Brasil)'));
    assert.ok(html.includes(`rel="canonical" href="https://meerkatta.com${pagePath(code)}"`));
    assert.ok(html.includes('data-language-switch'));
    assert.ok(html.includes(`href="${pagePath(code,'welcome')}"`));
    assert.ok(!/\{\{|noindex|In the making|Prototype note|experience prototype/.test(html));
    assert.ok(html.includes('macOS, iOS, iPadOS, watchOS'));
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    const app = graph.find(item=>item['@type']==='SoftwareApplication');
    assert.equal(app['@id'],'https://meerkatta.com/#software');
    assert.deepEqual(app.offers.map(offer=>offer.price),['33.00','99.99','9.99']);
    assert.equal(graph.find(item=>item['@type']==='FAQPage').mainEntity.length,4);
  }
});

test('No English fallback for translated demo and journey copy', () => {
  const en = homepageCopy('en', catalogs.en);
  for (const {code} of languages.filter(l=>l.code!=='en')) {
    const c = homepageCopy(code, catalogs[code]);
    for (const key of ['t12','t13','t19','t28','t29','t41','t47','t58','t62','t80','t84','t92','t99','t126','t128','t130','a5','a6','a7','a8']) assert.notEqual(c[key], en[key], `${code}.${key}`);
  }
});

test('All nine homepages link directly to core commercial use-case and technical guide pages', () => {
  const routes = [
    'use-cases/ai-dictation-for-mac',
    'use-cases/voice-typing-iphone-ipad',
    'use-cases/voice-notes-apple-watch',
    'use-cases/thought-capture',
    'use-cases/custom-vocabulary',
    'use-cases/ai-workflows',
    'journal/dictation-with-your-own-api-key',
    'journal/dictation-cleanup-with-claude-code-and-codex-cli',
  ];
  for (const {code} of languages) {
    const html = renderPage(code, '');
    for (const route of routes) {
      assert.ok(html.includes(`href="${pagePath(code, route)}"`), `${code}: missing direct link to ${pagePath(code, route)}`);
    }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    const app = graph.find(item => item['@type'] === 'SoftwareApplication');
    assert.deepEqual(app.sameAs, [
      'https://apps.apple.com/app/meerkatta/id6766122029',
      'https://github.com/curiowls/meerkattasparkle',
      'https://lugugul.com/products',
    ]);
  }
});

test('Homepage #downloads and #pricing anchors declare scroll-margin-top to clear fixed nav', () => {
  const worldCss = readFileSync(new URL('../world/world.css', import.meta.url), 'utf8');
  assert.match(worldCss, /#downloads\s*\{[^}]*scroll-margin-top:/, '#downloads must declare scroll-margin-top so Get MeerKatta keeps hero buttons in view');
  assert.match(worldCss, /\.under\s*\{[^}]*scroll-margin-top:/, '.under (#pricing) must declare scroll-margin-top to clear fixed nav');
});

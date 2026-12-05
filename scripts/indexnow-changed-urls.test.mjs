import assert from 'node:assert/strict'
import {test} from 'node:test'
import {collectChangedUrls, snapshotAt} from './indexnow-changed-urls.mjs'

const origin = 'https://meerkatta.com'
const config = (codes = ['en', 'fr', 'ja']) => `
export const languages = ${JSON.stringify(codes.map(code => ({code})))};
export const pages = ['', 'about', 'pricing', 'use-cases', 'welcome', 'help'];
export const pagePath = (code, page = '') => (code === 'en' ? '/' : '/' + code + '/') + (page ? page + '/' : '');
`
const catalog = {language: 'Language', common: {trial: 'Seven days'}, home: {title: 'Home'}, pricing: {title: 'Pricing'}}

async function fixture(overrides = {}) {
  const files = {
    'public/sitemap.xml': `<urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/privacy/</loc></url></urlset>`,
    'i18n/config.mjs': config(),
    ...Object.fromEntries(['en', 'fr', 'ja'].map(code => [`i18n/locales/${code}.json`, JSON.stringify(catalog)])),
    ...overrides,
  }
  return snapshotAt('fixture', (_, path) => files[path] || '')
}

test('tracks public English HTML but excludes checkout and unrelated files', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['privacy/index.html', 'pay/index.html', 'padsandbox/index.html', 'docs/note.md', 'style.css'], snapshot, snapshot), [`${origin}/privacy/`])
})

test('includes all six generated pages for a shared locale-copy change', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/locales/fr.json': JSON.stringify({...catalog, common: {trial: 'Updated'}})})
  const urls = collectChangedUrls(['i18n/locales/fr.json'], before, after)
  assert.equal(urls.length, 6)
  assert.ok(urls.every(url => url.startsWith(`${origin}/fr/`)))
})

test('limits a page-specific locale change to that page', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/locales/fr.json': JSON.stringify({...catalog, pricing: {title: 'New pricing'}})})
  assert.deepEqual(collectChangedUrls(['i18n/locales/fr.json'], before, after), [`${origin}/fr/pricing/`])
})

test('ignores catalog formatting-only changes', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/locales/fr.json': JSON.stringify(catalog, null, 2)})
  assert.deepEqual(collectChangedUrls(['i18n/locales/fr.json'], before, after), [])
})

test('English catalog copy is not mistaken for authored English HTML', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/locales/en.json': JSON.stringify({...catalog, pricing: {title: 'New'}})})
  assert.deepEqual(collectChangedUrls(['i18n/locales/en.json'], before, after), [])
})

test('English picker label updates select English public routes', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/locales/en.json': JSON.stringify({...catalog, language: 'New label'})})
  assert.deepEqual(collectChangedUrls(['i18n/locales/en.json'], before, after), [`${origin}/`, `${origin}/privacy/`])
})

test('shared renderer changes include generated and transformed English pages', async () => {
  const snapshot = await fixture()
  const urls = collectChangedUrls(['i18n/render.mjs'], snapshot, snapshot)
  assert.equal(urls.length, 14)
  assert.ok(urls.includes(`${origin}/fr/welcome/`))
  assert.ok(urls.includes(`${origin}/privacy/`))
  assert.ok(!urls.some(url => url.includes('/pay/')))
})

test('retains removed generated URLs for deletion notifications', async () => {
  const before = await fixture()
  const after = await fixture({'i18n/config.mjs': config(['en', 'ja'])})
  const urls = collectChangedUrls(['i18n/config.mjs'], before, after)
  assert.ok(urls.includes(`${origin}/fr/`))
  assert.ok(urls.includes(`${origin}/fr/help/`))
  assert.equal(urls.length, new Set(urls).size)
})

test('first deployment includes the full generated public inventory', async () => {
  const empty = await snapshotAt('zero', () => '')
  const after = await fixture()
  assert.equal(collectChangedUrls(['public/sitemap.xml', 'i18n/config.mjs'], empty, after).length, 14)
})

test('sitemap-only deletions are included', async () => {
  const before = await fixture()
  const after = await fixture({'public/sitemap.xml': `<urlset><url><loc>${origin}/</loc></url></urlset>`})
  assert.deepEqual(collectChangedUrls(['public/sitemap.xml'], before, after), [`${origin}/privacy/`])
})

test('homepage renderer and locale home catalog changes select affected homepages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/home.mjs'], snapshot, snapshot), [`${origin}/`, `${origin}/fr/`, `${origin}/ja/`])
  assert.deepEqual(collectChangedUrls(['i18n/home/en.json'], snapshot, snapshot), [`${origin}/`])
})

test('welcome renderer and locale welcome catalog changes select affected welcome pages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/welcome.mjs'], snapshot, snapshot), [`${origin}/fr/welcome/`, `${origin}/ja/welcome/`, `${origin}/welcome/`])
  assert.deepEqual(collectChangedUrls(['i18n/welcome/en.json'], snapshot, snapshot), [`${origin}/welcome/`])
  assert.deepEqual(collectChangedUrls(['i18n/welcome/ja.json'], snapshot, snapshot), [`${origin}/ja/welcome/`])
})

test('pricing renderer and locale pricing catalog changes select affected pricing pages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/pricing.mjs'], snapshot, snapshot), [`${origin}/fr/pricing/`, `${origin}/ja/pricing/`, `${origin}/pricing/`])
  assert.deepEqual(collectChangedUrls(['i18n/pricing/en.json'], snapshot, snapshot), [`${origin}/pricing/`])
  assert.deepEqual(collectChangedUrls(['i18n/pricing/ja.json'], snapshot, snapshot), [`${origin}/ja/pricing/`])
})

test('help renderer and locale help catalog changes select affected help pages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/help.mjs'], snapshot, snapshot), [`${origin}/fr/help/`, `${origin}/help/`, `${origin}/ja/help/`])
  assert.deepEqual(collectChangedUrls(['i18n/help/en.json'], snapshot, snapshot), [`${origin}/help/`])
  assert.deepEqual(collectChangedUrls(['i18n/help/ja.json'], snapshot, snapshot), [`${origin}/ja/help/`])
})

test('about renderer and locale about catalog changes select affected about pages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/about.mjs'], snapshot, snapshot), [`${origin}/about/`, `${origin}/fr/about/`, `${origin}/ja/about/`])
  assert.deepEqual(collectChangedUrls(['i18n/about/en.json'], snapshot, snapshot), [`${origin}/about/`])
  assert.deepEqual(collectChangedUrls(['i18n/about/ja.json'], snapshot, snapshot), [`${origin}/ja/about/`])
})

test('use-cases hub renderer and catalog changes select affected hub pages', async () => {
  const snapshot = await fixture()
  assert.deepEqual(collectChangedUrls(['i18n/use-cases-hub.mjs'], snapshot, snapshot), [`${origin}/fr/use-cases/`, `${origin}/ja/use-cases/`, `${origin}/use-cases/`])
  assert.deepEqual(collectChangedUrls(['i18n/use-cases-hub/en.json'], snapshot, snapshot), [`${origin}/use-cases/`])
  assert.deepEqual(collectChangedUrls(['i18n/use-cases-hub/ja.json'], snapshot, snapshot), [`${origin}/ja/use-cases/`])
})

test('localized use-case renderer and catalog changes select affected use-case pages', async () => {
  const snapshot = await fixture({
    'i18n/config.mjs': `
export const languages = [{"code":"en"},{"code":"fr"},{"code":"ja"}];
export const pages = ['', 'about', 'pricing', 'use-cases', 'use-cases/ai-dictation-for-mac', 'welcome', 'help'];
export const pagePath = (code, page = '') => (code === 'en' ? '/' : '/' + code + '/') + (page ? page + '/' : '');
`,
  })
  assert.deepEqual(collectChangedUrls(['i18n/use-cases/ai-dictation-for-mac.mjs'], snapshot, snapshot), [
    `${origin}/fr/use-cases/ai-dictation-for-mac/`,
    `${origin}/ja/use-cases/ai-dictation-for-mac/`,
    `${origin}/use-cases/ai-dictation-for-mac/`,
  ])
  assert.deepEqual(collectChangedUrls(['i18n/use-cases/ai-dictation-for-mac/ja.json'], snapshot, snapshot), [
    `${origin}/ja/use-cases/ai-dictation-for-mac/`,
  ])
})

test('localized journal renderer and catalog changes select affected journal pages', async () => {
  const snapshot = await fixture({
    'i18n/config.mjs': `
export const languages = [{"code":"en"},{"code":"fr"},{"code":"ja"}];
export const pages = ['', 'about', 'pricing', 'use-cases', 'journal/dictation-with-your-own-api-key', 'welcome', 'help'];
export const pagePath = (code, page = '') => (code === 'en' ? '/' : '/' + code + '/') + (page ? page + '/' : '');
`,
  })
  assert.deepEqual(collectChangedUrls(['i18n/journal/dictation-with-your-own-api-key.mjs'], snapshot, snapshot), [
    `${origin}/fr/journal/dictation-with-your-own-api-key/`,
    `${origin}/ja/journal/dictation-with-your-own-api-key/`,
    `${origin}/journal/dictation-with-your-own-api-key/`,
  ])
  assert.deepEqual(collectChangedUrls(['i18n/journal/dictation-with-your-own-api-key/fr.json'], snapshot, snapshot), [
    `${origin}/fr/journal/dictation-with-your-own-api-key/`,
  ])
})

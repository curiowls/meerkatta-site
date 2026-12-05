import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {languages, pages, origin, appStore, macDownload, pagePath, languagePicker, alternates, openGraphLocales, escapeHtml as e} from './config.mjs';
import {renderHomepage} from './home.mjs';
import {renderAbout} from './about.mjs';
import {renderPricing} from './pricing.mjs';
import {renderHelp} from './help.mjs';
import {renderWelcome} from './welcome.mjs';
import {renderUseCasesHub} from './use-cases-hub.mjs';
import {renderMacDictation} from './use-cases/ai-dictation-for-mac.mjs';
import {renderIosVoiceTyping} from './use-cases/voice-typing-iphone-ipad.mjs';
import {renderWatchGuide} from './use-cases/voice-notes-apple-watch.mjs';
import {renderThoughtCapture} from './use-cases/thought-capture.mjs';
import {renderCustomVocabulary} from './use-cases/custom-vocabulary.mjs';
import {renderAiWorkflows} from './use-cases/ai-workflows.mjs';
import {renderByokGuide} from './journal/dictation-with-your-own-api-key.mjs';
import {renderCliCleanupGuide} from './journal/dictation-cleanup-with-claude-code-and-codex-cli.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const catalogs = Object.fromEntries(languages.map(({code}) => [code, JSON.parse(readFileSync(resolve(root, `i18n/locales/${code}.json`), 'utf8'))]));
const link = (href, text, cls = '') => `<a href="${e(href)}"${cls ? ` class="${cls}"` : ''}>${e(text)}</a>`;
const cards = (items, cls = 'about-card-grid') => `<div class="${cls}">${items.map(([title, text]) => `<article><h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('')}</div>`;
const section = (title, body, cls = '') => `<section class="locale-section ${cls}"><h2>${e(title)}</h2>${body}</section>`;
const faq = items => `<div class="faq-list">${items.map(([q, a]) => `<div class="faq-item"><button class="faq-question" aria-expanded="false"><span>${e(q)}</span><span class="faq-icon" aria-hidden="true">+</span></button><div class="faq-answer" hidden><p>${e(a)}</p></div></div>`).join('')}</div>`;
const downloads = c => `<div class="hero-actions" id="downloads">${link(macDownload, c.common.mac, 'btn-primary')}${link(appStore, c.common.ios, 'btn-secondary')}</div><p class="hero-download-details">${e(c.common.trial)}</p><p class="platform-release-note">${link(appStore, c.common.watch)}</p>`;

function navigation(code, c) {
  const items = ['use-cases', 'about', 'pricing', 'welcome', 'help'].map((page, i) => link(pagePath(code, page), c.nav[i])).join('') + link(pagePath(code) + '#downloads', c.nav[5], 'nav-cta');
  return `<nav class="site-nav" aria-label="MeerKatta"><div class="nav-inner"><a class="logo-link" href="${pagePath(code)}" aria-label="MeerKatta"><img class="app-logo" src="/app-icon.png" width="44" height="44" alt=""><img class="type-logo" src="/assets/MeerKatta-typelogo-dark.svg" width="150" height="30" alt="MeerKatta"></a><div class="nav-links">${items}</div><details class="mobile-menu"><summary aria-label="${e(c.menu)}"><span></span><span></span><span></span></summary><div class="mobile-menu-panel">${items}</div></details></div></nav>`;
}

function footer(code, c) {
  const english = text => `${text} (${c.common.english})`;
  return `<footer class="site-footer"><div class="footer-inner"><div><a class="footer-logo" href="${pagePath(code)}"><img class="footer-type-logo" src="/assets/MeerKatta-typelogo-dark.svg" width="140" height="28" alt="MeerKatta"></a><p>${e(c.common.tagline)}</p>${link(pagePath(code, 'welcome'), c.nav[3], 'footer-primary-link')}${link(appStore, c.common.ios, 'footer-primary-link')}</div><div class="footer-links">${link(pagePath(code, 'about'), c.nav[1])}${link(pagePath(code, 'pricing'), c.nav[2])}${link(pagePath(code, 'help'), c.nav[4])}${link('/journal/', english(c.common.journal))}${link('/privacy/', english(c.common.privacy))}${link('/terms/', english(c.common.terms))}${link('/refund/', english(c.common.refund))}${link('mailto:hello@meerkatta.com', c.common.support)}</div></div></footer>`;
}

function content(code, page, c) {
  const path = name => pagePath(code, name);
  if (page === '') return `<section class="locale-section locale-hero"><div><p class="eyebrow">${e(c.common.tagline)}</p><h1>${e(c.home.title)}</h1><p class="locale-lead">${e(c.home.lead)}</p>${downloads(c)}</div><div class="locale-example"><p class="eyebrow">${e(c.home.rawLabel)}</p><p>${e(c.home.raw)}</p><hr><p class="eyebrow">${e(c.home.resultLabel)}</p><h2>${e(c.home.resultTitle)}</h2><p>${e(c.home.result)}</p></div></section>${section(c.home.captureTitle, `<div class="locale-capture-demo"><p class="locale-lead">${e(c.home.captureText)}</p><figure><video controls playsinline preload="none" poster="/media/lock-capture-poster.jpg" aria-label="${e(c.home.captureTitle)}"><source src="/media/lock-capture.mp4" type="video/mp4"></video><figcaption>${e(c.common.imageNote)}</figcaption></figure></div>${cards(c.home.features, 'about-trust-grid')}`)}${section(c.nav[4], faq(c.home.faq))}${section(c.common.next, `<p>${e(c.welcome.lead)}</p>${link(path('welcome'), c.common.getStarted, 'btn-secondary')}`)}`;
  if (page === 'about') return `<section class="locale-section locale-prose"><h1>${e(c.about.title)}</h1><p class="locale-lead">${e(c.about.lead)}</p>${c.about.paragraphs.map(text => `<p>${e(text)}</p>`).join('')}</section>${section(c.about.visionTitle, `<p class="locale-lead">${e(c.about.visionLead)}</p>${cards(c.about.principles)}`)}${section(c.about.founderTitle, `<div class="founder-grid"><div><p>${e(c.about.founderText)}</p>${link('https://lugugul.com/', 'Lugugul Design')}</div><blockquote class="founder-quote"><p>“${e(c.about.quote)}”</p><cite>${e(c.about.quoteCredit)}</cite></blockquote></div>`)}${section(c.common.next, downloads(c))}`;
  if (page === 'pricing') {
    const p = c.pricing;
    const usd = value => new Intl.NumberFormat(code, {style:'currency', currency:'USD', currencyDisplay:'code', maximumFractionDigits:2}).format(value);
    return `<section class="locale-section"><h1>${e(p.title)}</h1><p class="locale-lead">${e(p.lead)}</p>${link(appStore, c.common.ios, 'btn-secondary')}<p class="locale-notice">${e(p.checkoutNote)}</p><div class="plan-grid"><article class="plan-card featured"><h2>${e(p.ownTitle)}</h2><p>${e(p.ownText)}</p><p class="price">${e(usd(33))}</p><p>${e(p.launch)}</p>${link('/pay/?plan=lifetime', p.buy, 'btn-primary')}</article><article class="plan-card"><h2>${e(p.managedTitle)}</h2><p>${e(p.managedText)}</p><p class="price">${e(usd(9.99))} <span>/ ${e(p.month)}</span></p>${link('/pay/?plan=monthly', p.monthly, 'btn-secondary')}<p class="price">${e(usd(99.99))} <span>/ ${e(p.year)}</span></p><p>${e(p.annualNote)}</p>${link('/pay/?plan=yearly', p.yearly, 'btn-primary')}</article></div><p class="hero-download-details">${e(c.common.trial)}</p></section>${section(c.nav[4], faq(p.faq))}`;
  }
  if (page === 'use-cases') return `<section class="locale-section"><h1>${e(c.useCases.title)}</h1><p class="locale-lead">${e(c.useCases.lead)}</p>${cards(c.useCases.cards, 'about-trust-grid')}${link(path('welcome'), c.common.getStarted, 'btn-primary')}</section>${section(c.useCases.englishGuide, `<ul class="locale-guide-links">${[['ai-dictation-for-mac','Mac · AI'],['voice-typing-iphone-ipad','iPhone · iPad'],['voice-notes-apple-watch','Apple Watch'],['thought-capture', c.home.features[0][0]],['custom-vocabulary', c.home.features[2][0]],['ai-workflows','AI']].map(([slug, title]) => { const route = `use-cases/${slug}`; const localized = pages.includes(route); return `<li>${link(localized ? pagePath(code, route) : `/${route}/`, localized ? title : `${title} (${c.common.english})`)}</li>`; }).join('')}</ul>`)}${section(c.common.next, downloads(c))}`;
  return `<section class="locale-section"><h1>${e(c.help.title)}</h1><p class="locale-lead">${e(c.help.lead)}</p><div class="hero-actions">${link(path('welcome'), c.nav[3], 'btn-primary')}${link('mailto:hello@meerkatta.com', c.common.support, 'btn-secondary')}</div>${faq(c.help.faq)}</section>`;
}

export function renderPage(code, page) {
  const c = catalogs[code];
  if (page === '') return renderHomepage(code, c);
  if (page === 'about') return renderAbout(code, c);
  if (page === 'pricing') return renderPricing(code, c);
  if (page === 'help') return renderHelp(code, c);
  if (page === 'welcome') return renderWelcome(code, c);
  if (page === 'use-cases') return renderUseCasesHub(code, c);
  if (page === 'use-cases/ai-dictation-for-mac') return renderMacDictation(code, c);
  if (page === 'use-cases/voice-typing-iphone-ipad') return renderIosVoiceTyping(code, c);
  if (page === 'use-cases/voice-notes-apple-watch') return renderWatchGuide(code, c);
  if (page === 'use-cases/thought-capture') return renderThoughtCapture(code, c);
  if (page === 'use-cases/custom-vocabulary') return renderCustomVocabulary(code, c);
  if (page === 'use-cases/ai-workflows') return renderAiWorkflows(code, c);
  if (page === 'journal/dictation-with-your-own-api-key') return renderByokGuide(code, c);
  if (page === 'journal/dictation-cleanup-with-claude-code-and-codex-cli') return renderCliCleanupGuide(code, c);
  const data = c[page === '' ? 'home' : page === 'use-cases' ? 'useCases' : page];
  const url = origin + pagePath(code, page);
  const title = `${data.title} | MeerKatta`;
  const schema = {'@context':'https://schema.org', '@type':'WebPage', '@id':url+'#webpage', url, name:title, description:data.lead, inLanguage:code, isPartOf:{'@id':origin+'/#website'}, primaryImageOfPage:{'@type':'ImageObject', url:origin+'/assets/meerkatta-curious-search.jpg', contentUrl:origin+'/assets/meerkatta-curious-search.jpg', width:1200, height:1200}};
  return `<!doctype html><html lang="${code}" data-localized><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(data.lead)}"><meta name="robots" content="max-image-preview:large"><link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(data.lead)}"><meta property="og:type" content="website"><meta property="og:site_name" content="MeerKatta"><meta property="og:locale" content="${openGraphLocales[code]}"><meta property="og:image" content="${origin}/assets/meerkatta-curious-search.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="1200"><meta property="og:image:alt" content="MeerKatta"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(data.lead)}"><meta name="twitter:image" content="${origin}/assets/meerkatta-curious-search.jpg"><link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" href="/favicon-48x48.png" sizes="48x48"><link rel="icon" type="image/png" href="/favicon-32x32.png" sizes="32x32"><link rel="icon" type="image/png" href="/favicon-lbg.png" media="(prefers-color-scheme: light)"><link rel="icon" type="image/png" href="/favicon-dbg.png" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head><body class="localized-page">${navigation(code,c)}<main>${content(code,page,c)}</main>${footer(code,c)}<script type="module" src="/main.js"></script></body></html>`;
}

// These files are derived artifacts. Catalogs and this template are the editable source.
export function generateLocalizedPages() {
  const inputs = {};
  for (const {code} of languages.filter(language => language.code !== 'en')) {
    for (const page of pages) {
      const destination = resolve(root, '.' + pagePath(code, page), 'index.html');
      mkdirSync(resolve(destination, '..'), {recursive:true});
      writeFileSync(destination, renderPage(code, page));
      inputs[`locale-${code}-${page || 'home'}`] = destination;
    }
  }
  return inputs;
}

export function localizationPlugin() {
  let outDir;
  return {
    name:'meerkatta-localization',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    transformIndexHtml: {
      order:'pre',
      handler(html, context) {
        const segments = context.path.replace(/index\.html$/, '').split('/').filter(Boolean);
        const code = languages.find(language => language.code === segments[0])?.code || 'en';
        const page = segments.slice(code === 'en' ? 0 : 1).join('/');
        if (page === '') return renderHomepage(code, catalogs[code]);
        if (page === 'about') html = renderAbout(code, catalogs[code]);
        if (page === 'pricing') html = renderPricing(code, catalogs[code]);
        if (page === 'help') html = renderHelp(code, catalogs[code]);
        if (page === 'welcome') html = renderWelcome(code, catalogs[code]);
        if (page === 'use-cases') html = renderUseCasesHub(code, catalogs[code]);
        if (page === 'use-cases/ai-dictation-for-mac') html = renderMacDictation(code, catalogs[code]);
        if (page === 'use-cases/voice-typing-iphone-ipad') html = renderIosVoiceTyping(code, catalogs[code]);
        if (page === 'use-cases/voice-notes-apple-watch') html = renderWatchGuide(code, catalogs[code]);
        if (page === 'use-cases/thought-capture') html = renderThoughtCapture(code, catalogs[code]);
        if (page === 'use-cases/custom-vocabulary') html = renderCustomVocabulary(code, catalogs[code]);
        if (page === 'use-cases/ai-workflows') html = renderAiWorkflows(code, catalogs[code]);
        if (page === 'journal/dictation-with-your-own-api-key') html = renderByokGuide(code, catalogs[code]);
        if (page === 'journal/dictation-cleanup-with-claude-code-and-codex-cli') html = renderCliCleanupGuide(code, catalogs[code]);
        if (!html.includes('class="nav-inner"')) return html;
        const translated = pages.includes(page);
        const c = catalogs[code];
        html = html.replace(/<main(?=[\s>])/, '<main id="main-content" tabindex="-1"');
        html = html.replace(/(<body\b[^>]*>)/, `$1<a class="skip-link" href="#main-content">${e(c.skipToContent)}</a>`);
        html = html.replace('<details class="mobile-menu">', `${languagePicker(code, translated ? page : '', c.language)}<details class="mobile-menu">`);
        const fallbackLinks = languages.map(language => link(pagePath(language.code, translated ? page : ''), language.name)).join(' · ');
        html = html.replace('</body>', `<noscript><nav class="locale-noscript" aria-label="${e(c.language)}">${fallbackLinks}</nav></noscript><script type="module" src="/i18n/client.js"></script></body>`);
        return {html, tags:translated ? alternates(page) : []};
      },
    },
    closeBundle() {
      const sitemapPath = resolve(outDir, 'sitemap.xml');
      const sitemap = readFileSync(resolve(root, 'public/sitemap.xml'), 'utf8');
      const extra = languages.filter(language => language.code !== 'en').flatMap(({code}) => pages.map(page => `  <url><loc>${origin + pagePath(code,page)}</loc></url>`));
      writeFileSync(sitemapPath, sitemap.replace('</urlset>', extra.join('\n') + '\n</urlset>'));
    },
  };
}

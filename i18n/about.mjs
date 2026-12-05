import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from './config.mjs';

const pageSlug = 'about';
const catalogPath = code => new URL(`./about/${code}.json`, import.meta.url);

export function hasAboutLocale(code) {
  return existsSync(catalogPath(code));
}

export function aboutCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false};
  if (rawHref === 'use-cases') return {href: pagePath(code, 'use-cases'), englishOnly: false};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false};
  if (/^(https?:\/\/|mailto:)/.test(rawHref)) return {href: rawHref, englishOnly: false};

  const suffixIndex = rawHref.search(/[?#]/);
  const pathPart = suffixIndex >= 0 ? rawHref.slice(0, suffixIndex) : rawHref;
  const suffixPart = suffixIndex >= 0 ? rawHref.slice(suffixIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c)};
}

function rich(text, code, c) {
  return e(String(text))
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
      const {href, englishOnly} = resolveInternalHref(target, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a class="ab-text-link" href="${e(href)}"${langAttr}>${label}${suffix}</a>`;
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function navigation(code, c) {
  const link = (href, text, cls = '') => `<a href="${e(href)}"${cls ? ` class="${cls}"` : ''}>${e(text)}</a>`;
  const items = ['use-cases', 'about', 'pricing', 'welcome', 'help']
    .map((page, i) => link(pagePath(code, page), c.nav[i]))
    .join('') + link(pagePath(code) + '#downloads', c.nav[5], 'nav-cta');
  return `<nav class="site-nav" aria-label="MeerKatta"><div class="nav-inner"><a class="logo-link" href="${pagePath(code)}" aria-label="MeerKatta"><img class="app-logo" src="/app-icon.png" width="44" height="44" alt=""><img class="type-logo" src="/assets/MeerKatta-typelogo-dark.svg" width="150" height="30" alt="MeerKatta"></a><div class="nav-links">${items}</div><details class="mobile-menu"><summary aria-label="${e(c.menu)}"><span></span><span></span><span></span></summary><div class="mobile-menu-panel">${items}</div></details></div></nav>`;
}

function footer(code, c) {
  const link = (href, text, cls = '') => `<a href="${e(href)}"${cls ? ` class="${cls}"` : ''}>${e(text)}</a>`;
  const english = text => (code === 'en' ? text : `${text} (${c.common.english})`);
  return `<footer class="site-footer"><div class="footer-inner"><div><a class="footer-logo" href="${pagePath(code)}"><img class="footer-type-logo" src="/assets/MeerKatta-typelogo-dark.svg" width="140" height="28" alt="MeerKatta"></a><p>${e(c.common.tagline)}</p>${link(pagePath(code, 'welcome'), c.nav[3], 'footer-primary-link')}${link(appStore, c.common.ios, 'footer-primary-link')}</div><div class="footer-links">${link(pagePath(code, 'about'), c.nav[1])}${link(pagePath(code, 'pricing'), c.nav[2])}${link(pagePath(code, 'help'), c.nav[4])}${link('/journal/', english(c.common.journal))}${link('/privacy/', english(c.common.privacy))}${link('/terms/', english(c.common.terms))}${link('/refund/', english(c.common.refund))}${link('mailto:hello@meerkatta.com', c.common.support)}</div></div></footer>`;
}

const crossDeviceIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"></path><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><path d="M7 22l-4-4 4-4"></path><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`;

export function renderAbout(code, c) {
  const m = aboutCopy(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const localizedAttr = code === 'en' ? '' : ' data-localized';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${url}#webpage`,
        name: m.meta.title,
        url,
        description: m.meta.description,
        inLanguage: code,
        isPartOf: {
          '@id': `${origin}/#website`,
          '@type': 'WebSite',
          name: 'MeerKatta',
          url: `${origin}/`,
        },
        about: {
          '@type': 'Organization',
          name: 'Lugugul Design',
          url: 'https://lugugul.com/',
        },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: `${origin}/social-card.png`,
          contentUrl: `${origin}/social-card.png`,
          width: 1200,
          height: 630,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: m.meta.breadcrumbHome, item: homeUrl},
          {'@type': 'ListItem', position: 2, name: m.meta.breadcrumbCurrent, item: url},
        ],
      },
    ],
  };

  const proseHtml = m.hero.paragraphs
    .map(p => `<p>${rich(p, code, c)}</p>`)
    .join('');

  const beatsHtml = m.hero.beats.items
    .map(item => `<li><span class="ab-beat-num">${e(item.num)}</span><div class="ab-beat-copy"><strong>${e(item.title)}</strong><span>${e(item.detail)}</span></div></li>`)
    .join('');

  const visionCardsHtml = m.vision.cards
    .map((card, i) => `<article class="ab-card${i === 1 || i === 2 ? ' ab-card-warm' : ''}"><span class="ab-badge">${e(card.label)}</span><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p></article>`)
    .join('');

  const stanceCardsHtml = m.stance.cards
    .map(card => `<article class="ab-stance-card"><span class="ab-stance-num">${e(card.num)}</span><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p></article>`)
    .join('');

  const founderParasHtml = m.founder.paragraphs
    .map(p => `<p>${rich(p, code, c)}</p>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${code}"${localizedAttr}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${e(m.meta.title)}</title>
  <meta name="description" content="${e(m.meta.description)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${e(m.meta.title)}">
  <meta property="og:description" content="${e(m.meta.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="MeerKatta">
  <meta property="og:locale" content="${openGraphLocales[code]}">
  <meta property="og:image" content="${origin}/social-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${e(m.meta.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@qianhuang">
  <meta name="twitter:title" content="${e(m.meta.title)}">
  <meta name="twitter:description" content="${e(m.meta.description)}">
  <meta name="twitter:image" content="${origin}/social-card.png">
  <link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" type="image/png" href="/favicon-48x48.png" sizes="48x48">
  <link rel="icon" type="image/png" href="/favicon-32x32.png" sizes="32x32">
  <link rel="icon" type="image/png" href="/favicon-lbg.png" media="(prefers-color-scheme: light)">
  <link rel="icon" type="image/png" href="/favicon-dbg.png" media="(prefers-color-scheme: dark)">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/assets/about.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="ab-page">
  ${navigation(code, c)}

  <main>
    <section class="ab-hero">
      <div class="ab-inner">
        <div class="ab-hero-head">
          <p class="eyebrow">${e(m.hero.eyebrow)}</p>
          <h1>${e(m.hero.title)}</h1>
          <p class="ab-lede">${e(m.hero.lede)}</p>
        </div>
        <div class="ab-hero-body">
          <div class="ab-prose">${proseHtml}</div>
          <aside class="ab-beats" aria-label="${e(m.hero.beats.label)}">
            <p class="ab-beats-title">${e(m.hero.beats.label)}</p>
            <ol class="ab-beat-list">${beatsHtml}</ol>
            <p class="ab-beats-foot">${rich(m.hero.beats.foot, code, c)}</p>
          </aside>
        </div>
      </div>
    </section>

    <section class="ab-section" id="vision">
      <div class="ab-inner">
        <div class="ab-heading">
          <p class="eyebrow">${e(m.vision.eyebrow)}</p>
          <h2>${e(m.vision.title)}</h2>
          <p>${e(m.vision.lead)}</p>
        </div>
        <div class="ab-grid-2">${visionCardsHtml}</div>
      </div>
    </section>

    <section class="ab-section ab-section-surface" id="stance">
      <div class="ab-inner">
        <div class="ab-heading">
          <p class="eyebrow">${e(m.stance.eyebrow)}</p>
          <h2>${e(m.stance.title)}</h2>
        </div>
        <div class="ab-grid-3">${stanceCardsHtml}</div>
      </div>
    </section>

    <section class="ab-section" id="founder">
      <div class="ab-inner">
        <div class="ab-founder-grid">
          <div class="ab-founder-copy">
            <p class="eyebrow">${e(m.founder.eyebrow)}</p>
            <h2>${e(m.founder.title)}</h2>
            ${founderParasHtml}
          </div>
          <blockquote class="ab-quote">
            <p>${e(m.founder.quote)}</p>
            <cite>${e(m.founder.quoteCredit)}</cite>
          </blockquote>
        </div>
      </div>
    </section>

    <section class="ab-section ab-section-surface" id="start">
      <div class="ab-inner">
        <div class="ab-cta-box">
          <div class="ab-cta-head">
            <p class="eyebrow">${e(m.cta.eyebrow)}</p>
            <h2>${e(m.cta.title)}</h2>
            <p>${e(m.cta.lead)}</p>
          </div>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.cta.macBtn)}</a>
            <a class="btn-secondary" href="${appStore}">${e(m.cta.iosBtn)}</a>
            <a class="btn-secondary" href="${pagePath(code, 'pricing')}">${e(m.cta.pricingBtn)}</a>
          </div>
          <div class="ab-channels" role="region" aria-label="${e(m.cta.channelsAria)}">
            <div class="ab-channel-grid">
              <p class="ab-channel-card">${rich(m.cta.macBanner, code, c)}</p>
              <p class="ab-channel-card">${rich(m.cta.appleBanner, code, c)}</p>
            </div>
            <div class="ab-cross-device">
              ${crossDeviceIcon}
              <p>${rich(m.cta.crossDeviceNote, code, c)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

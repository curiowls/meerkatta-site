import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from './config.mjs';

const pageSlug = 'help';
const catalogPath = code => new URL(`./help/${code}.json`, import.meta.url);

export function hasHelpLocale(code) {
  return existsSync(catalogPath(code));
}

export function helpCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false};
  if (rawHref === 'use-cases') return {href: pagePath(code, 'use-cases'), englishOnly: false};
  if (rawHref === 'about') return {href: pagePath(code, 'about'), englishOnly: false};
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
      return `<a class="hl-text-link" href="${e(href)}"${langAttr}>${label}${suffix}</a>`;
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function plain(text) {
  return String(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');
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

function renderFaqList(items, code, c, openFirst = false) {
  return `<div class="hl-faq-list">${items.map((item, idx) => {
    const openAttr = openFirst && idx === 0 ? ' open' : '';
    const paragraphs = item.paragraphs.map(p => `<p>${rich(p, code, c)}</p>`).join('');
    return `<details class="hl-faq-item"${openAttr}><summary>${e(item.question)}</summary><div class="hl-faq-body">${paragraphs}</div></details>`;
  }).join('')}</div>`;
}

export function renderHelp(code, c) {
  const m = helpCopy(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const localizedAttr = code === 'en' ? '' : ' data-localized';
  const englishLabel = text => (code === 'en' ? text : `${text} (${c.common.english})`);

  const allFaqItems = [
    ...m.purchases.items,
    ...m.devices.items,
    ...m.audioAi.items,
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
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
      {
        '@type': 'FAQPage',
        mainEntity: allFaqItems.map(item => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.paragraphs.map(plain).join(' '),
          },
        })),
      },
    ],
  };

  const quickCardsHtml = m.hero.quickLinks
    .map(card => `<a class="hl-quick-card" href="${e(card.href)}"><span class="hl-quick-num">${e(card.num)}</span><h2>${e(card.title)}</h2><p>${e(card.summary)}</p></a>`)
    .join('');

  const guideChipsHtml = m.devices.guides.items
    .map(item => {
      const {href} = resolveInternalHref(item.href, code, c);
      return `<a class="hl-guide-chip" href="${e(href)}">${e(item.label)}</a>`;
    })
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
  <link rel="stylesheet" href="/assets/help.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="hl-page">
  ${navigation(code, c)}

  <main>
    <section class="hl-hero">
      <div class="hl-inner">
        <div class="hl-hero-copy">
          <p class="eyebrow">${e(m.hero.eyebrow)}</p>
          <h1>${e(m.hero.title)}</h1>
          <p class="hl-hero-lead">${rich(m.hero.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${pagePath(code, 'welcome')}">${e(m.hero.primaryCta)}</a>
            <a class="btn-secondary" href="mailto:hello@meerkatta.com">${e(m.hero.secondaryCta)}</a>
          </div>
        </div>
        <div class="hl-quick-grid" role="navigation" aria-label="${e(m.hero.quickNavAria)}">${quickCardsHtml}</div>
      </div>
    </section>

    <section class="hl-section" id="purchases">
      <div class="hl-inner">
        <div class="hl-heading">
          <p class="eyebrow">${e(m.purchases.eyebrow)}</p>
          <h2>${e(m.purchases.title)}</h2>
          <p>${rich(m.purchases.lead, code, c)}</p>
        </div>

        <div class="hl-channels" role="region" aria-label="${e(m.purchases.channelsAria)}">
          <div class="hl-channel-grid">
            <p class="hl-channel-card">${rich(m.purchases.macBanner, code, c)}</p>
            <p class="hl-channel-card">${rich(m.purchases.appleBanner, code, c)}</p>
          </div>
          <div class="hl-cross-device">
            ${crossDeviceIcon}
            <p>${rich(m.purchases.crossDeviceNote, code, c)}</p>
          </div>
        </div>

        ${renderFaqList(m.purchases.items, code, c, true)}
      </div>
    </section>

    <section class="hl-section hl-section-surface" id="devices">
      <div class="hl-inner">
        <div class="hl-heading">
          <p class="eyebrow">${e(m.devices.eyebrow)}</p>
          <h2>${e(m.devices.title)}</h2>
          <p>${rich(m.devices.lead, code, c)}</p>
        </div>

        ${renderFaqList(m.devices.items, code, c)}

        <div class="hl-guide-strip">
          <p class="hl-guide-label">${e(m.devices.guides.label)}</p>
          <div class="hl-guide-links">${guideChipsHtml}</div>
        </div>
      </div>
    </section>

    <section class="hl-section" id="audio-ai">
      <div class="hl-inner">
        <div class="hl-heading">
          <p class="eyebrow">${e(m.audioAi.eyebrow)}</p>
          <h2>${e(m.audioAi.title)}</h2>
          <p>${rich(m.audioAi.lead, code, c)}</p>
        </div>

        ${renderFaqList(m.audioAi.items, code, c)}
      </div>
    </section>

    <section class="hl-section hl-section-surface" id="support">
      <div class="hl-inner">
        <div class="hl-heading">
          <p class="eyebrow">${e(m.support.eyebrow)}</p>
          <h2>${e(m.support.title)}</h2>
          <p>${rich(m.support.lead, code, c)}</p>
        </div>

        <div class="hl-support-grid">
          <article class="hl-support-card">
            <span class="hl-badge">${e(m.support.inApp.badge)}</span>
            <h3>${e(m.support.inApp.title)}</h3>
            <p>${rich(m.support.inApp.body, code, c)}</p>
            <p>${rich(m.support.inApp.replies, code, c)}</p>
          </article>
          <article class="hl-support-card">
            <span class="hl-badge">${e(m.support.email.badge)}</span>
            <h3>${e(m.support.email.title)}</h3>
            <p>${rich(m.support.email.body, code, c)}</p>
            <p>${rich(m.support.email.privacyNote, code, c)}</p>
            <a class="btn-secondary" href="mailto:hello@meerkatta.com">${e(m.support.email.cta)}</a>
          </article>
        </div>

        <div class="hl-policy-strip">
          <p>${e(m.support.policies.note)}</p>
          <div class="hl-policy-links">
            <a class="hl-policy-link" href="/privacy/"${code !== 'en' ? ' hreflang="en"' : ''}>${e(englishLabel(c.common.privacy))}</a>
            <a class="hl-policy-link" href="/terms/"${code !== 'en' ? ' hreflang="en"' : ''}>${e(englishLabel(c.common.terms))}</a>
            <a class="hl-policy-link" href="/refund/"${code !== 'en' ? ' hreflang="en"' : ''}>${e(englishLabel(c.common.refund))}</a>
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

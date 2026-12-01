import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/voice-notes-apple-watch';
const catalogPath = code => new URL(`./voice-notes-apple-watch/${code}.json`, import.meta.url);

export function hasWatchGuideLocale(code) {
  return existsSync(catalogPath(code));
}

export function watchGuideCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false};
  if (rawHref === 'useCases') return {href: pagePath(code, 'use-cases'), englishOnly: false};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false};
  if (/^https?:\/\//.test(rawHref)) return {href: rawHref, englishOnly: false};

  const suffixIndex = rawHref.search(/[?#]/);
  const pathPart = suffixIndex >= 0 ? rawHref.slice(0, suffixIndex) : rawHref;
  const suffixPart = suffixIndex >= 0 ? rawHref.slice(suffixIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    if (normalized === 'use-cases' && suffixPart.includes('#finder-title') && code !== 'en') {
      return {href: pagePath(code, 'use-cases'), englishOnly: false};
    }
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c)};
}

function rich(text, code, c) {
  return e(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
      const {href, englishOnly} = resolveInternalHref(target, code, c);
      const attrs = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a href="${e(href)}"${attrs}>${label}${suffix}</a>`;
    })
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function plain(text) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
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

export function renderWatchGuide(code, c) {
  const m = watchGuideCopy(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const useCasesUrl = origin + pagePath(code, 'use-cases');
  const localizedAttr = code === 'en' ? '' : ' data-localized';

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
          url: `${origin}/assets/use-cases/watch-complication.webp`,
          contentUrl: `${origin}/assets/use-cases/watch-complication.webp`,
          width: 374,
          height: 446,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#app`,
        name: 'MeerKatta: Voice & Thoughts',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'watchOS 10.0 or later, iOS 17.0 or later',
        url,
        installUrl: appStore,
        downloadUrl: appStore,
        featureList: m.schema.featureList,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: m.schema.offerDescription,
        },
        publisher: {
          '@id': `${origin}/#organization`,
          '@type': 'Organization',
          name: 'MeerKatta',
          url: `${origin}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: m.meta.breadcrumbHome, item: homeUrl},
          {'@type': 'ListItem', position: 2, name: m.meta.breadcrumbUseCases, item: useCasesUrl},
          {'@type': 'ListItem', position: 3, name: m.meta.breadcrumbCurrent, item: url},
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: m.faq.items.map(item => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: plain(item.answer),
          },
        })),
      },
    ],
  };

  const summaryItems = m.hero.summaryItems
    .map(item => `<li>${rich(item, code, c)}</li>`)
    .join('');

  const pageNavItems = m.pageNav.items
    .map(item => `<li><a href="#${e(item.id)}">${e(item.label)}</a></li>`)
    .join('');

  const momentCards = m.moments.cards
    .map(card => `<article class="watch-moment-card"><p class="watch-moment-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p></article>`)
    .join('');

  const screenImages = [
    '/assets/use-cases/watch-recording.webp',
    '/assets/use-cases/watch-saved.webp',
    '/assets/use-cases/watch-recent.webp',
    '/assets/use-cases/watch-playback.webp',
  ];

  const screenCards = m.screens.cards
    .map((card, i) => `<figure class="watch-step-card"><p class="step-badge">${e(card.badge)}</p><div class="watch-frame"><a href="${screenImages[i]}" aria-label="${e(card.imageAria)}"><img src="${screenImages[i]}" width="416" height="496" alt="${e(card.imageAlt)}" loading="lazy" decoding="async"></a></div><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p></figure>`)
    .join('');

  const handoffParagraphs = m.handoff.paragraphs
    .map(text => `<p>${rich(text, code, c)}</p>`)
    .join('');

  const setupSteps = m.setup.steps
    .map(step => `<article><span class="step-index">${e(step.index)}</span><h3>${e(step.title)}</h3><p>${rich(step.body, code, c)}</p></article>`)
    .join('');

  const tableRows = m.comparison.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.dictation, code, c)}</td><td>${rich(row.voiceMemos, code, c)}</td><td>${rich(row.meerkatta, code, c)}</td></tr>`)
    .join('');

  const faqItems = m.faq.items
    .map(item => `<details><summary>${e(item.question)}</summary><p>${rich(item.answer, code, c)}</p></details>`)
    .join('');

  const relatedLinks = m.cta.relatedLinks
    .map(item => {
      const {href, englishOnly} = resolveInternalHref(item.href, code, c);
      const attrs = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a href="${e(href)}"${attrs}>${e(item.label)}${suffix}</a>`;
    })
    .join(' · ');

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
  <meta property="og:type" content="article">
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
  <link rel="stylesheet" href="/assets/use-cases/voice-notes-apple-watch.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="watch-page">
  ${navigation(code, c)}

  <main>
    <section class="use-case-hero section-panel">
      <div class="use-case-hero-inner">
        <div class="watch-hero-grid">
          <div class="watch-hero-copy">
            <p class="eyebrow">${e(m.hero.eyebrow)}</p>
            <h1>${e(m.hero.title)}</h1>
            <p>${rich(m.hero.lead, code, c)}</p>
            <div class="hero-actions">
              <a class="btn-primary" href="${appStore}">${e(m.hero.primaryCta)}</a>
              <a class="btn-secondary" href="#moments">${e(m.hero.secondaryCta)}</a>
            </div>
          </div>

          <figure class="watch-hero-visual">
            <div class="watch-hero-frame">
              <a class="watch-hero-screen" href="/assets/use-cases/watch-complication.webp" aria-label="${e(m.hero.visualAria)}">
                <img src="/assets/use-cases/watch-complication.webp" width="374" height="446" alt="${e(m.hero.visualAlt)}" fetchpriority="high" decoding="async">
                <span class="watch-tap-ring" aria-hidden="true"></span>
              </a>
              <svg class="watch-tap-finger" viewBox="0 0 110 110" fill="none" aria-hidden="true">
                <g transform="translate(22 20) rotate(-36)">
                  <path d="M 0 0 C -5.2 0 -9.0 4.0 -9.0 9.8 L -9.0 42.0 L -13.0 38.6 C -17.2 35.0 -23.2 35.8 -26.2 40.0 C -29.0 43.8 -28.0 49.2 -24.2 52.6 L -7.4 68.4 C -1.4 74.0 6.8 77.0 15.8 77.0 L 22.8 77.0 C 35.0 77.0 44.0 67.6 44.0 55.0 L 44.0 36.2 C 44.0 31.2 40.2 27.4 35.4 27.4 C 33.4 27.4 31.6 28.1 30.1 29.2 C 29.4 24.8 25.7 21.6 21.1 21.6 C 18.9 21.6 17.0 22.4 15.5 23.7 C 14.8 19.6 12.2 16.8 9.0 16.2 L 9.0 9.8 C 9.0 4.0 5.2 0 0 0 Z" fill="#2c231c" fill-opacity="0.92" stroke="#fbf7f2" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>
                  <path d="M -3.8 11.2 C -3.8 8.0 -2.1 6.0 0 6.0 C 2.1 6.0 3.8 8.0 3.8 11.2 C 3.8 13.0 2.1 14.2 0 14.2 C -2.1 14.2 -3.8 13.0 -3.8 11.2 Z" fill="#fbf7f2" fill-opacity="0.22"/>
                </g>
              </svg>
            </div>
            <figcaption class="watch-hero-caption">${rich(m.hero.visualCaption, code, c)}</figcaption>
          </figure>
        </div>

        <div class="watch-summary" aria-label="${e(m.hero.summaryAria)}">
          <p class="summary-label">${e(m.hero.summaryLabel)}</p>
          <ul>${summaryItems}</ul>
        </div>
      </div>
    </section>

    <nav class="page-nav" data-page-nav aria-label="${e(m.pageNav.ariaLabel)}">
      <div class="page-nav-inner">
        <span class="page-nav-label" aria-hidden="true">${e(m.pageNav.label)}</span>
        <ol class="page-nav-list">${pageNavItems}</ol>
      </div>
    </nav>

    <section class="use-case-section" id="moments">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.moments.eyebrow)}</p>
        <h2>${e(m.moments.title)}</h2>
        <p>${rich(m.moments.lead, code, c)}</p>
      </div>
      <div class="watch-moments-grid">${momentCards}</div>
    </section>

    <section class="use-case-section section-panel" id="screens">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.screens.eyebrow)}</p>
        <h2>${e(m.screens.title)}</h2>
        <p>${rich(m.screens.lead, code, c)}</p>
      </div>
      <div class="watch-journey-grid">${screenCards}</div>
    </section>

    <section class="use-case-section" id="handoff">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.handoff.eyebrow)}</p>
        <h2>${e(m.handoff.title)}</h2>
        <p>${rich(m.handoff.lead, code, c)}</p>
      </div>
      <div class="watch-handoff">
        <div class="watch-handoff-visual" aria-label="${e(m.handoff.visualAria)}">
          <figure class="handoff-stage">
            <div class="watch-frame">
              <a href="/assets/use-cases/watch-recent.webp" aria-label="${e(m.handoff.leftImageAria)}">
                <img src="/assets/use-cases/watch-recent.webp" width="416" height="496" alt="${e(m.handoff.leftImageAlt)}" loading="lazy" decoding="async">
              </a>
            </div>
            <figcaption>${rich(m.handoff.leftCaption, code, c)}</figcaption>
          </figure>
          <span class="handoff-arrow" aria-hidden="true">→</span>
          <figure class="handoff-stage">
            <div class="handoff-phone-frame">
              <a href="/assets/use-cases/iphone-library-watch.webp" aria-label="${e(m.handoff.rightImageAria)}">
                <img src="/assets/use-cases/iphone-library-watch.webp" width="600" height="1305" alt="${e(m.handoff.rightImageAlt)}" loading="lazy" decoding="async">
              </a>
            </div>
            <figcaption>${rich(m.handoff.rightCaption, code, c)}</figcaption>
          </figure>
        </div>

        <div class="watch-handoff-copy">
          <h3>${e(m.handoff.copyTitle)}</h3>
          ${handoffParagraphs}
          <div class="watch-callout">
            <p>${rich(m.handoff.callout, code, c)}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="use-case-section section-panel" id="setup">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.setup.eyebrow)}</p>
        <h2>${e(m.setup.title)}</h2>
        <p>${rich(m.setup.lead, code, c)}</p>
      </div>
      <div class="watch-setup-layout">
        <figure class="watch-complication-card">
          <p class="step-badge">${e(m.setup.cardBadge)}</p>
          <div class="watch-frame">
            <a href="/assets/use-cases/watch-complication.webp" aria-label="${e(m.setup.imageAria)}">
              <img src="/assets/use-cases/watch-complication.webp" width="374" height="446" alt="${e(m.setup.imageAlt)}" loading="lazy" decoding="async">
            </a>
          </div>
          <figcaption>${rich(m.setup.imageCaption, code, c)}</figcaption>
        </figure>
        <div class="watch-setup-steps">${setupSteps}</div>
      </div>
    </section>

    <section class="use-case-section" id="comparison">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.comparison.eyebrow)}</p>
        <h2>${e(m.comparison.title)}</h2>
        <p>${rich(m.comparison.lead, code, c)}</p>
      </div>
      <div class="watch-table-wrap">
        <table class="watch-table">
          <thead>
            <tr>
              <th scope="col">${e(m.comparison.colWorkflow)}</th>
              <th scope="col">${e(m.comparison.colDictation)}</th>
              <th scope="col">${e(m.comparison.colVoiceMemos)}</th>
              <th scope="col">${e(m.comparison.colMeerkatta)}</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      <p class="watch-table-note">${rich(m.comparison.note, code, c)}</p>
    </section>

    <section class="use-case-faq faq-section section-panel" id="faq">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.faq.eyebrow)}</p>
        <h2>${e(m.faq.title)}</h2>
      </div>
      <div class="watch-faq-list">${faqItems}</div>
    </section>

    <section class="use-case-cta">
      <p class="eyebrow">${e(m.cta.eyebrow)}</p>
      <h2>${e(m.cta.title)}</h2>
      <p>${rich(m.cta.lead, code, c)}</p>
      <p>${e(m.cta.relatedLabel)} ${relatedLinks}</p>
      <div class="hero-actions">
        <a class="btn-primary" href="${appStore}">${e(m.cta.primaryCta)}</a>
        <a class="btn-secondary" href="${macDownload}">${e(m.cta.secondaryCta)}</a>
        <a class="btn-secondary" href="${pagePath(code, 'use-cases')}">${e(m.cta.tertiaryCta)}</a>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/voice-typing-iphone-ipad';
const catalogPath = code => new URL(`./voice-typing-iphone-ipad/${code}.json`, import.meta.url);

export function hasIosVoiceTypingLocale(code) {
  return existsSync(catalogPath(code));
}

export function iosVoiceTypingCopy(code) {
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
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function plain(text) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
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

export function renderIosVoiceTyping(code, c) {
  const m = iosVoiceTypingCopy(code);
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
          url: `${origin}/assets/use-cases/ipad-keyboard.webp`,
          contentUrl: `${origin}/assets/use-cases/ipad-keyboard.webp`,
          width: 900,
          height: 1200,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#app`,
        name: 'MeerKatta',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'iOS, iPadOS',
        url,
        installUrl: appStore,
        downloadUrl: appStore,
        featureList: m.schema.featureList,
        offers: {
          '@type': 'Offer',
          price: '33',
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

  const modeCards = m.modes.cards
    .map(card => `<article class="ios-mode-card"><p class="mode-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p><a class="mode-jump" href="#${e(card.targetId)}">${e(card.jumpText)}</a></article>`)
    .join('');

  const keyboardBullets = m.keyboard.bullets
    .map(item => `<li>${rich(item, code, c)}</li>`)
    .join('');

  const keyboardSteps = m.keyboard.steps
    .map(step => `<article><span class="step-index">${e(step.index)}</span><h3>${e(step.title)}</h3><p>${rich(step.body, code, c)}</p></article>`)
    .join('');

  const lockSteps = m.lockScreen.steps
    .map(step => `<article><span class="step-index">${e(step.index)}</span><h3>${e(step.title)}</h3><p>${rich(step.body, code, c)}</p></article>`)
    .join('');

  const ipadBullets = m.ipad.bullets
    .map(item => `<li>${rich(item, code, c)}</li>`)
    .join('');

  const tableRows = m.comparison.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.builtin, code, c)}</td><td>${rich(row.meerkatta, code, c)}</td></tr>`)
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
  <link rel="stylesheet" href="/assets/use-cases/voice-typing-iphone-ipad.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="ios-guide-page">
  ${navigation(code, c)}

  <main>
    <section class="use-case-hero section-panel">
      <div class="use-case-hero-inner">
        <p class="eyebrow">${e(m.hero.eyebrow)}</p>
        <h1>${e(m.hero.title)}</h1>
        <p>${rich(m.hero.lead, code, c)}</p>
        <div class="hero-actions">
          <a class="btn-primary" href="${appStore}">${e(m.hero.primaryCta)}</a>
          <a class="btn-secondary" href="${pagePath(code, 'pricing')}">${e(m.hero.secondaryCta)}</a>
        </div>
        <div class="ios-summary" aria-label="${e(m.hero.summaryAria)}">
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

    <section class="use-case-section" id="modes">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.modes.eyebrow)}</p>
        <h2>${e(m.modes.title)}</h2>
        <p>${rich(m.modes.lead, code, c)}</p>
      </div>
      <div class="ios-mode-grid">${modeCards}</div>
    </section>

    <section class="use-case-section section-panel" id="keyboard">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.keyboard.eyebrow)}</p>
        <h2>${e(m.keyboard.title)}</h2>
        <p>${rich(m.keyboard.lead, code, c)}</p>
      </div>

      <div class="ios-feature-split">
        <figure class="ios-device-showcase">
          <div class="ipad-frame">
            <a href="/assets/use-cases/ipad-keyboard.webp" aria-label="${e(m.keyboard.imageAria)}">
              <img src="/assets/use-cases/ipad-keyboard.webp" width="900" height="1200" alt="${e(m.keyboard.imageAlt)}" loading="lazy" decoding="async">
            </a>
          </div>
          <figcaption>${rich(m.keyboard.imageCaption, code, c)}</figcaption>
        </figure>

        <div class="ios-copy-stack">
          <h3>${e(m.keyboard.stackTitle)}</h3>
          <p>${rich(m.keyboard.stackLead, code, c)}</p>
          <ul>${keyboardBullets}</ul>
          <div class="ios-callout">
            <p>${rich(m.keyboard.callout, code, c)}</p>
          </div>
        </div>
      </div>

      <div class="ios-steps-grid" aria-label="${e(m.keyboard.stepsAria)}">${keyboardSteps}</div>
    </section>

    <section class="use-case-section" id="lock-screen">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.lockScreen.eyebrow)}</p>
        <h2>${e(m.lockScreen.title)}</h2>
        <p>${rich(m.lockScreen.lead, code, c)}</p>
      </div>

      <div class="ios-feature-split">
        <div class="iphone-pair" aria-label="${e(m.lockScreen.pairAria)}">
          <figure class="iphone-stage">
            <div class="iphone-frame">
              <a href="/assets/use-cases/iphone-lockscreen-activity.webp" aria-label="${e(m.lockScreen.leftImageAria)}">
                <img src="/assets/use-cases/iphone-lockscreen-activity.webp" width="600" height="1304" alt="${e(m.lockScreen.leftImageAlt)}" loading="lazy" decoding="async">
              </a>
            </div>
            <figcaption>${rich(m.lockScreen.leftCaption, code, c)}</figcaption>
          </figure>
          <span class="flow-arrow" aria-hidden="true">→</span>
          <figure class="iphone-stage">
            <div class="iphone-frame">
              <a href="/assets/use-cases/iphone-capture.webp" aria-label="${e(m.lockScreen.rightImageAria)}">
                <img src="/assets/use-cases/iphone-capture.webp" width="600" height="1304" alt="${e(m.lockScreen.rightImageAlt)}" loading="lazy" decoding="async">
              </a>
            </div>
            <figcaption>${rich(m.lockScreen.rightCaption, code, c)}</figcaption>
          </figure>
        </div>

        <div class="ios-copy-stack">
          <h3>${e(m.lockScreen.stackTitle)}</h3>
          <p>${rich(m.lockScreen.widgetParagraph, code, c)}</p>
          <p>${rich(m.lockScreen.liveActivityParagraph, code, c)}</p>
          <div class="ios-callout">
            <p>${rich(m.lockScreen.callout, code, c)}</p>
          </div>
        </div>
      </div>

      <div class="ios-steps-grid" aria-label="${e(m.lockScreen.stepsAria)}">${lockSteps}</div>
      <p class="ios-steps-note">${rich(m.lockScreen.stepsNote, code, c)}</p>
    </section>

    <section class="use-case-section section-panel" id="ipad">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.ipad.eyebrow)}</p>
        <h2>${e(m.ipad.title)}</h2>
        <p>${rich(m.ipad.lead, code, c)}</p>
      </div>

      <div class="ios-feature-split reverse">
        <div class="ios-copy-stack">
          <h3>${e(m.ipad.stackTitle)}</h3>
          <ul>${ipadBullets}</ul>
        </div>

        <figure class="ios-device-showcase">
          <div class="ipad-frame">
            <a href="/assets/use-cases/ipad-library.webp" aria-label="${e(m.ipad.imageAria)}">
              <img src="/assets/use-cases/ipad-library.webp" width="900" height="1200" alt="${e(m.ipad.imageAlt)}" loading="lazy" decoding="async">
            </a>
          </div>
          <figcaption>${rich(m.ipad.imageCaption, code, c)}</figcaption>
        </figure>
      </div>
    </section>

    <section class="use-case-section" id="comparison">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.comparison.eyebrow)}</p>
        <h2>${e(m.comparison.title)}</h2>
        <p>${rich(m.comparison.lead, code, c)}</p>
      </div>
      <div class="ios-table-wrap">
        <table class="ios-table">
          <thead>
            <tr>
              <th scope="col">${e(m.comparison.colWorkflow)}</th>
              <th scope="col">${e(m.comparison.colBuiltin)}</th>
              <th scope="col">${e(m.comparison.colMeerkatta)}</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      <p class="ios-table-note">${rich(m.comparison.note, code, c)}</p>
    </section>

    <section class="use-case-faq faq-section section-panel" id="faq">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.faq.eyebrow)}</p>
        <h2>${e(m.faq.title)}</h2>
      </div>
      <div class="ios-faq-list">${faqItems}</div>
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

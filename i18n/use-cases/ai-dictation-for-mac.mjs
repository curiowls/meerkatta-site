import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/ai-dictation-for-mac';
const catalogPath = code => new URL(`./ai-dictation-for-mac/${code}.json`, import.meta.url);

export function hasMacDictationLocale(code) {
  return existsSync(catalogPath(code));
}

export function macDictationCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false};
  if (rawHref === 'useCases') return {href: pagePath(code, 'use-cases'), englishOnly: false};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false};

  const hashIndex = rawHref.indexOf('#');
  const pathPart = hashIndex >= 0 ? rawHref.slice(0, hashIndex) : rawHref;
  const hashPart = hashIndex >= 0 ? rawHref.slice(hashIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + hashPart, englishOnly: false};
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

function spokenRich(text) {
  return e(text).replace(/~~([^~]+)~~/g, '<span class="demo-cut">$1</span>');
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

export function renderMacDictation(code, c) {
  const m = macDictationCopy(code);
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
          url: `${origin}/assets/field-notes/providers-and-keys.webp`,
          contentUrl: `${origin}/assets/field-notes/providers-and-keys.webp`,
          width: 1024,
          height: 833,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#app`,
        name: 'MeerKatta',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'macOS',
        url,
        downloadUrl: macDownload,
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

  const modeCards = m.twoModes.cards
    .map(card => {
      const {href, englishOnly} = resolveInternalHref(card.linkHref, code, c);
      const attrs = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<article class="mac-mode-card"><p class="mode-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p><a class="mode-link" href="${e(href)}"${attrs}>${e(card.linkText)}${suffix}&nbsp;<span aria-hidden="true">→</span></a></article>`;
    })
    .join('');

  const setupSteps = m.setup.steps
    .map(step => `<article><span class="step-index">${e(step.index)}</span><h3>${e(step.title)}</h3><p>${rich(step.body, code, c)}</p></article>`)
    .join('');

  const providerBullets = m.providers.bullets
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

  const d = m.howItWorks.demo;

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
  <meta property="og:image" content="${origin}/assets/field-notes/providers-and-keys.webp">
  <meta property="og:image:width" content="1024">
  <meta property="og:image:height" content="833">
  <meta property="og:image:alt" content="${e(m.meta.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@qianhuang">
  <meta name="twitter:title" content="${e(m.meta.title)}">
  <meta name="twitter:description" content="${e(m.meta.description)}">
  <meta name="twitter:image" content="${origin}/assets/field-notes/providers-and-keys.webp">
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
  <link rel="stylesheet" href="/assets/use-cases/ai-dictation-for-mac.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="mac-guide-page">
  ${navigation(code, c)}

  <main>
    <section class="use-case-hero section-panel">
      <div class="use-case-hero-inner">
        <p class="eyebrow">${e(m.hero.eyebrow)}</p>
        <h1>${e(m.hero.title)}</h1>
        <p>${rich(m.hero.lead, code, c)}</p>
        <div class="hero-actions">
          <a class="btn-primary" href="${macDownload}">${e(m.hero.primaryCta)}</a>
          <a class="btn-secondary" href="${pagePath(code, 'pricing')}">${e(m.hero.secondaryCta)}</a>
        </div>
        <p class="mac-trial-note">${rich(m.hero.trialNote, code, c)}</p>
        <div class="mac-summary" aria-label="${e(m.hero.summaryAria)}">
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

    <section class="use-case-section" id="how-it-works">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.howItWorks.eyebrow)}</p>
        <h2>${e(m.howItWorks.title)}</h2>
        <p>${e(m.howItWorks.lead)}</p>
      </div>

      <div class="mac-flow-band">
        <div class="mac-motion-stage" data-mac-hotkey-demo data-mac-demo-phase="done">
          <div class="mac-motion-toolbar">
            <div class="mac-motion-steps" role="group" aria-label="${e(d.stepsAria)}">
              <button type="button" class="mac-motion-step" data-demo-step="listening" aria-pressed="false">${e(d.stepListening)}</button>
              <button type="button" class="mac-motion-step" data-demo-step="polishing" aria-pressed="false">${e(d.stepPolishing)}</button>
              <button type="button" class="mac-motion-step" data-demo-step="done" aria-pressed="true">${e(d.stepDone)}</button>
            </div>
            <button type="button" class="mac-motion-replay" data-demo-replay>${e(d.replay)}</button>
          </div>

          <div class="mac-motion-grid">
            <div class="mac-motion-input">
              <div class="mac-key-stage">
                <div class="mac-fn-well">
                  <button type="button" class="mac-fn-keybtn" data-demo-replay aria-label="${e(d.replayAria)}">
                    <span class="fn-label">fn</span>
                    <svg class="fn-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                      <circle cx="12" cy="12" r="9"/>
                      <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/>
                    </svg>
                  </button>
                </div>
                <div class="mac-key-meta">
                  <p class="mac-key-state" data-demo-key-state data-listening="${e(d.keyListening)}" data-polishing="${e(d.keyPolishing)}" data-done="${e(d.keyDone)}">${e(d.keyDone)}</p>
                  <p class="mac-key-hint">${rich(d.keyHint, code, c)}</p>
                </div>
              </div>

              <div class="mac-spoken-card">
                <div class="mac-spoken-head">
                  <span class="mac-spoken-label" data-demo-spoken-label data-listening="${e(d.spokenListening)}" data-polishing="${e(d.spokenPolishing)}" data-done="${e(d.spokenDone)}">${e(d.spokenDone)}</span>
                  <span class="mac-spoken-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
                </div>
                <p class="mac-spoken-text">
                  <span class="spoken-chunk">${spokenRich(d.spokenChunk1)}</span>
                  <span class="spoken-chunk spoken-chunk-2">${spokenRich(d.spokenChunk2)}</span>
                  <span class="spoken-chunk spoken-chunk-3">${spokenRich(d.spokenChunk3)}</span>
                </p>
              </div>
            </div>

            <div class="mac-mail-window" aria-label="${e(d.mailAria)}">
              <div class="mac-mail-titlebar" aria-hidden="true">
                <span class="mac-dots"><i></i><i></i><i></i></span>
                <span class="mac-mail-title">${e(d.mailTitle)}</span>
              </div>
              <div class="mac-mail-headers">
                <span><strong>${e(d.mailToLabel)}</strong> ${e(d.mailToValue)}</span>
                <span><strong>${e(d.mailSubjectLabel)}</strong> ${e(d.mailSubjectValue)}</span>
              </div>
              <div class="mac-mail-body">
                <div class="mac-mail-empty">
                  <span data-demo-cursor-note data-listening="${e(d.cursorListening)}" data-polishing="${e(d.cursorPolishing)}" data-done="">${e(d.cursorInitial)}</span><span class="mac-caret" aria-hidden="true"></span>
                </div>
                <div class="mac-mail-output">
                  <p>${e(d.mailOutputGreeting)}</p>
                  <p>${e(d.mailOutputBody)}<span class="mac-caret" aria-hidden="true"></span></p>
                </div>
                <div class="mac-widget-pill" aria-live="polite">
                  <img src="/assets/meerkat-widget.png" width="24" height="24" alt="">
                  <span class="mac-widget-check" aria-hidden="true">✓</span>
                  <span data-demo-pill-text data-listening="${e(d.pillListening)}" data-polishing="${e(d.pillPolishing)}" data-done="${e(d.pillDone)}">${e(d.pillDone)}</span>
                  <span class="pill-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
                </div>
              </div>
            </div>
          </div>

          <p class="mac-example-disclosure">${e(d.disclosure)}</p>
        </div>
      </div>
    </section>

    <section class="use-case-section section-panel" id="two-modes">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.twoModes.eyebrow)}</p>
        <h2>${e(m.twoModes.title)}</h2>
        <p>${e(m.twoModes.lead)}</p>
      </div>

      <div class="mac-mode-grid">${modeCards}</div>

      <div class="mac-callout">
        <p>${rich(m.twoModes.callout, code, c)}</p>
      </div>
    </section>

    <section class="use-case-section" id="setup">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.setup.eyebrow)}</p>
        <h2>${e(m.setup.title)}</h2>
        <p>${rich(m.setup.lead, code, c)}</p>
      </div>

      <div class="mac-steps-grid" aria-label="${e(m.setup.stepsAria)}">${setupSteps}</div>
    </section>

    <section class="use-case-section section-panel" id="providers">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.providers.eyebrow)}</p>
        <h2>${e(m.providers.title)}</h2>
        <p>${rich(m.providers.lead, code, c)}</p>
      </div>

      <div class="mac-feature-split">
        <figure class="mac-window-showcase">
          <a href="/assets/field-notes/providers-and-keys.webp" aria-label="${e(m.providers.imageAria)}">
            <img src="/assets/field-notes/providers-and-keys.webp" width="1024" height="833" alt="${e(m.providers.imageAlt)}" loading="lazy" decoding="async">
          </a>
          <figcaption>${rich(m.providers.imageCaption, code, c)}</figcaption>
        </figure>

        <div class="mac-copy-stack">
          <h3>${e(m.providers.stackTitle)}</h3>
          <ul>${providerBullets}</ul>
          <p>${rich(m.providers.stackNote, code, c)}</p>
        </div>
      </div>
    </section>

    <section class="use-case-section" id="comparison">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.comparison.eyebrow)}</p>
        <h2>${e(m.comparison.title)}</h2>
        <p>${e(m.comparison.lead)}</p>
      </div>

      <div class="mac-table-wrap">
        <table class="mac-table">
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
      <p class="mac-table-note">${e(m.comparison.note)}</p>
    </section>

    <section class="use-case-faq faq-section section-panel" id="faq">
      <div class="section-heading left">
        <p class="eyebrow">${e(m.faq.eyebrow)}</p>
        <h2>${e(m.faq.title)}</h2>
      </div>
      <div class="mac-faq-list">${faqItems}</div>
    </section>

    <section class="use-case-cta">
      <p class="eyebrow">${e(m.cta.eyebrow)}</p>
      <h2>${e(m.cta.title)}</h2>
      <p>${rich(m.cta.lead, code, c)}</p>
      <p>${e(m.cta.relatedLabel)} ${relatedLinks}</p>
      <div class="hero-actions">
        <a class="btn-primary" href="${macDownload}">${e(m.cta.primaryCta)}</a>
        <a class="btn-secondary" href="${appStore}">${e(m.cta.secondaryCta)}</a>
        <a class="btn-secondary" href="${pagePath(code, 'use-cases')}">${e(m.cta.tertiaryCta)}</a>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

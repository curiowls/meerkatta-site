import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/thought-capture';
const ohlalarmUrl = 'https://ohlalarm.com/?utm_source=meerkatta&utm_medium=referral&utm_campaign=voice_example&utm_content=thought_capture';
const catalogPath = code => new URL(`./thought-capture/${code}.json`, import.meta.url);

export function hasThoughtCaptureLocale(code) {
  return existsSync(catalogPath(code));
}

export function thoughtCaptureCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false, cls: 'tc-text-link'};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false, cls: ''};
  if (rawHref === 'ohlalarm') return {href: ohlalarmUrl, englishOnly: false, cls: 'quiet-product-link'};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false, cls: ''};
  if (rawHref === 'useCases') return {href: pagePath(code, 'use-cases'), englishOnly: false, cls: ''};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false, cls: ''};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false, cls: ''};
  if (/^https?:\/\//.test(rawHref)) return {href: rawHref, englishOnly: false, cls: ''};

  const suffixIndex = rawHref.search(/[?#]/);
  const pathPart = suffixIndex >= 0 ? rawHref.slice(0, suffixIndex) : rawHref;
  const suffixPart = suffixIndex >= 0 ? rawHref.slice(suffixIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false, cls: 'tc-text-link'};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c), cls: 'tc-text-link'};
}

function rich(text, code, c) {
  return e(text)
    .replace(/\{\{(pivot|keep):([\s\S]+?)\}\}/g, (_, kind, inner) => `<span class="tc-mark-${kind}">${inner}</span>`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
      const {href, englishOnly, cls} = resolveInternalHref(target, code, c);
      const classAttr = cls ? ` class="${cls}"` : '';
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a${classAttr} href="${e(href)}"${langAttr}>${label}${suffix}</a>`;
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function plain(text) {
  return text
    .replace(/\{\{(pivot|keep):([\s\S]+?)\}\}/g, '$2')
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

function renderCardLink(linkText, linkHref, code, c) {
  const {href, englishOnly} = resolveInternalHref(linkHref, code, c);
  const langAttr = englishOnly ? ' hreflang="en"' : '';
  const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
  return `<a class="tc-card-link" href="${e(href)}"${langAttr}>${e(linkText)}${suffix}&nbsp;<span aria-hidden="true">→</span></a>`;
}

export function renderThoughtCapture(code, c) {
  const m = thoughtCaptureCopy(code);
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
          url: `${origin}/assets/use-cases/thought-capture-banner.webp`,
          contentUrl: `${origin}/assets/use-cases/thought-capture-banner.webp`,
          width: 1600,
          height: 534,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#app`,
        name: 'MeerKatta',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'macOS, iOS, iPadOS, watchOS',
        url,
        downloadUrl: macDownload,
        installUrl: appStore,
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

  const v = m.hero.visual;
  const triggerKeys = ['iphone', 'watch', 'mac'];
  const triggerPanels = triggerKeys
    .map((key, index) => {
      const d = v.devices[key];
      const hiddenAttr = index === 0 ? '' : ' hidden';
      return `<div class="tc-trigger-panel" data-trigger-panel="${key}"${hiddenAttr}>
                <div class="tc-trigger-meta">
                  <span class="tc-trigger-source">${e(d.action)}</span>
                  <span class="tc-trigger-saved">${e(v.savedPill)}</span>
                </div>
                <div class="tc-trigger-note">
                  <div class="tc-trigger-note-head">
                    <p class="tc-trigger-note-title">${rich(d.noteTitle, code, c)}</p>
                    <span class="tc-label-chip">${e(d.noteLabel)}</span>
                  </div>
                  <p class="tc-trigger-note-body">${rich(d.noteBody, code, c)}</p>
                </div>
              </div>`;
    })
    .join('');

  const pageNavItems = m.pageNav.items
    .map(item => `<li><a href="#${e(item.id)}">${e(item.label)}</a></li>`)
    .join('');

  const scenarioKeys = ['walking', 'continue', 'reading'];
  const scenarioButtons = scenarioKeys
    .map((key, index) => `<button type="button" class="tc-pill-btn" data-capture-scenario="${key}" aria-pressed="${index === 0 ? 'true' : 'false'}">${e(m.examples.scenarios[key].button)}</button>`)
    .join('');

  const scenarioPanels = scenarioKeys
    .map((key, index) => {
      const sc = m.examples.scenarios[key];
      const hiddenAttr = index === 0 ? '' : ' hidden';
      const rawBody = sc.turns
        ? `<div class="tc-spoken-stack">${sc.turns.map(turn => `<div class="tc-spoken-turn"><p class="tc-turn-stamp">${e(turn.stamp)}</p><p>${rich(turn.quote, code, c)}</p></div>`).join('')}</div>`
        : `<p class="tc-spoken-quote">${rich(sc.rawQuote, code, c)}</p>`;

      return `<div class="tc-demo-grid" data-capture-panel="${key}"${hiddenAttr}>
              <div class="tc-demo-pane">
                <div class="tc-pane-head">
                  <p class="tc-pane-label">${e(sc.rawLabel)}</p>
                  <span class="tc-pane-meta">${e(sc.rawMeta)}</span>
                </div>
                ${rawBody}
                <p class="tc-demo-note">${rich(sc.whyNote, code, c)}</p>
              </div>
              <div class="tc-demo-pane tc-demo-pane-out">
                <div class="tc-pane-head">
                  <p class="tc-pane-label">${e(sc.outLabel)}</p>
                  <span class="tc-pane-meta">${e(sc.outMeta)}</span>
                </div>
                <div class="tc-note-card">
                  <div class="tc-note-top">
                    <p class="tc-note-title">${rich(sc.noteTitle, code, c)}</p>
                    <span class="tc-label-chip">${e(sc.noteLabel)}</span>
                  </div>
                  <p>${rich(sc.noteBody, code, c)}</p>
                </div>
                <p class="tc-demo-note">${rich(sc.changedNote, code, c)}</p>
              </div>
            </div>`;
    })
    .join('');

  const momentCards = m.moments.cards
    .map(card => `<article class="tc-card"><p class="tc-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p>${renderCardLink(card.linkText, card.linkHref, code, c)}</article>`)
    .join('');

  const libraryPoints = m.library.points
    .map(point => `<article class="tc-point-card"><p class="tc-card-tag">${e(point.tag)}</p><h3>${e(point.title)}</h3><p>${rich(point.body, code, c)}</p>${point.linkHref ? renderCardLink(point.linkText, point.linkHref, code, c) : ''}</article>`)
    .join('');

  const tableRows = m.compare.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.voiceMemos, code, c)}</td><td>${rich(row.appleNotes, code, c)}</td><td>${rich(row.meerkatta, code, c)}</td></tr>`)
    .join('');

  const faqItems = m.faq.items
    .map(item => `<details class="tc-faq-item"><summary>${e(item.question)}</summary><p>${rich(item.answer, code, c)}</p></details>`)
    .join('');

  const relatedLinks = m.cta.relatedLinks
    .map(item => {
      const {href, englishOnly} = resolveInternalHref(item.href, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a class="tc-text-link" href="${e(href)}"${langAttr}>${e(item.label)}${suffix}</a>`;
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
  <meta property="og:image" content="${origin}/assets/use-cases/thought-capture-banner.webp">
  <meta property="og:image:width" content="1600">
  <meta property="og:image:height" content="534">
  <meta property="og:image:alt" content="${e(m.meta.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@qianhuang">
  <meta name="twitter:title" content="${e(m.meta.title)}">
  <meta name="twitter:description" content="${e(m.meta.description)}">
  <meta name="twitter:image" content="${origin}/assets/use-cases/thought-capture-banner.webp">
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
  <link rel="stylesheet" href="/assets/use-cases/thought-capture.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="tc-page">
  ${navigation(code, c)}

  <main>
    <section class="tc-hero">
      <div class="tc-inner">
        <div class="tc-hero-grid">
          <div class="tc-hero-copy">
            <p class="eyebrow">${e(m.hero.eyebrow)}</p>
            <h1>${e(m.hero.title)}</h1>
            <p class="tc-hero-lead">${rich(m.hero.lead, code, c)}</p>
            <div class="hero-actions">
              <a class="btn-primary" href="${macDownload}">${e(m.hero.primaryCta)}</a>
              <a class="btn-secondary" href="${appStore}">${e(m.hero.secondaryCta)}</a>
            </div>
            <p class="tc-trial-note">${rich(m.hero.trialNote, code, c)}</p>
          </div>

          <figure class="tc-trigger-stage" data-trigger-demo data-trigger-default="iphone" data-active-device="iphone" aria-label="${e(v.stageAria)}">
            <div class="tc-trigger-head">
              <span class="tc-trigger-kicker">${e(v.kicker)}</span>
              <span class="tc-trigger-hint">${e(v.hint)}</span>
            </div>

            <div class="tc-trigger-row" role="group" aria-label="${e(v.groupAria)}">
              <button type="button" class="tc-trigger-card" data-trigger-device="iphone" aria-pressed="true">
                <span class="tc-hw-slot" aria-hidden="true">
                  <span class="tc-mini-phone">
                    <span class="tc-phone-island"></span>
                    <span class="tc-phone-clock"></span>
                    <span class="tc-phone-widget">
                      <img src="/assets/meerkat-widget-light.png" width="64" height="64" alt="" decoding="async">
                      <span class="tc-tap-ring"></span>
                    </span>
                    <span class="tc-phone-bar"></span>
                  </span>
                </span>
                <span class="tc-trigger-name">${e(v.devices.iphone.name)}</span>
                <span class="tc-trigger-badge">${e(v.devices.iphone.gesture)}</span>
              </button>

              <button type="button" class="tc-trigger-card" data-trigger-device="watch" aria-pressed="false">
                <span class="tc-hw-slot" aria-hidden="true">
                  <span class="tc-mini-watch">
                    <span class="tc-watch-screen">
                      <img src="/assets/use-cases/watch-complication.webp" width="374" height="446" alt="" decoding="async">
                      <span class="tc-tap-ring tc-tap-ring-watch"></span>
                    </span>
                  </span>
                </span>
                <span class="tc-trigger-name">${e(v.devices.watch.name)}</span>
                <span class="tc-trigger-badge">${e(v.devices.watch.gesture)}</span>
              </button>

              <button type="button" class="tc-trigger-card" data-trigger-device="mac" aria-pressed="false">
                <span class="tc-hw-slot" aria-hidden="true">
                  <span class="tc-fn-well">
                    <span class="tc-fn-keycap">
                      <span class="tc-fn-label">fn</span>
                      <svg class="tc-fn-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>
                      </svg>
                    </span>
                  </span>
                </span>
                <span class="tc-trigger-name">${e(v.devices.mac.name)}</span>
                <span class="tc-trigger-badge">${e(v.devices.mac.gesture)}</span>
              </button>
            </div>

            <div class="tc-trigger-connector" aria-hidden="true">
              <span class="tc-connector-line"></span>
              <span class="tc-wave"><i></i><i></i><i></i><i></i><i></i></span>
              <span class="tc-connector-line"></span>
            </div>

            <div class="tc-trigger-output" aria-live="polite">
              ${triggerPanels}
            </div>

            <figcaption class="tc-trigger-caption">${e(v.caption)}</figcaption>
          </figure>
        </div>

        <div class="tc-summary" aria-label="${e(m.hero.summaryAria)}">
          <p class="tc-summary-label">${e(m.hero.summaryLabel)}</p>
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

    <section class="tc-section" id="examples">
      <div class="tc-inner">
        <div class="tc-heading">
          <p class="eyebrow">${e(m.examples.eyebrow)}</p>
          <h2>${e(m.examples.title)}</h2>
          <p>${rich(m.examples.lead, code, c)}</p>
        </div>

        <div class="tc-demo" data-capture-demo data-capture-default="walking">
          <div class="tc-demo-toolbar">
            <div class="tc-demo-group" role="group" aria-label="${e(m.examples.momentGroupAria)}">
              <span class="tc-demo-group-label">${e(m.examples.momentGroupLabel)}</span>
              ${scenarioButtons}
            </div>
          </div>

          <div aria-live="polite">
            ${scenarioPanels}
          </div>

          <p class="tc-disclosure">${e(m.examples.disclosure)}</p>
        </div>
      </div>
    </section>

    <section class="tc-section tc-section-surface" id="moments">
      <div class="tc-inner">
        <div class="tc-heading">
          <p class="eyebrow">${e(m.moments.eyebrow)}</p>
          <h2>${e(m.moments.title)}</h2>
          <p>${rich(m.moments.lead, code, c)}</p>
        </div>

        <figure class="tc-banner">
          <img src="/assets/use-cases/thought-capture-banner.webp" width="1600" height="534" loading="lazy" alt="${e(m.moments.bannerAlt)}">
          <figcaption>${rich(m.moments.bannerCaption, code, c)}</figcaption>
        </figure>

        <div class="tc-grid-2">${momentCards}</div>
      </div>
    </section>

    <section class="tc-section" id="library">
      <div class="tc-inner">
        <div class="tc-heading">
          <p class="eyebrow">${e(m.library.eyebrow)}</p>
          <h2>${e(m.library.title)}</h2>
          <p>${rich(m.library.lead, code, c)}</p>
        </div>

        <div class="tc-library-split">
          <div class="tc-device-stage" aria-label="${e(m.library.stageAria)}">
            <figure class="tc-device-fig">
              <div class="tc-device-frame">
                <a href="/assets/use-cases/iphone-capture.webp" aria-label="${e(m.library.iphoneLinkAria)}">
                  <img src="/assets/use-cases/iphone-capture.webp" width="600" height="1304" loading="lazy" alt="${e(m.library.iphoneAlt)}">
                </a>
              </div>
              <figcaption>${rich(m.library.iphoneCaption, code, c)}</figcaption>
            </figure>

            <figure class="tc-device-fig">
              <div class="tc-device-frame tc-device-frame-tablet">
                <a href="/assets/use-cases/ipad-library.webp" aria-label="${e(m.library.ipadLinkAria)}">
                  <img src="/assets/use-cases/ipad-library.webp" width="900" height="1200" loading="lazy" alt="${e(m.library.ipadAlt)}">
                </a>
              </div>
              <figcaption>${rich(m.library.ipadCaption, code, c)}</figcaption>
            </figure>
          </div>

          <div class="tc-library-points">${libraryPoints}</div>
        </div>

        <div class="tc-callout">
          <p>${rich(m.library.callout, code, c)}</p>
        </div>
      </div>
    </section>

    <section class="tc-section tc-section-surface" id="compare">
      <div class="tc-inner">
        <div class="tc-heading">
          <p class="eyebrow">${e(m.compare.eyebrow)}</p>
          <h2>${e(m.compare.title)}</h2>
          <p>${rich(m.compare.lead, code, c)}</p>
        </div>

        <div class="tc-table-wrap">
          <table class="tc-table">
            <thead>
              <tr>
                <th scope="col">${e(m.compare.colMoment)}</th>
                <th scope="col">${e(m.compare.colVoiceMemos)}</th>
                <th scope="col">${e(m.compare.colAppleNotes)}</th>
                <th scope="col">${e(m.compare.colMeerkatta)}</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="tc-section" id="faq">
      <div class="tc-inner">
        <div class="tc-heading">
          <p class="eyebrow">${e(m.faq.eyebrow)}</p>
          <h2>${e(m.faq.title)}</h2>
        </div>

        <div class="tc-faq-list">${faqItems}</div>
      </div>
    </section>

    <section class="tc-section tc-section-surface">
      <div class="tc-inner">
        <div class="tc-cta-card">
          <p class="eyebrow">${e(m.cta.eyebrow)}</p>
          <h2>${e(m.cta.title)}</h2>
          <p>${rich(m.cta.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.cta.primaryCta)}</a>
            <a class="btn-secondary" href="${appStore}">${e(m.cta.secondaryCta)}</a>
          </div>
          <p class="tc-related-links">${e(m.cta.relatedLabel)} ${relatedLinks}</p>
        </div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

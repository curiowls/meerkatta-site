import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from './config.mjs';

const pageSlug = 'use-cases';
const catalogPath = code => new URL(`./use-cases-hub/${code}.json`, import.meta.url);

export function hasUseCasesHubLocale(code) {
  return existsSync(catalogPath(code));
}

export function useCasesHubCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false, cls: 'uc-text-link'};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false, cls: ''};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false, cls: ''};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false, cls: ''};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false, cls: ''};
  if (/^https?:\/\//.test(rawHref)) return {href: rawHref, englishOnly: false, cls: ''};

  const suffixIndex = rawHref.search(/[?#]/);
  const pathPart = suffixIndex >= 0 ? rawHref.slice(0, suffixIndex) : rawHref;
  const suffixPart = suffixIndex >= 0 ? rawHref.slice(suffixIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false, cls: 'uc-text-link'};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c), cls: 'uc-text-link'};
}

function rich(text, code, c) {
  return e(text)
    .replace(/\{\{(pivot|keep):([\s\S]+?)\}\}/g, (_, kind, inner) => `<span class="uc-mark-${kind}">${inner}</span>`)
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

const globeSvg = `<svg class="uc-fn-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>`;

function renderGuideVisual(slug, card, code, c) {
  if (slug === 'ai-dictation-for-mac') {
    return `<div class="uc-guide-visual" aria-hidden="true">
      <div class="uc-vis-mac">
        <span class="uc-fn-well"><span class="uc-fn-keycap uc-fn-keycap-pressed"><span class="uc-fn-label">fn</span>${globeSvg}</span></span>
        <span class="uc-vis-arrow">→</span>
        <div class="uc-vis-editor">
          <div class="uc-vis-editor-bar"><i></i><i></i><i></i></div>
          <p class="uc-vis-editor-line">${e(card.visualSnippet)}<span class="uc-vis-cursor"></span></p>
        </div>
      </div>
    </div>`;
  }
  if (slug === 'voice-typing-iphone-ipad') {
    return `<div class="uc-guide-visual" aria-hidden="true">
      <div class="uc-vis-ios">
        <span class="uc-shot-phone"><img src="/assets/use-cases/iphone-lockscreen-activity.webp" width="600" height="1304" alt="" loading="lazy" decoding="async"></span>
        <span class="uc-shot-ipad"><img src="/assets/use-cases/ipad-keyboard.webp" width="900" height="675" alt="" loading="lazy" decoding="async"></span>
      </div>
    </div>`;
  }
  if (slug === 'voice-notes-apple-watch') {
    return `<div class="uc-guide-visual" aria-hidden="true">
      <div class="uc-vis-watch">
        <span class="uc-shot-watch"><span class="uc-shot-watch-screen"><img src="/assets/use-cases/watch-complication.webp" width="374" height="446" alt="" loading="lazy" decoding="async"><span class="uc-watch-ring"></span></span></span>
        <span class="uc-vis-arrow">→</span>
        <span class="uc-shot-watch"><span class="uc-shot-watch-screen"><img src="/assets/use-cases/watch-saved.webp" width="416" height="496" alt="" loading="lazy" decoding="async"></span></span>
      </div>
    </div>`;
  }
  if (slug === 'thought-capture') {
    return `<div class="uc-guide-visual uc-guide-visual-full" aria-hidden="true">
      <img src="/assets/use-cases/thought-capture-banner.webp" width="1600" height="534" alt="" loading="lazy" decoding="async">
    </div>`;
  }
  if (slug === 'custom-vocabulary') {
    return `<div class="uc-guide-visual" aria-hidden="true">
      <div class="uc-vis-vocab">
        <div class="uc-vocab-pair"><span class="uc-vocab-raw">Curio owls</span><span class="uc-vis-arrow">→</span><span class="uc-vocab-clean">Curiowls</span></div>
        <div class="uc-vocab-pair"><span class="uc-vocab-raw">old alarm</span><span class="uc-vis-arrow">→</span><span class="uc-vocab-clean">Ohlalarm</span></div>
        <div class="uc-vocab-pair"><span class="uc-vocab-raw">mere cotta</span><span class="uc-vis-arrow">→</span><span class="uc-vocab-clean">MeerKatta</span></div>
      </div>
    </div>`;
  }
  return `<div class="uc-guide-visual" aria-hidden="true">
    <div class="uc-vis-ai">
      <p class="uc-ai-line">${rich(card.visualSnippet, code, c)}</p>
      <div class="uc-ai-tools">
        <span class="uc-ai-pill">Claude Code</span>
        <span class="uc-ai-pill">Codex</span>
        <span class="uc-ai-key">⌘V</span>
      </div>
    </div>
  </div>`;
}

function renderFinderVisual(key, flow) {
  if (key === 'ios-capture') {
    return `<div class="uc-finder-visual">
      <div class="uc-finder-shot-phone"><img src="/assets/use-cases/iphone-capture.webp" width="600" height="1304" loading="lazy" decoding="async" alt="${e(flow.visualAlt)}"></div>
      <p class="uc-finder-caption">${e(flow.visualCaption)}</p>
    </div>`;
  }
  if (key === 'ios-focus') {
    return `<div class="uc-finder-visual">
      <div class="uc-finder-shot-ipad"><img src="/assets/use-cases/ipad-keyboard.webp" width="900" height="675" loading="lazy" decoding="async" alt="${e(flow.visualAlt)}"></div>
      <p class="uc-finder-caption">${e(flow.visualCaption)}</p>
    </div>`;
  }
  if (key === 'watch-capture') {
    return `<div class="uc-finder-visual">
      <div class="uc-finder-shot-watch"><span class="uc-finder-shot-watch-screen"><img src="/assets/use-cases/watch-complication.webp" width="374" height="446" loading="lazy" decoding="async" alt="${e(flow.visualAlt)}"><span class="uc-watch-ring"></span></span></div>
      <p class="uc-finder-caption">${e(flow.visualCaption)}</p>
    </div>`;
  }
  if (key === 'watch-focus') {
    return `<div class="uc-finder-visual">
      <div class="uc-finder-shot-phone"><img src="/assets/use-cases/iphone-library-watch.webp" width="600" height="1304" loading="lazy" decoding="async" alt="${e(flow.visualAlt)}"></div>
      <p class="uc-finder-caption">${e(flow.visualCaption)}</p>
    </div>`;
  }
  return `<div class="uc-finder-visual">
    <div class="uc-finder-mac-preview" aria-label="${e(flow.visualAlt)}">
      <span class="uc-fn-well"><span class="uc-fn-keycap uc-fn-keycap-pressed"><span class="uc-fn-label">fn</span>${globeSvg}</span></span>
      <div class="uc-finder-mac-card">
        <p class="uc-finder-mac-tag">${e(flow.visualTag)}</p>
        <p class="uc-finder-mac-text">${e(flow.visualSnippet)}</p>
      </div>
    </div>
    <p class="uc-finder-caption">${e(flow.visualCaption)}</p>
  </div>`;
}

export function renderUseCasesHub(code, c) {
  const m = useCasesHubCopy(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const localizedAttr = code === 'en' ? '' : ' data-localized';

  const guideSlugs = [
    'ai-dictation-for-mac',
    'voice-typing-iphone-ipad',
    'voice-notes-apple-watch',
    'thought-capture',
    'custom-vocabulary',
    'ai-workflows',
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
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
        '@type': 'ItemList',
        itemListElement: guideSlugs.map((slug, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: m.guides.cards[slug].title,
          url: origin + pagePath(code, `use-cases/${slug}`),
        })),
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

  const guideCardsHtml = guideSlugs
    .map(slug => {
      const card = m.guides.cards[slug];
      const href = pagePath(code, `use-cases/${slug}`);
      return `<a class="uc-guide-card" href="${e(href)}">
        ${renderGuideVisual(slug, card, code, c)}
        <div class="uc-guide-body">
          <p class="uc-guide-tag">${e(card.tag)}</p>
          <h3>${e(card.title)}</h3>
          <p>${e(card.summary)}</p>
          <span class="uc-guide-cta">${e(m.guides.readCta)}&nbsp;<span aria-hidden="true">→</span></span>
        </div>
      </a>`;
    })
    .join('');

  const deviceButtons = [
    ['ios', m.finder.devices.ios],
    ['watch', m.finder.devices.watch],
    ['mac', m.finder.devices.mac],
  ]
    .map(([key, label], index) => `<button type="button" class="uc-pill-btn" data-finder-device="${key}" aria-pressed="${index === 0 ? 'true' : 'false'}">${e(label)}</button>`)
    .join('');

  const intentButtons = [
    ['capture', m.finder.intents.capture],
    ['focus', m.finder.intents.focus],
  ]
    .map(([key, label], index) => `<button type="button" class="uc-pill-btn" data-finder-intent="${key}" aria-pressed="${index === 0 ? 'true' : 'false'}">${e(label)}</button>`)
    .join('');

  const workflowKeys = ['ios-capture', 'ios-focus', 'watch-capture', 'watch-focus', 'mac-capture', 'mac-focus'];
  const finderPanelsHtml = workflowKeys
    .map((key, index) => {
      const flow = m.finder.workflows[key];
      const hiddenAttr = index === 0 ? '' : ' hidden';
      const {href} = resolveInternalHref(flow.ctaHref, code, c);
      const stepsHtml = flow.steps.map(step => `<li>${rich(step, code, c)}</li>`).join('');
      return `<article class="uc-finder-panel" data-finder-panel="${key}"${hiddenAttr}>
        <div class="uc-finder-copy">
          <p class="uc-finder-badge">${e(flow.label)}</p>
          <h3>${e(flow.title)}</h3>
          <p class="uc-finder-scene">${e(flow.scene)}</p>
          <ol class="uc-finder-steps">${stepsHtml}</ol>
          <p class="uc-finder-prompt"><strong>${e(m.finder.tryLabel)}</strong> ${e(flow.prompt)}</p>
          <div class="uc-finder-actions">
            <a class="btn-secondary" href="${e(href)}">${e(flow.ctaLabel)}</a>
          </div>
        </div>
        ${renderFinderVisual(key, flow)}
      </article>`;
    })
    .join('');

  const technicalLinks = m.cta.technicalLinks
    .map(item => {
      const {href, englishOnly} = resolveInternalHref(item.href, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a class="uc-text-link" href="${e(href)}"${langAttr}>${e(item.label)}${suffix}</a>`;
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
  <link rel="stylesheet" href="/assets/use-cases/hub.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="uc-page">
  ${navigation(code, c)}

  <main>
    <section class="uc-hero">
      <div class="uc-inner">
        <div class="uc-hero-grid">
          <div class="uc-hero-copy">
            <p class="eyebrow">${e(m.hero.eyebrow)}</p>
            <h1>${e(m.hero.title)}</h1>
            <p class="uc-hero-lead">${rich(m.hero.lead, code, c)}</p>
            <div class="hero-actions">
              <a class="btn-primary" href="#guides">${e(m.hero.primaryCta)}</a>
              <a class="btn-secondary" href="#finder">${e(m.hero.secondaryCta)}</a>
            </div>
            <p class="uc-trial-note">${rich(m.hero.trialNote, code, c)}</p>
          </div>

          <figure class="uc-ecosystem" aria-label="${e(m.hero.ecosystem.ariaLabel)}">
            <div class="uc-eco-head">
              <span class="uc-eco-kicker">${e(m.hero.ecosystem.kicker)}</span>
              <span class="uc-eco-sub">${e(m.hero.ecosystem.sub)}</span>
            </div>

            <div class="uc-eco-devices" aria-hidden="true">
              <div class="uc-eco-device">
                <span class="uc-eco-hw">
                  <span class="uc-fn-well"><span class="uc-fn-keycap"><span class="uc-fn-label">fn</span>${globeSvg}</span></span>
                </span>
                <span class="uc-eco-device-name">Mac</span>
              </div>
              <div class="uc-eco-device">
                <span class="uc-eco-hw">
                  <span class="uc-mini-phone">
                    <span class="uc-mini-island"></span>
                    <span class="uc-mini-widget"><img src="/assets/meerkat-widget-light.png" width="64" height="64" alt="" decoding="async"></span>
                    <span class="uc-mini-bar"></span>
                  </span>
                </span>
                <span class="uc-eco-device-name">iPhone</span>
              </div>
              <div class="uc-eco-device">
                <span class="uc-eco-hw">
                  <span class="uc-mini-ipad"><img src="/assets/use-cases/ipad-library.webp" width="900" height="1200" alt="" decoding="async"></span>
                </span>
                <span class="uc-eco-device-name">iPad</span>
              </div>
              <div class="uc-eco-device">
                <span class="uc-eco-hw">
                  <span class="uc-mini-watch"><img src="/assets/use-cases/watch-complication.webp" width="374" height="446" alt="" decoding="async"></span>
                </span>
                <span class="uc-eco-device-name">Watch</span>
              </div>
            </div>

            <div class="uc-eco-bridge" aria-hidden="true">
              <span class="uc-bridge-line"></span>
              <span class="uc-wave"><i></i><i></i><i></i><i></i><i></i></span>
              <span class="uc-bridge-line"></span>
            </div>

            <div class="uc-eco-modes">
              <div class="uc-eco-mode">
                <p class="uc-eco-mode-tag">${e(m.hero.ecosystem.modeDirectTag)}</p>
                <p class="uc-eco-mode-title">${e(m.hero.ecosystem.modeDirectTitle)}</p>
                <p class="uc-eco-mode-note">${e(m.hero.ecosystem.modeDirectNote)}</p>
              </div>
              <div class="uc-eco-mode uc-eco-mode-capture">
                <p class="uc-eco-mode-tag">${e(m.hero.ecosystem.modeCaptureTag)}</p>
                <p class="uc-eco-mode-title">${e(m.hero.ecosystem.modeCaptureTitle)}</p>
                <p class="uc-eco-mode-note">${e(m.hero.ecosystem.modeCaptureNote)}</p>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>

    <section class="uc-section" id="guides">
      <div class="uc-inner">
        <div class="uc-heading">
          <p class="eyebrow">${e(m.guides.eyebrow)}</p>
          <h2>${e(m.guides.title)}</h2>
          <p>${e(m.guides.lead)}</p>
        </div>

        <div class="uc-guide-grid">${guideCardsHtml}</div>
      </div>
    </section>

    <section class="uc-section uc-section-surface" id="finder" aria-labelledby="finder-title">
      <div class="uc-inner">
        <div class="uc-heading">
          <p class="eyebrow">${e(m.finder.eyebrow)}</p>
          <h2 id="finder-title">${e(m.finder.title)}</h2>
          <p>${e(m.finder.lead)}</p>
        </div>

        <div class="uc-finder" data-workflow-finder data-finder-default-device="ios" data-finder-default-intent="capture">
          <div class="uc-finder-controls">
            <div class="uc-finder-group" role="group" aria-label="${e(m.finder.deviceLabel)}">
              <p class="uc-finder-label">${e(m.finder.deviceLabel)}</p>
              <div class="uc-pill-row">${deviceButtons}</div>
            </div>
            <div class="uc-finder-group" role="group" aria-label="${e(m.finder.intentLabel)}">
              <p class="uc-finder-label">${e(m.finder.intentLabel)}</p>
              <div class="uc-pill-row">${intentButtons}</div>
            </div>
          </div>

          <div aria-live="polite">${finderPanelsHtml}</div>
        </div>
      </div>
    </section>

    <section class="uc-section">
      <div class="uc-inner">
        <div class="uc-cta-card">
          <p class="eyebrow">${e(m.cta.eyebrow)}</p>
          <h2>${e(m.cta.title)}</h2>
          <p>${rich(m.cta.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.cta.primaryCta)}</a>
            <a class="btn-secondary" href="${appStore}">${e(m.cta.secondaryCta)}</a>
            <a class="btn-secondary" href="${pagePath(code, 'welcome')}">${e(m.cta.tertiaryCta)}</a>
          </div>
          <p class="uc-related-links">${e(m.cta.technicalLabel)} ${technicalLinks}</p>
        </div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

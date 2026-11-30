import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from './config.mjs';

const welcomePath = code => new URL(`./welcome/${code}.json`, import.meta.url);

export function hasWelcomeLocale(code) {
  return existsSync(welcomePath(code));
}

export function welcomeCopy(code) {
  return JSON.parse(readFileSync(welcomePath(code), 'utf8'));
}

const linkTargets = {appStore, macDownload};

// Safely convert minimal markdown ([label](appStore), **bold**, `key`) after HTML escaping.
function rich(text) {
  return e(text)
    .replace(/\[([^\]]+)\]\((appStore|macDownload)\)/g, (_, label, target) =>
      `<a class="gs-text-link" href="${e(linkTargets[target])}">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<kbd>$1</kbd>');
}

function plain(text) {
  return text
    .replace(/\[([^\]]+)\]\((appStore|macDownload)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function resolveGuideLink(rawHref, englishOnly, code) {
  if (!rawHref || rawHref.startsWith('http://') || rawHref.startsWith('https://')) {
    return {href: rawHref, englishOnly: Boolean(englishOnly)};
  }
  const hashIndex = rawHref.indexOf('#');
  const pathPart = hashIndex >= 0 ? rawHref.slice(0, hashIndex) : rawHref;
  const hashPart = hashIndex >= 0 ? rawHref.slice(hashIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');
  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + hashPart, englishOnly: false};
  }
  return {href: rawHref, englishOnly: Boolean(englishOnly)};
}

function guideLabel(text, englishOnly, code, c) {
  return englishOnly && code !== 'en' ? `${text} (${c.common.english})` : text;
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

export function renderWelcome(code, c) {
  const w = welcomeCopy(code);
  const url = origin + pagePath(code, 'welcome');
  const homeUrl = origin + pagePath(code);
  const localizedAttr = code === 'en' ? '' : ' data-localized';
  const langAttr = (englishOnly) => (englishOnly && code !== 'en' ? ' hreflang="en"' : '');

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: w.meta.title,
        description: w.meta.description,
        inLanguage: code,
        isPartOf: {'@id': `${origin}/#website`},
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: `${origin}/assets/meerkatta-curious-search.jpg`,
          contentUrl: `${origin}/assets/meerkatta-curious-search.jpg`,
          width: 1200,
          height: 1200,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: w.meta.breadcrumbHome, item: homeUrl},
          {'@type': 'ListItem', position: 2, name: w.meta.breadcrumbCurrent, item: url},
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: w.troubleshooting.items.map(item => ({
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

  const pageNavItems = w.pageNav.items
    .map(item => `<li><a href="#${e(item.id)}">${e(item.label)}</a></li>`)
    .join('');

  const deviceCards = w.devices.cards
    .map(card => {
      const steps = card.steps.map(step => `<li>${rich(step)}</li>`).join('');
      const target = resolveGuideLink(card.linkHref, card.englishOnly, code);
      const label = guideLabel(card.linkText, target.englishOnly, code, c);
      return `<article class="gs-card gs-device-card" data-device-guide="${e(card.id)}"><p class="gs-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><ol class="gs-step-list">${steps}</ol><a class="gs-card-link" href="${e(target.href)}"${langAttr(target.englishOnly)}>${e(label)}&nbsp;<span aria-hidden="true">→</span></a></article>`;
    })
    .join('');

  const aiOptions = w.aiSetup.options
    .map(opt => `<article class="gs-card gs-ai-option"><p class="gs-card-tag">${e(opt.tag)}</p><h3>${e(opt.title)}</h3><p>${rich(opt.body)}</p></article>`)
    .join('');

  const aiLinks = w.aiSetup.links
    .map(item => {
      const target = resolveGuideLink(item.href, item.englishOnly, code);
      const label = guideLabel(item.text, target.englishOnly, code, c);
      return `<a class="gs-inline-link" href="${e(target.href)}"${langAttr(target.englishOnly)}>${e(label)}&nbsp;<span aria-hidden="true">→</span></a>`;
    })
    .join('');

  const accessCards = w.quickAccess.cards
    .map(card => {
      const steps = card.steps.map(step => `<li>${rich(step)}</li>`).join('');
      const target = resolveGuideLink(card.linkHref, card.englishOnly, code);
      const label = guideLabel(card.linkText, target.englishOnly, code, c);
      const externalAttrs = card.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      const arrow = card.external ? '↗' : '→';
      return `<article class="gs-card gs-access-card"><figure class="gs-access-stage gs-frame-${e(card.frame)}"><a href="${e(card.image)}" target="_blank" rel="noopener noreferrer" aria-label="${e(card.imageAlt)}"><img src="${e(card.image)}" width="${card.imageWidth}" height="${card.imageHeight}" loading="lazy" alt="${e(card.imageAlt)}"></a></figure><div class="gs-access-body"><h3>${e(card.title)}</h3><ol class="gs-step-list">${steps}</ol><a class="gs-card-link" href="${e(target.href)}"${langAttr(target.englishOnly)}${externalAttrs}>${e(label)}&nbsp;<span aria-hidden="true">${arrow}</span></a></div></article>`;
    })
    .join('');

  const voiceCards = w.voice.cards
    .map(card => {
      const target = resolveGuideLink(card.linkHref, card.englishOnly, code);
      const label = guideLabel(card.linkText, target.englishOnly, code, c);
      return `<article class="gs-card gs-voice-card"><p class="gs-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body)}</p><a class="gs-card-link" href="${e(target.href)}"${langAttr(target.englishOnly)}>${e(label)}&nbsp;<span aria-hidden="true">→</span></a></article>`;
    })
    .join('');

  const faqItems = w.troubleshooting.items
    .map(item => `<details class="gs-faq-item"><summary>${e(item.question)}</summary><p>${rich(item.answer)}</p></details>`)
    .join('');

  const workflowScript = code === 'en' ? '<script type="module" src="/welcome.js"></script>' : '';

  return `<!doctype html>
<html lang="${code}"${localizedAttr}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(w.meta.title)}</title>
  <meta name="description" content="${e(w.meta.description)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${e(w.meta.title)}">
  <meta property="og:description" content="${e(w.meta.description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MeerKatta">
  <meta property="og:locale" content="${openGraphLocales[code]}">
  <meta property="og:image" content="${origin}/assets/meerkatta-curious-search.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="1200">
  <meta property="og:image:alt" content="${e(w.meta.ogAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@qianhuang">
  <meta name="twitter:title" content="${e(w.meta.title)}">
  <meta name="twitter:description" content="${e(w.meta.description)}">
  <meta name="twitter:image" content="${origin}/assets/meerkatta-curious-search.jpg">
  <meta name="twitter:image:alt" content="${e(w.meta.ogAlt)}">
  <link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" type="image/png" href="/favicon-48x48.png" sizes="48x48">
  <link rel="icon" type="image/png" href="/favicon-32x32.png" sizes="32x32">
  <link rel="icon" type="image/png" href="/favicon-lbg.png" media="(prefers-color-scheme: light)">
  <link rel="icon" type="image/png" href="/favicon-dbg.png" media="(prefers-color-scheme: dark)">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/assets/welcome.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="gs-page">
  ${navigation(code, c)}
  <main>
    <section class="gs-payment-band" data-payment-confirmation hidden>
      <div class="gs-inner">
        <div class="gs-payment-card">
          <p class="gs-payment-label">${e(w.payment.eyebrow)}</p>
          <h2>${e(w.payment.title)}</h2>
          <p class="gs-payment-lead">${e(w.payment.lead)}</p>
          <div class="hero-actions">
            <a href="meerkatta://checkout/success?plan=lifetime" class="btn-primary">${e(w.payment.openApp)}</a>
          </div>
          <p class="gs-payment-note">${rich(w.payment.notePrefix)}<a href="mailto:hello@meerkatta.com">hello@meerkatta.com</a>${e(w.payment.noteSuffix)}</p>
        </div>
      </div>
    </section>

    <section class="gs-hero" data-tips-intro>
      <div class="gs-inner">
        <div class="gs-hero-copy">
          <p class="eyebrow">${e(w.hero.eyebrow)}</p>
          <h1>${e(w.hero.title)}</h1>
          <p class="gs-hero-lead">${e(w.hero.lead)}</p>
          <div class="hero-actions">
            <a href="${e(macDownload)}" class="btn-primary">${e(w.hero.macCta)}</a>
            <a href="${e(appStore)}" class="btn-secondary">${e(w.hero.iosCta)}</a>
          </div>
          <p class="gs-trial-note">${rich(w.hero.trialNote)}</p>
        </div>
      </div>
    </section>

    <nav class="page-nav" data-page-nav aria-label="${e(w.pageNav.ariaLabel)}">
      <div class="page-nav-inner">
        <span class="page-nav-label" aria-hidden="true">${e(w.pageNav.label)}</span>
        <ol class="page-nav-list">${pageNavItems}</ol>
      </div>
    </nav>

    <section class="gs-section" id="devices">
      <div class="gs-inner">
        <div class="gs-heading">
          <p class="eyebrow">${e(w.devices.eyebrow)}</p>
          <h2>${e(w.devices.title)}</h2>
          <p>${e(w.devices.lead)}</p>
        </div>
        <div id="selected-workflow" hidden></div>
        <div class="gs-device-grid">${deviceCards}</div>
      </div>
    </section>

    <section class="gs-section gs-section-surface" id="ai-setup">
      <div class="gs-inner">
        <div class="gs-heading">
          <p class="eyebrow">${e(w.aiSetup.eyebrow)}</p>
          <h2>${e(w.aiSetup.title)}</h2>
          <p>${e(w.aiSetup.lead)}</p>
        </div>
        <div class="gs-ai-split">
          <div class="gs-ai-stack">
            ${aiOptions}
            <div class="gs-link-row">${aiLinks}</div>
          </div>
          <figure class="gs-showcase">
            <a href="/assets/field-notes/providers-and-keys.webp" target="_blank" rel="noopener noreferrer" aria-label="${e(w.aiSetup.imageAlt)}">
              <img src="/assets/field-notes/providers-and-keys.webp" width="1024" height="833" loading="lazy" alt="${e(w.aiSetup.imageAlt)}">
            </a>
            <figcaption>${rich(w.aiSetup.imageCaption)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="gs-section" id="quick-access">
      <div class="gs-inner">
        <div class="gs-heading">
          <p class="eyebrow">${e(w.quickAccess.eyebrow)}</p>
          <h2>${e(w.quickAccess.title)}</h2>
          <p>${e(w.quickAccess.lead)}</p>
        </div>
        <div class="gs-access-grid">${accessCards}</div>
      </div>
    </section>

    <section class="gs-section gs-section-surface" id="voice">
      <div class="gs-inner">
        <div class="gs-heading">
          <p class="eyebrow">${e(w.voice.eyebrow)}</p>
          <h2>${e(w.voice.title)}</h2>
          <p>${e(w.voice.lead)}</p>
        </div>
        <figure class="gs-voice-banner">
          <img src="/assets/field-notes/personal-voice.webp" width="2234" height="704" loading="lazy" alt="${e(w.voice.bannerAlt)}">
        </figure>
        <div class="gs-voice-grid">${voiceCards}</div>
      </div>
    </section>

    <section class="gs-section" id="troubleshooting">
      <div class="gs-inner">
        <div class="gs-heading">
          <p class="eyebrow">${e(w.troubleshooting.eyebrow)}</p>
          <h2>${e(w.troubleshooting.title)}</h2>
          <p>${e(w.troubleshooting.lead)}</p>
        </div>
        <div class="gs-faq-list">${faqItems}</div>
        <div class="gs-support-card">
          <div>
            <h3>${e(w.troubleshooting.supportTitle)}</h3>
            <p>${e(w.troubleshooting.supportBody)}</p>
          </div>
          <div class="hero-actions">
            <a href="mailto:hello@meerkatta.com" class="btn-primary">${e(w.troubleshooting.supportEmailCta)}</a>
            <a href="${e(pagePath(code, 'help'))}" class="btn-secondary">${e(w.troubleshooting.supportHelpCta)}</a>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${footer(code, c)}
  <script type="module" src="/main.js"></script>
  ${workflowScript}
</body>
</html>`;
}

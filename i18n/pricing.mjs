import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from './config.mjs';

const pageSlug = 'pricing';
const catalogPath = code => new URL(`./pricing/${code}.json`, import.meta.url);

export function hasPricingLocale(code) {
  return existsSync(catalogPath(code));
}

export function pricingCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function makePriceFormatter(code) {
  const intlUsd = value => new Intl.NumberFormat(code, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'code',
    maximumFractionDigits: 2,
  }).format(value);

  const display = code === 'en'
    ? {33: '$33', 49: '$49', 8.33: '$8.33', 9.99: '$9.99', 99.99: '$99.99', 19.89: '$19.89'}
    : {
        33: intlUsd(33),
        49: intlUsd(49),
        8.33: intlUsd(8.33),
        9.99: intlUsd(9.99),
        99.99: intlUsd(99.99),
        19.89: intlUsd(19.89),
      };

  const formatTokens = text => String(text)
    .replaceAll('{p33}', display[33])
    .replaceAll('{p49}', display[49])
    .replaceAll('{p833}', display[8.33])
    .replaceAll('{p999}', display[9.99])
    .replaceAll('{p9999}', display[99.99])
    .replaceAll('{p1989}', display[19.89])
    .replaceAll('{usd33}', intlUsd(33))
    .replaceAll('{usd999}', intlUsd(9.99))
    .replaceAll('{usd9999}', intlUsd(99.99));

  return {display, intlUsd, formatTokens};
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false, cls: 'pr-text-link'};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false, cls: 'pr-text-link'};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false, cls: 'pr-text-link'};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false, cls: 'pr-text-link'};
  if (/^(https?:\/\/|mailto:)/.test(rawHref)) return {href: rawHref, englishOnly: false, cls: 'pr-text-link'};

  const suffixIndex = rawHref.search(/[?#]/);
  const pathPart = suffixIndex >= 0 ? rawHref.slice(0, suffixIndex) : rawHref;
  const suffixPart = suffixIndex >= 0 ? rawHref.slice(suffixIndex) : '';
  const normalized = pathPart.replace(/^\/|\/$/g, '');

  if (pages.includes(normalized)) {
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false, cls: 'pr-text-link'};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c), cls: 'pr-text-link'};
}

function rich(text, code, c, fmt) {
  return e(fmt(text))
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

function plain(text, fmt) {
  return fmt(text)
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

export function renderPricing(code, c) {
  const m = pricingCopy(code);
  const {display, formatTokens: fmt} = makePriceFormatter(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const localizedAttr = code === 'en' ? '' : ' data-localized';

  const title = fmt(m.meta.title);
  const description = fmt(m.meta.description);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        name: title,
        url,
        description,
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
        mainEntity: m.faq.items.map(item => ({
          '@type': 'Question',
          name: fmt(item.question),
          acceptedAnswer: {
            '@type': 'Answer',
            text: plain(item.answer, fmt),
          },
        })),
      },
    ],
  };

  const crossDeviceIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"></path><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><path d="M7 22l-4-4 4-4"></path><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`;

  const lifetimeFeatures = m.plans.lifetime.features
    .map(item => `<li>${rich(item, code, c, fmt)}</li>`)
    .join('');

  const managedFeatures = m.plans.managed.features
    .map(item => `<li>${rich(item, code, c, fmt)}</li>`)
    .join('');

  const yearlyPriceHtml = `${e(display[8.33])} <span>${e(m.plans.managed.perMonthSuffix)}</span>`;
  const monthlyPriceHtml = `${e(display[9.99])} <span>${e(m.plans.managed.perMonthSuffix)}</span>`;
  const yearlyNote = fmt(m.plans.managed.yearlyNote);
  const monthlyNote = fmt(m.plans.managed.monthlyNote);

  const compareRows = m.plans.compare.rows
    .map(row => `<tr><th scope="row">${e(row.aspect)}</th><td>${rich(row.lifetime, code, c, fmt)}</td><td>${rich(row.managed, code, c, fmt)}</td></tr>`)
    .join('');

  const lifetimeBullets = m.decision.lifetime.bullets
    .map(item => `<li>${rich(item, code, c, fmt)}</li>`)
    .join('');

  const managedBullets = m.decision.managed.bullets
    .map(item => `<li>${rich(item, code, c, fmt)}</li>`)
    .join('');

  const stepsHtml = m.afterCheckout.steps
    .map(step => `<article class="pr-step-card"><span class="pr-step-num">${e(step.index)}</span><h3>${e(step.title)}</h3><p>${rich(step.body, code, c, fmt)}</p></article>`)
    .join('');

  const notesHtml = m.notes.cards
    .map(card => `<article class="pr-decision-card"><span class="pr-badge">${e(card.tag)}</span><h3>${e(card.title)}</h3><p>${rich(card.body, code, c, fmt)}</p></article>`)
    .join('');

  const faqHtml = m.faq.items
    .map(item => `<details class="pr-faq-item"><summary>${e(fmt(item.question))}</summary><p>${rich(item.answer, code, c, fmt)}</p></details>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${code}"${localizedAttr}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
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
  <meta name="twitter:title" content="${e(title)}">
  <meta name="twitter:description" content="${e(description)}">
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
  <link rel="stylesheet" href="/assets/pricing.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="pr-page">
  ${navigation(code, c)}

  <main>
    <section class="pr-hero">
      <div class="pr-inner">
        <div class="pr-hero-copy">
          <p class="eyebrow">${e(m.hero.eyebrow)}</p>
          <h1>${e(m.hero.title)}</h1>
          <p class="pr-hero-lead">${rich(m.hero.lead, code, c, fmt)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="#plans">${e(m.hero.primaryCta)}</a>
            <a class="btn-secondary" href="${pagePath(code, 'welcome')}">${e(m.hero.secondaryCta)}</a>
          </div>
        </div>
        <div class="pr-channels" role="region" aria-label="${e(m.hero.channelsAria)}">
          <div class="pr-channel-grid">
            <p class="pr-channel-card">${rich(m.hero.macBanner, code, c, fmt)}</p>
            <p class="pr-channel-card">${rich(m.hero.appleBanner, code, c, fmt)}</p>
          </div>
          <div class="pr-cross-device">
            ${crossDeviceIcon}
            <p>${rich(m.hero.crossDeviceNote, code, c, fmt)}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="pr-section" id="plans">
      <div class="pr-inner">
        <div class="pr-heading">
          <p class="eyebrow">${e(m.plans.eyebrow)}</p>
          <h2>${e(m.plans.title)}</h2>
          <p>${rich(m.plans.lead, code, c, fmt)}</p>
        </div>

        <div class="pr-plan-grid">
          <article class="pr-card pr-card-featured">
            <div class="pr-card-top">
              <span class="pr-badge">${e(m.plans.lifetime.badge)}</span>
              <span class="pr-badge-muted">${e(fmt(m.plans.lifetime.regularLabel))}</span>
            </div>
            <h3>${e(m.plans.lifetime.title)}</h3>
            <p class="pr-tagline">${e(m.plans.lifetime.tagline)}</p>
            <p class="pr-price-row">${e(display[33])} <span>${e(m.plans.lifetime.priceSuffix)}</span></p>
            <p class="pr-price-note">${rich(m.plans.lifetime.subtitle, code, c, fmt)}</p>
            <ul class="pr-features">${lifetimeFeatures}</ul>
            <a class="btn-primary" href="/pay/?plan=lifetime">${e(m.plans.lifetime.cta)}</a>
          </article>

          <article
            class="pr-card"
            data-managed-plan
            data-yearly-price="${e(yearlyPriceHtml)}"
            data-monthly-price="${e(monthlyPriceHtml)}"
            data-yearly-note="${e(yearlyNote)}"
            data-monthly-note="${e(monthlyNote)}"
          >
            <div class="pr-card-top">
              <span class="pr-badge">${e(m.plans.managed.badge)}</span>
              <span class="pr-badge-muted">${e(m.plans.managed.speedPill)}</span>
            </div>
            <h3>${e(m.plans.managed.title)}</h3>
            <p class="pr-tagline">${e(m.plans.managed.tagline)}</p>

            <div class="pr-billing-toggle" role="group" aria-label="${e(m.plans.managed.billingAria)}" data-billing-toggle>
              <button type="button" class="pr-billing-btn active" data-billing-option="yearly" aria-pressed="true">
                ${e(m.plans.managed.yearlyLabel)} <span>${e(fmt(m.plans.managed.saveBadge))}</span>
              </button>
              <button type="button" class="pr-billing-btn" data-billing-option="monthly" aria-pressed="false">
                ${e(m.plans.managed.monthlyLabel)}
              </button>
            </div>

            <p class="pr-price-row" data-managed-price>${yearlyPriceHtml}</p>
            <p class="pr-price-note" data-managed-note>${e(yearlyNote)}</p>
            <ul class="pr-features">${managedFeatures}</ul>
            <a
              class="btn-primary"
              href="/pay/?plan=yearly"
              data-managed-checkout
              data-yearly-href="/pay/?plan=yearly"
              data-monthly-href="/pay/?plan=monthly"
              data-yearly-cta="${e(m.plans.managed.yearlyCta)}"
              data-monthly-cta="${e(m.plans.managed.monthlyCta)}"
            >${e(m.plans.managed.yearlyCta)}</a>
          </article>
        </div>

        <p class="pr-usd-notice">${e(fmt(m.plans.usdNotice))}</p>

        <div class="pr-table-wrap">
          <table class="pr-table">
            <thead>
              <tr>
                <th scope="col">${e(fmt(m.plans.compare.colAspect))}</th>
                <th scope="col">${e(fmt(m.plans.compare.colLifetime))}</th>
                <th scope="col">${e(fmt(m.plans.compare.colManaged))}</th>
              </tr>
            </thead>
            <tbody>${compareRows}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="pr-section pr-section-surface" id="decision">
      <div class="pr-inner">
        <div class="pr-heading">
          <p class="eyebrow">${e(m.decision.eyebrow)}</p>
          <h2>${e(m.decision.title)}</h2>
          <p>${rich(m.decision.lead, code, c, fmt)}</p>
        </div>

        <div class="pr-two-col">
          <article class="pr-decision-card">
            <h3>${e(m.decision.lifetime.title)}</h3>
            <ul>${lifetimeBullets}</ul>
          </article>
          <article class="pr-decision-card">
            <h3>${e(m.decision.managed.title)}</h3>
            <ul>${managedBullets}</ul>
          </article>
        </div>
      </div>
    </section>

    <section class="pr-section" id="after-checkout">
      <div class="pr-inner">
        <div class="pr-heading">
          <p class="eyebrow">${e(m.afterCheckout.eyebrow)}</p>
          <h2>${e(m.afterCheckout.title)}</h2>
        </div>

        <div class="pr-steps">${stepsHtml}</div>
      </div>
    </section>

    <section class="pr-section pr-section-surface">
      <div class="pr-inner">
        <div class="pr-two-col">${notesHtml}</div>
      </div>
    </section>

    <section class="pr-section" id="pricing-faq">
      <div class="pr-inner">
        <div class="pr-heading">
          <p class="eyebrow">${e(m.faq.eyebrow)}</p>
          <h2>${e(m.faq.title)}</h2>
        </div>

        <div class="pr-faq-list">${faqHtml}</div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

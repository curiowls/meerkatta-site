import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/ai-workflows';
const ohlalarmUrl = 'https://ohlalarm.com/?utm_source=meerkatta&utm_medium=referral&utm_campaign=voice_example&utm_content=ai_workflows';
const catalogPath = code => new URL(`./ai-workflows/${code}.json`, import.meta.url);

export function hasAiWorkflowsLocale(code) {
  return existsSync(catalogPath(code));
}

export function aiWorkflowsCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false, cls: 'aiw-text-link'};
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
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false, cls: 'aiw-text-link'};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c), cls: 'aiw-text-link'};
}

function rich(text, code, c) {
  return e(text)
    .replace(/\{\{(pivot|keep):([\s\S]+?)\}\}/g, (_, kind, inner) => `<span class="aiw-mark-${kind}">${inner}</span>`)
    .replace(/\{\{key:([\s\S]+?)\}\}/g, (_, inner) => `<span class="aiw-code">${inner}</span>`)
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
    .replace(/\{\{(pivot|keep|key):([\s\S]+?)\}\}/g, '$2')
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
  return `<a class="aiw-card-link" href="${e(href)}"${langAttr}>${e(linkText)}${suffix}&nbsp;<span aria-hidden="true">→</span></a>`;
}

export function renderAiWorkflows(code, c) {
  const m = aiWorkflowsCopy(code);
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

  const pageNavItems = m.pageNav.items
    .map(item => `<li><a href="#${e(item.id)}">${e(item.label)}</a></li>`)
    .join('');

  const scenarioKeys = ['feature', 'bug', 'spec'];
  const scenarioButtons = scenarioKeys
    .map((key, index) => `<button type="button" class="aiw-pill-btn" data-prompt-scenario="${key}" aria-pressed="${index === 0 ? 'true' : 'false'}">${e(m.examples.scenarios[key].button)}</button>`)
    .join('');

  const scenarioPanels = scenarioKeys
    .map((key, index) => {
      const sc = m.examples.scenarios[key];
      const hiddenAttr = index === 0 ? '' : ' hidden';
      const chipsHtml = sc.chips
        .map(chip => `<span class="aiw-chip">${rich(chip.term, code, c)} <span>${e(chip.role)}</span></span>`)
        .join('');
      const outputBlocks = sc.promptBlocks
        .map(block => {
          if (Array.isArray(block)) {
            return `<ul>${block.map(li => `<li>${rich(li, code, c)}</li>`).join('')}</ul>`;
          }
          return `<p>${rich(block, code, c)}</p>`;
        })
        .join('');
      return `<div class="aiw-demo-grid" data-prompt-panel="${key}"${hiddenAttr}>
              <div class="aiw-demo-pane">
                <div class="aiw-pane-head">
                  <p class="aiw-pane-label">${e(sc.rawLabel)}</p>
                  <span class="aiw-pane-meta">${e(sc.rawMeta)}</span>
                </div>
                <p class="aiw-spoken-quote">${rich(sc.rawQuote, code, c)}</p>
                <div class="aiw-chips" aria-label="${e(m.examples.chipsAria)}">${chipsHtml}</div>
              </div>
              <div class="aiw-demo-pane aiw-demo-pane-out">
                <div class="aiw-pane-head">
                  <p class="aiw-pane-label">${e(sc.outLabel)}</p>
                  <span class="aiw-pane-meta">${e(sc.outMeta)}</span>
                </div>
                <div class="aiw-prompt-box">${outputBlocks}</div>
                <div class="aiw-demo-notes">
                  <p class="aiw-demo-note">${rich(sc.changedNote, code, c)}</p>
                  <p class="aiw-demo-note">${rich(sc.checkNote, code, c)}</p>
                </div>
              </div>
            </div>`;
    })
    .join('');

  const workflowCards = m.workflow.cards
    .map(card => `<article class="aiw-card"><p class="aiw-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p>${renderCardLink(card.linkText, card.linkHref, code, c)}</article>`)
    .join('');

  const constraintCards = m.constraints.cards
    .map(card => `<article class="aiw-card"><p class="aiw-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p>${renderCardLink(card.linkText, card.linkHref, code, c)}</article>`)
    .join('');

  const engineItems = m.engines.items
    .map(item => `<article class="aiw-engine-item"><p class="aiw-card-tag">${e(item.tag)}</p><h3>${e(item.title)}</h3><p>${rich(item.body, code, c)}</p>${item.linkHref ? renderCardLink(item.linkText, item.linkHref, code, c) : ''}</article>`)
    .join('');

  const tableRows = m.compare.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.typing, code, c)}</td><td>${rich(row.rawOs, code, c)}</td><td>${rich(row.meerkatta, code, c)}</td></tr>`)
    .join('');

  const faqItems = m.faq.items
    .map(item => `<details class="aiw-faq-item"><summary>${e(item.question)}</summary><p>${rich(item.answer, code, c)}</p></details>`)
    .join('');

  const relatedLinks = m.cta.relatedLinks
    .map(item => {
      const {href, englishOnly} = resolveInternalHref(item.href, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a class="aiw-text-link" href="${e(href)}"${langAttr}>${e(item.label)}${suffix}</a>`;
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
  <link rel="stylesheet" href="/assets/use-cases/ai-workflows.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="aiw-page">
  ${navigation(code, c)}

  <main>
    <section class="aiw-hero">
      <div class="aiw-inner">
        <div class="aiw-hero-copy">
          <p class="eyebrow">${e(m.hero.eyebrow)}</p>
          <h1>${e(m.hero.title)}</h1>
          <p class="aiw-hero-lead">${rich(m.hero.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.hero.primaryCta)}</a>
            <a class="btn-secondary" href="${appStore}">${e(m.hero.secondaryCta)}</a>
          </div>
          <p class="aiw-trial-note">${rich(m.hero.trialNote, code, c)}</p>

          <div class="aiw-summary" aria-label="${e(m.hero.summaryAria)}">
            <p class="aiw-summary-label">${e(m.hero.summaryLabel)}</p>
            <ul>${summaryItems}</ul>
          </div>
        </div>
      </div>
    </section>

    <nav class="page-nav" data-page-nav aria-label="${e(m.pageNav.ariaLabel)}">
      <div class="page-nav-inner">
        <span class="page-nav-label" aria-hidden="true">${e(m.pageNav.label)}</span>
        <ol class="page-nav-list">${pageNavItems}</ol>
      </div>
    </nav>

    <section class="aiw-section" id="examples">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.examples.eyebrow)}</p>
          <h2>${e(m.examples.title)}</h2>
          <p>${rich(m.examples.lead, code, c)}</p>
        </div>

        <div class="aiw-demo" data-prompt-demo data-prompt-default="feature">
          <div class="aiw-demo-toolbar">
            <div class="aiw-demo-group" role="group" aria-label="${e(m.examples.scenarioGroupAria)}">
              <span class="aiw-demo-group-label">${e(m.examples.scenarioGroupLabel)}</span>
              ${scenarioButtons}
            </div>
          </div>

          <div aria-live="polite">
            ${scenarioPanels}
          </div>

          <p class="aiw-disclosure">${e(m.examples.disclosure)}</p>
        </div>
      </div>
    </section>

    <section class="aiw-section aiw-section-surface" id="workflow">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.workflow.eyebrow)}</p>
          <h2>${e(m.workflow.title)}</h2>
          <p>${rich(m.workflow.lead, code, c)}</p>
        </div>

        <div class="aiw-grid-3">${workflowCards}</div>

        <div class="aiw-callout">
          <p>${rich(m.workflow.callout, code, c)}</p>
        </div>
      </div>
    </section>

    <section class="aiw-section" id="constraints">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.constraints.eyebrow)}</p>
          <h2>${e(m.constraints.title)}</h2>
          <p>${rich(m.constraints.lead, code, c)}</p>
        </div>

        <div class="aiw-grid-3">${constraintCards}</div>
      </div>
    </section>

    <section class="aiw-section aiw-section-surface" id="engines">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.engines.eyebrow)}</p>
          <h2>${e(m.engines.title)}</h2>
          <p>${rich(m.engines.lead, code, c)}</p>
        </div>

        <div class="aiw-split">
          <div class="aiw-engine-list">${engineItems}</div>

          <figure class="aiw-media">
            <img src="/assets/field-notes/providers-and-keys.webp" width="1024" height="833" loading="lazy" alt="${e(m.engines.imageAlt)}">
            <figcaption>${rich(m.engines.imageCaption, code, c)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="aiw-section" id="compare">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.compare.eyebrow)}</p>
          <h2>${e(m.compare.title)}</h2>
          <p>${rich(m.compare.lead, code, c)}</p>
        </div>

        <div class="aiw-table-wrap">
          <table class="aiw-table">
            <thead>
              <tr>
                <th scope="col">${e(m.compare.colAspect)}</th>
                <th scope="col">${e(m.compare.colTyping)}</th>
                <th scope="col">${e(m.compare.colRawOs)}</th>
                <th scope="col">${e(m.compare.colMeerkatta)}</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="aiw-section aiw-section-surface" id="faq">
      <div class="aiw-inner">
        <div class="aiw-heading">
          <p class="eyebrow">${e(m.faq.eyebrow)}</p>
          <h2>${e(m.faq.title)}</h2>
        </div>

        <div class="aiw-faq-list">${faqItems}</div>
      </div>
    </section>

    <section class="aiw-section">
      <div class="aiw-inner">
        <div class="aiw-cta-card">
          <p class="eyebrow">${e(m.cta.eyebrow)}</p>
          <h2>${e(m.cta.title)}</h2>
          <p>${rich(m.cta.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.cta.primaryCta)}</a>
            <a class="btn-secondary" href="${pagePath(code, 'pricing')}">${e(m.cta.secondaryCta)}</a>
          </div>
          <p class="aiw-related-links">${e(m.cta.relatedLabel)} ${relatedLinks}</p>
        </div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'use-cases/custom-vocabulary';
const ohlalarmUrl = 'https://ohlalarm.com/?utm_source=meerkatta&utm_medium=referral&utm_campaign=voice_example&utm_content=custom_vocabulary';
const catalogPath = code => new URL(`./custom-vocabulary/${code}.json`, import.meta.url);

export function hasCustomVocabularyLocale(code) {
  return existsSync(catalogPath(code));
}

export function customVocabularyCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false, cls: 'cv-text-link'};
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
    return {href: pagePath(code, normalized) + suffixPart, englishOnly: false, cls: ''};
  }
  return {href: rawHref, englishOnly: code !== 'en' && Boolean(c), cls: ''};
}

function rich(text, code, c) {
  return e(text)
    .replace(/\{\{(term|miss|keep):([\s\S]+?)\}\}/g, (_, kind, inner) => `<span class="cv-mark-${kind}">${inner}</span>`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
      const {href, englishOnly, cls} = resolveInternalHref(target, code, c);
      const classAttr = cls ? ` class="${cls}"` : '';
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a${classAttr} href="${e(href)}"${langAttr}>${label}${suffix}</a>`;
    })
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function plain(text) {
  return text
    .replace(/\{\{(term|miss|keep):([\s\S]+?)\}\}/g, '$2')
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

export function renderCustomVocabulary(code, c) {
  const m = customVocabularyCopy(code);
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
          url: `${origin}/assets/field-notes/personal-voice.webp`,
          contentUrl: `${origin}/assets/field-notes/personal-voice.webp`,
          width: 2234,
          height: 704,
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

  const chipsHtml = m.preview.chips
    .map(chip => `<span class="cv-chip">${rich(chip.term, code, c)}${chip.hint ? ` <span>${e(chip.hint)}</span>` : ''}</span>`)
    .join('');

  const panelKeys = ['light-on', 'light-off', 'balanced-on', 'balanced-off', 'heavy-on', 'heavy-off'];
  const panelsHtml = panelKeys
    .map(key => {
      const panel = m.preview.panels[key];
      const hiddenAttr = key === 'balanced-on' ? '' : ' hidden';
      return `<div data-voice-panel="${key}"${hiddenAttr}><div class="cv-pane-head"><p class="cv-pane-label">${e(panel.label)}</p><span class="cv-pane-meta">${e(panel.meta)}</span></div><p class="cv-demo-quote">${rich(panel.quote, code, c)}</p><p class="cv-demo-note">${rich(panel.note, code, c)}</p></div>`;
    })
    .join('');

  const vocabCards = m.vocabulary.cards
    .map(card => `<article class="cv-card"><p class="cv-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p></article>`)
    .join('');

  const polishListItems = m.polishTone.polishCard.items
    .map(item => `<li>${rich(item, code, c)}</li>`)
    .join('');

  const fillerCards = m.fillers.cards
    .map(card => {
      const {href, englishOnly} = resolveInternalHref(card.linkHref, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<article class="cv-card"><p class="cv-card-tag">${e(card.tag)}</p><h3>${e(card.title)}</h3><p>${rich(card.body, code, c)}</p><a class="cv-card-link" href="${e(href)}"${langAttr}>${e(card.linkText)}${suffix}&nbsp;<span aria-hidden="true">→</span></a></article>`;
    })
    .join('');

  const tableRows = m.compare.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.os, code, c)}</td><td>${rich(row.generic, code, c)}</td><td>${rich(row.meerkatta, code, c)}</td></tr>`)
    .join('');

  const faqItems = m.faq.items
    .map(item => `<details class="cv-faq-item"><summary>${e(item.question)}</summary><p>${rich(item.answer, code, c)}</p></details>`)
    .join('');

  const relatedLinks = m.cta.relatedLinks
    .map(item => {
      const {href, englishOnly} = resolveInternalHref(item.href, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a class="cv-text-link" href="${e(href)}"${langAttr}>${e(item.label)}${suffix}</a>`;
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
  <meta property="og:image" content="${origin}/assets/field-notes/personal-voice.webp">
  <meta property="og:image:width" content="2234">
  <meta property="og:image:height" content="704">
  <meta property="og:image:alt" content="${e(m.meta.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@qianhuang">
  <meta name="twitter:title" content="${e(m.meta.title)}">
  <meta name="twitter:description" content="${e(m.meta.description)}">
  <meta name="twitter:image" content="${origin}/assets/field-notes/personal-voice.webp">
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
  <link rel="stylesheet" href="/assets/use-cases/custom-vocabulary.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body class="cv-page">
  ${navigation(code, c)}

  <main>
    <section class="cv-hero">
      <div class="cv-inner">
        <div class="cv-hero-copy">
          <p class="eyebrow">${e(m.hero.eyebrow)}</p>
          <h1>${e(m.hero.title)}</h1>
          <p class="cv-hero-lead">${rich(m.hero.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.hero.primaryCta)}</a>
            <a class="btn-secondary" href="${appStore}">${e(m.hero.secondaryCta)}</a>
          </div>
          <p class="cv-trial-note">${rich(m.hero.trialNote, code, c)}</p>

          <div class="cv-summary" aria-label="${e(m.hero.summaryAria)}">
            <p class="cv-summary-label">${e(m.hero.summaryLabel)}</p>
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

    <section class="cv-section" id="preview">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.preview.eyebrow)}</p>
          <h2>${e(m.preview.title)}</h2>
          <p>${rich(m.preview.lead, code, c)}</p>
        </div>

        <div class="cv-demo" data-voice-demo data-voice-default-level="balanced" data-voice-default-vocab="on">
          <div class="cv-demo-toolbar">
            <div class="cv-demo-group" role="group" aria-label="${e(m.preview.polishGroupAria)}">
              <span class="cv-demo-group-label">${e(m.preview.polishGroupLabel)}</span>
              <button type="button" class="cv-pill-btn" data-voice-level="light" aria-pressed="false">${e(m.preview.levelLight)}</button>
              <button type="button" class="cv-pill-btn" data-voice-level="balanced" aria-pressed="true">${e(m.preview.levelBalanced)}</button>
              <button type="button" class="cv-pill-btn" data-voice-level="heavy" aria-pressed="false">${e(m.preview.levelHeavy)}</button>
            </div>
            <div class="cv-demo-group">
              <button
                type="button"
                class="cv-pill-btn cv-vocab-toggle"
                data-voice-vocab-toggle
                data-label-on="${e(m.preview.vocabOnLabel)}"
                data-label-off="${e(m.preview.vocabOffLabel)}"
                aria-pressed="true"
              >${e(m.preview.vocabOnLabel)}</button>
            </div>
          </div>

          <div class="cv-demo-grid">
            <div class="cv-demo-pane">
              <div class="cv-pane-head">
                <p class="cv-pane-label">${e(m.preview.rawLabel)}</p>
                <span class="cv-pane-meta">${e(m.preview.rawMeta)}</span>
              </div>
              <p class="cv-demo-quote">${e(m.preview.rawQuote)}</p>
              <div class="cv-chips" aria-label="${e(m.preview.chipsAria)}">${chipsHtml}</div>
            </div>

            <div class="cv-demo-pane cv-demo-pane-out" aria-live="polite">
              ${panelsHtml}
            </div>
          </div>

          <p class="cv-disclosure">${e(m.preview.disclosure)}</p>
        </div>
      </div>
    </section>

    <section class="cv-section cv-section-surface" id="vocabulary">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.vocabulary.eyebrow)}</p>
          <h2>${e(m.vocabulary.title)}</h2>
          <p>${rich(m.vocabulary.lead, code, c)}</p>
        </div>

        <div class="cv-grid-3">${vocabCards}</div>

        <div class="cv-callout">
          <p>${rich(m.vocabulary.callout, code, c)}</p>
        </div>
      </div>
    </section>

    <section class="cv-section" id="polish-tone">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.polishTone.eyebrow)}</p>
          <h2>${e(m.polishTone.title)}</h2>
          <p>${rich(m.polishTone.lead, code, c)}</p>
        </div>

        <figure class="cv-banner">
          <img src="/assets/field-notes/personal-voice.webp" width="2234" height="704" loading="lazy" alt="${e(m.polishTone.bannerAlt)}">
          <figcaption>${e(m.polishTone.bannerCaption)}</figcaption>
        </figure>

        <div class="cv-grid-3">
          <article class="cv-card">
            <p class="cv-card-tag">${e(m.polishTone.polishCard.tag)}</p>
            <h3>${e(m.polishTone.polishCard.title)}</h3>
            <ul>${polishListItems}</ul>
          </article>

          <article class="cv-card">
            <p class="cv-card-tag">${e(m.polishTone.toneCard.tag)}</p>
            <h3>${e(m.polishTone.toneCard.title)}</h3>
            <p>${rich(m.polishTone.toneCard.body, code, c)}</p>
          </article>

          <article class="cv-card">
            <p class="cv-card-tag">${e(m.polishTone.sampleCard.tag)}</p>
            <h3>${e(m.polishTone.sampleCard.title)}</h3>
            <p>${rich(m.polishTone.sampleCard.body, code, c)}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="cv-section cv-section-surface" id="fillers">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.fillers.eyebrow)}</p>
          <h2>${e(m.fillers.title)}</h2>
          <p>${rich(m.fillers.lead, code, c)}</p>
        </div>

        <div class="cv-grid-2">${fillerCards}</div>
      </div>
    </section>

    <section class="cv-section" id="compare">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.compare.eyebrow)}</p>
          <h2>${e(m.compare.title)}</h2>
          <p>${rich(m.compare.lead, code, c)}</p>
        </div>

        <div class="cv-table-wrap">
          <table class="cv-table">
            <thead>
              <tr>
                <th scope="col">${e(m.compare.colCapability)}</th>
                <th scope="col">${e(m.compare.colOs)}</th>
                <th scope="col">${e(m.compare.colGeneric)}</th>
                <th scope="col">${e(m.compare.colMeerkatta)}</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="cv-section cv-section-surface" id="faq">
      <div class="cv-inner">
        <div class="cv-heading">
          <p class="eyebrow">${e(m.faq.eyebrow)}</p>
          <h2>${e(m.faq.title)}</h2>
        </div>

        <div class="cv-faq-list">${faqItems}</div>
      </div>
    </section>

    <section class="cv-section">
      <div class="cv-inner">
        <div class="cv-cta-card">
          <p class="eyebrow">${e(m.cta.eyebrow)}</p>
          <h2>${e(m.cta.title)}</h2>
          <p>${rich(m.cta.lead, code, c)}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="${macDownload}">${e(m.cta.primaryCta)}</a>
            <a class="btn-secondary" href="${pagePath(code, 'welcome')}#voice">${e(m.cta.secondaryCta)}</a>
          </div>
          <p class="cv-related-links">${e(m.cta.relatedLabel)} ${relatedLinks}</p>
        </div>
      </div>
    </section>
  </main>

  ${footer(code, c)}

  <script type="module" src="/main.js"></script>
</body>
</html>`;
}

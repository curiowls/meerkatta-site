import {existsSync, readFileSync} from 'node:fs';
import {appStore, escapeHtml as e, macDownload, openGraphLocales, origin, pagePath, pages} from '../config.mjs';

const pageSlug = 'journal/dictation-with-your-own-api-key';
const catalogPath = code => new URL(`./dictation-with-your-own-api-key/${code}.json`, import.meta.url);

export function hasByokGuideLocale(code) {
  return existsSync(catalogPath(code));
}

export function byokGuideCopy(code) {
  return JSON.parse(readFileSync(catalogPath(code), 'utf8'));
}

function resolveInternalHref(rawHref, code, c) {
  if (rawHref === 'appStore') return {href: appStore, englishOnly: false};
  if (rawHref === 'macDownload') return {href: macDownload, englishOnly: false};
  if (rawHref === 'pricing') return {href: pagePath(code, 'pricing'), englishOnly: false};
  if (rawHref === 'welcome') return {href: pagePath(code, 'welcome'), englishOnly: false};
  if (rawHref === 'help') return {href: pagePath(code, 'help'), englishOnly: false};
  if (/^https?:\/\//.test(rawHref)) return {href: rawHref, englishOnly: false};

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
  return e(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
      const {href, englishOnly} = resolveInternalHref(target, code, c);
      const langAttr = englishOnly ? ' hreflang="en"' : '';
      const suffix = englishOnly ? ` (${e(c.common.english)})` : '';
      return `<a href="${e(href)}"${langAttr}>${label}${suffix}</a>`;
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

export function renderByokGuide(code, c) {
  const m = byokGuideCopy(code);
  const url = origin + pagePath(code, pageSlug);
  const homeUrl = origin + pagePath(code);
  const journalUrl = `${origin}/journal/`;
  const localizedAttr = code === 'en' ? '' : ' data-localized';
  const backLink = code === 'en'
    ? `<a href="/journal/">${e(m.meta.breadcrumbJournal)}</a>`
    : `<a href="/journal/" hreflang="en">${e(m.meta.breadcrumbJournal)} (${e(c.common.english)})</a>`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: m.hero.title,
        description: m.meta.description,
        datePublished: '2026-11-26',
        mainEntityOfPage: url,
        url,
        inLanguage: code,
        image: `${origin}/assets/field-notes/providers-and-keys.webp`,
        publisher: {
          '@id': `${origin}/#organization`,
          '@type': 'Organization',
          name: 'MeerKatta',
          url: `${origin}/`,
        },
        isPartOf: {
          '@type': 'Blog',
          '@id': `${origin}/journal/#blog`,
          name: m.schema.blogName,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: m.meta.breadcrumbHome, item: homeUrl},
          {'@type': 'ListItem', position: 2, name: m.meta.breadcrumbJournal, item: journalUrl},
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

  const shortAnswerParagraphs = m.shortAnswer.paragraphs
    .map(p => `<p>${rich(p, code, c)}</p>`)
    .join('');

  const pathItems = m.stages.steps
    .map((step, index) => {
      const detail = index === 0
        ? `<div class="path-detail"><img src="/assets/meerkat-widget.png" width="36" height="36" alt="MeerKatta"><p>${rich(step.summary, code, c)}<small>${rich(step.detail, code, c)}</small></p></div>`
        : `<p>${rich(step.summary, code, c)}<small>${rich(step.detail, code, c)}</small></p>`;
      return `<li><h3>${e(step.title)}</h3>${detail}</li>`;
    })
    .join('');

  const stagesAfterParagraphs = m.stages.afterParagraphs
    .map(p => `<p>${rich(p, code, c)}</p>`)
    .join('');

  const costRows = m.costSplit.rows
    .map(row => `<tr><th scope="row">${e(row.label)}</th><td>${rich(row.byok, code, c)}</td><td>${rich(row.managed, code, c)}</td></tr>`)
    .join('');

  const costAfterParagraphs = m.costSplit.afterParagraphs
    .map(p => `<p>${rich(p, code, c)}</p>`)
    .join('');

  const privacyBullets = m.privacy.bullets
    .map(item => `<li>${rich(item, code, c)}</li>`)
    .join('');

  const byokBullets = m.choice.byokItems.map(item => `<li>${rich(item, code, c)}</li>`).join('');
  const managedBullets = m.choice.managedItems.map(item => `<li>${rich(item, code, c)}</li>`).join('');

  const faqItems = m.faq.items
    .map(item => `<details><summary>${e(item.question)}</summary><p>${rich(item.answer, code, c)}</p></details>`)
    .join('');

  const relatedTarget = resolveInternalHref(m.related.titleHref, code, c);
  const relatedLangAttr = relatedTarget.englishOnly ? ' hreflang="en"' : '';
  const relatedSuffix = relatedTarget.englishOnly ? ` (${e(c.common.english)})` : '';

  return `<!doctype html>
<html lang="${code}"${localizedAttr}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(m.meta.title)}</title>
  <meta name="description" content="${e(m.meta.description)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="MeerKatta">
  <meta property="og:locale" content="${openGraphLocales[code]}">
  <meta property="og:title" content="${e(m.meta.title)}">
  <meta property="og:description" content="${e(m.meta.description)}">
  <meta property="og:url" content="${url}">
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
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/assets/field-notes/field-note.css">
  <link rel="stylesheet" href="/assets/field-notes/dictation-with-your-own-api-key.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body>
  ${navigation(code, c)}

  <main class="journal-article field-note">
    ${backLink}
    <p class="note-label">${e(m.hero.dateLabel)}</p>
    <p class="eyebrow">${e(m.hero.eyebrow)}</p>
    <h1>${e(m.hero.title)}</h1>
    <p class="journal-lede">${rich(m.hero.lede, code, c)}</p>

    <aside class="note-evidence" aria-labelledby="short-answer">
      <p class="note-label">${e(m.shortAnswer.label)}</p>
      <h2 id="short-answer">${e(m.shortAnswer.title)}</h2>
      ${shortAnswerParagraphs}
      <p class="note-limit">${rich(m.shortAnswer.limit, code, c)}</p>
    </aside>

    <p>${rich(m.intro, code, c)}</p>

    <section aria-labelledby="stages">
      <h2 id="stages">${e(m.stages.title)}</h2>
      <p>${rich(m.stages.lead, code, c)}</p>
      <ol class="ai-path" aria-label="${e(m.stages.listAria)}">
        ${pathItems}
      </ol>
      <figure class="note-feature byok-screenshot">
        <a href="/assets/field-notes/providers-and-keys.webp" aria-label="${e(m.stages.imageAria)}">
          <img src="/assets/field-notes/providers-and-keys.webp" width="1024" height="833" alt="${e(m.stages.imageAlt)}" loading="lazy" decoding="async">
        </a>
        <figcaption>${rich(m.stages.imageCaption, code, c)}</figcaption>
      </figure>
      ${stagesAfterParagraphs}
    </section>

    <section aria-labelledby="cost-split">
      <h2 id="cost-split">${e(m.costSplit.title)}</h2>
      <p>${rich(m.costSplit.lead, code, c)}</p>
      <div class="byok-table-wrap">
        <table class="byok-table">
          <thead>
            <tr>
              <th scope="col">${e(m.costSplit.colPoint)}</th>
              <th scope="col">${e(m.costSplit.colByok)}</th>
              <th scope="col">${e(m.costSplit.colManaged)}</th>
            </tr>
          </thead>
          <tbody>
            ${costRows}
          </tbody>
        </table>
      </div>
      ${costAfterParagraphs}
    </section>

    <section aria-labelledby="privacy">
      <h2 id="privacy">${e(m.privacy.title)}</h2>
      <p>${rich(m.privacy.lead, code, c)}</p>
      <p>${rich(m.privacy.sublead, code, c)}</p>
      <ul>${privacyBullets}</ul>
    </section>

    <section aria-labelledby="choice">
      <h2 id="choice">${e(m.choice.title)}</h2>
      <div class="ai-choices">
        <div>
          <h3>${e(m.choice.byokHeading)}</h3>
          <ul>${byokBullets}</ul>
        </div>
        <div>
          <h3>${e(m.choice.managedHeading)}</h3>
          <ul>${managedBullets}</ul>
        </div>
      </div>
      <p>${rich(m.choice.checkFirst, code, c)}</p>
      <p class="note-trial">${rich(m.choice.platformNote, code, c)}</p>
    </section>

    <section aria-labelledby="faq-title">
      <h2 id="faq-title">${e(m.faq.title)}</h2>
      <div class="byok-faq">${faqItems}</div>
    </section>

    <section class="note-try" aria-labelledby="try">
      <p class="note-label">${e(m.tryCta.label)}</p>
      <h2 id="try">${e(m.tryCta.title)}</h2>
      <p>${rich(m.tryCta.body, code, c)}</p>
      <div class="note-downloads">
        <a class="btn-primary" href="${macDownload}">${e(m.tryCta.primaryCta)}</a>
        <a class="btn-secondary" href="${pagePath(code, 'pricing')}">${e(m.tryCta.pricingCta)}</a>
        <a class="btn-secondary" href="${appStore}">${e(m.tryCta.iosCta)}</a>
      </div>
      <p class="note-trial">${rich(m.tryCta.trialNote, code, c)}</p>
    </section>

    <aside class="note-related" aria-labelledby="related">
      <p class="note-label">${e(m.related.label)}</p>
      <h2 id="related"><a href="${e(relatedTarget.href)}"${relatedLangAttr}>${e(m.related.title)}${relatedSuffix}</a></h2>
      <p>${rich(m.related.body, code, c)}</p>
    </aside>
  </main>

  ${footer(code, c)}
</body>
</html>`;
}

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const toolId = 'ai-answer-visibility-tracker';
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', `${toolId}-locales.json`), 'utf8'));
const template = fs.readFileSync(path.join(root, 'tools', 'local-tools', toolId, 'template.html'), 'utf8');
const outputDir = path.join(root, 'tools', 'local-tools', toolId);
const baseUrl = 'https://www.pratix.io';
const slugs = {
  en: 'ai-answer-visibility-tracker', tr: 'yapay-zeka-yanit-gorunurluk-takip', de: 'ki-antwort-sichtbarkeit-tracker',
  fr: 'suivi-visibilite-reponses-ia', es: 'rastreador-visibilidad-respuestas-ia', it: 'monitor-visibilita-risposte-ia',
  nl: 'ai-antwoord-zichtbaarheid-tracker', sv: 'ai-svar-varumarkessynlighet', da: 'ai-svar-brand-synlighed',
  no: 'ai-svar-merkevaresynlighet', fi: 'tekoalyvastausten-nakyvyysseuranta', zh: 'ai-daan-anjiankangzong',
  pt: 'rastreador-visibilidade-respostas-ia',
};
const languageNames = {
  en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano',
  nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', zh: '中文', pt: 'Português',
};
const requiredKeys = [
  'pageTitle', 'metaDescription', 'heroKicker', 'heroTitle', 'heroDesc', 'formTitle', 'dateLabel',
  'manualOnlyNote', 'clearAll', 'noMatches', 'badgeMentioned', 'badgeNotMentioned', 'badgeCited',
  'badgeNoCitation', 'brandLabel', 'promptLabel', 'platformLabel', 'platformChatGPT', 'platformGemini',
  'platformPerplexity', 'platformClaude', 'platformOther', 'answerLabel', 'answerHint', 'mentionLabel',
  'citationLabel', 'citationUrlLabel', 'notesLabel', 'saveSnapshot', 'copyPrompt', 'clearForm', 'exportCsv',
  'searchLabel', 'searchPlaceholder', 'overviewTitle', 'totalLabel', 'mentionRateLabel', 'citationCountLabel',
  'emptyTitle', 'emptyBody', 'snapshotLimit', 'privacyBanner', 'statusSaved', 'statusCopied', 'statusExported',
  'statusDeleted', 'statusCleared', 'statusNeedFields', 'statusStorageError', 'statusLimit', 'deleteOne',
  'confirmClear', 'howTitle', 'howBody', 'privacyTitle', 'privacyBody', 'limitsTitle', 'limitsBody',
  'faqTitle', 'faqQ1', 'faqA1', 'faqQ2', 'faqA2', 'faqQ3', 'faqA3', 'faqQ4', 'faqA4', 'faqQ5', 'faqA5',
  'adLabel', 'footer',
];

function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function scriptJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}
function faqSchema(copy) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5].map(i => ({
      '@type': 'Question', name: copy[`faqQ${i}`],
      acceptedAnswer: { '@type': 'Answer', text: copy[`faqA${i}`] },
    })),
  };
}
function pageFor(language) {
  const copy = data.locales[language];
  if (!copy) throw new Error(`Missing locale data: ${language}`);
  for (const key of requiredKeys) {
    if (typeof copy[key] !== 'string' || !copy[key].trim()) throw new Error(`Missing ${key} for ${language}`);
  }
  const route = `${baseUrl}/${language}/${slugs[language]}`;
  const alternates = Object.entries(slugs).map(([lang, slug]) =>
    `<link rel="alternate" hreflang="${lang}" href="${baseUrl}/${lang}/${slug}">`).join('\n  ')
    + `\n  <link rel="alternate" hreflang="x-default" href="${baseUrl}/en/${slugs.en}">`;
  const appSchema = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: copy.heroTitle,
    description: copy.metaDescription, url: route, applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'Pratix.io', url: `${baseUrl}/` },
  };
  const faqBlocks = [1, 2, 3, 4, 5].map(i =>
    `<details><summary>${escapeHtml(copy[`faqQ${i}`])}</summary><p>${escapeHtml(copy[`faqA${i}`])}</p></details>`).join('\n      ');
  const values = {
    LANG: language, SEO_TITLE: copy.pageTitle, SEO_DESC: copy.metaDescription, CANONICAL: route, ALT_LINKS: alternates,
    APP_SCHEMA: `<script type="application/ld+json" data-seo-jsonld="true">${scriptJson(appSchema)}</script>`,
    FAQ_SCHEMA: `<script type="application/ld+json" data-faq-jsonld="true">${scriptJson(faqSchema(copy))}</script>`,
    SITE_LANGUAGE_OPTIONS: Object.entries(languageNames).map(([code, label]) =>
      `<option value="${code}"${code === language ? ' selected' : ''}>${escapeHtml(label)} (${code.toUpperCase()})</option>`).join(''),
    FAQ_BLOCKS: faqBlocks, COPY_JSON: scriptJson(copy),
    HERO_KICKER: copy.heroKicker, HERO_TITLE: copy.heroTitle, HERO_DESC: copy.heroDesc,
    FORM_TITLE: copy.formTitle, DATE_LABEL: copy.dateLabel, MANUAL_ONLY_NOTE: copy.manualOnlyNote,
    CLEAR_ALL: copy.clearAll, BRAND_LABEL: copy.brandLabel, PROMPT_LABEL: copy.promptLabel,
    PLATFORM_LABEL: copy.platformLabel, PLATFORM_OTHER: copy.platformOther, ANSWER_LABEL: copy.answerLabel,
    ANSWER_HINT: copy.answerHint, CITATION_URL_LABEL: copy.citationUrlLabel, MENTION_LABEL: copy.mentionLabel,
    CITATION_LABEL: copy.citationLabel, NOTES_LABEL: copy.notesLabel, SAVE_SNAPSHOT: copy.saveSnapshot,
    COPY_PROMPT: copy.copyPrompt, CLEAR_FORM: copy.clearForm, EXPORT_CSV: copy.exportCsv,
    SEARCH_LABEL: copy.searchLabel, SEARCH_PLACEHOLDER: copy.searchPlaceholder, OVERVIEW_TITLE: copy.overviewTitle,
    TOTAL_LABEL: copy.totalLabel, MENTION_RATE_LABEL: copy.mentionRateLabel,
    CITATION_COUNT_LABEL: copy.citationCountLabel, EMPTY_BODY: copy.emptyBody, SNAPSHOT_LIMIT: copy.snapshotLimit,
    PRIVACY_BANNER: copy.privacyBanner, HOW_TITLE: copy.howTitle, HOW_BODY: copy.howBody,
    PRIVACY_TITLE: copy.privacyTitle, PRIVACY_BODY: copy.privacyBody, LIMITS_TITLE: copy.limitsTitle,
    LIMITS_BODY: copy.limitsBody, FAQ_TITLE: copy.faqTitle, FOOTER: copy.footer, AD_LABEL: copy.adLabel,
    ALL_TOOLS: ({ en: 'All tools', tr: 'Tüm araçlar', de: 'Alle Tools', fr: 'Tous les outils', es: 'Todas las herramientas', it: 'Tutti gli strumenti', nl: 'Alle tools', sv: 'Alla verktyg', da: 'Alle værktøjer', no: 'Alle verktøy', fi: 'Kaikki työkalut', zh: '所有工具', pt: 'Todas as ferramentas' })[language],
    LANGUAGE_LABEL: ({ en: 'Language', tr: 'Dil', de: 'Sprache', fr: 'Langue', es: 'Idioma', it: 'Lingua', nl: 'Taal', sv: 'Språk', da: 'Sprog', no: 'Språk', fi: 'Kieli', zh: '语言', pt: 'Idioma' })[language],
  };
  let html = template;
  const raw = new Set(['ALT_LINKS', 'APP_SCHEMA', 'FAQ_SCHEMA', 'SITE_LANGUAGE_OPTIONS', 'FAQ_BLOCKS', 'COPY_JSON']);
  for (const [key, value] of Object.entries(values)) html = html.replaceAll(`__${key}__`, raw.has(key) ? String(value) : escapeHtml(value));
  const unresolved = html.match(/__[A-Z][A-Z0-9_]*__/g);
  if (unresolved) throw new Error(`Unresolved template tokens for ${language}: ${[...new Set(unresolved)].join(', ')}`);
  return html;
}

if (JSON.stringify(data.languages) !== JSON.stringify(Object.keys(slugs))) throw new Error('Language list and localized slug map differ or are out of order.');
const expectedKeys = Object.keys(data.locales.en).sort();
for (const language of data.languages) {
  if (JSON.stringify(Object.keys(data.locales[language]).sort()) !== JSON.stringify(expectedKeys)) throw new Error(`Locale keys differ for ${language}`);
  fs.writeFileSync(path.join(outputDir, `${language}.html`), pageFor(language));
}
console.log(`Generated ${data.languages.length} localized pages for ${toolId}.`);

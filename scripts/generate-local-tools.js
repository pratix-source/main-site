// Generates one SEO-complete HTML page per language for every tool in local-tool-registry.
// Copy lives in data/<toolId>-locales.json, markup in tools/local-tools/<toolId>/template.html.
const fs = require('node:fs');
const path = require('node:path');
const { TOOLS } = require('./local-tool-registry');
const { loadFees, toMarketList } = require('./lib/marketplace-fees');

const root = path.resolve(__dirname, '..');
const LANGUAGES = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const LANGUAGE_NAMES = {
  en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano',
  nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', zh: '中文', pt: 'Português',
};
const BASE_URL = 'https://www.pratix.io';
const RAW_TOKENS = new Set(['ALT_LINKS', 'CANONICAL', 'MARKETS_JSON', 'APP_SCHEMA', 'FAQ_SCHEMA', 'SITE_LANGUAGE_OPTIONS', 'FAQ_BLOCKS', 'COPY_JSON', 'ROUTES_JSON', 'TOOL_ID']);
const FAQ_COUNT = 5;

const escapeHtml = value => String(value ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const scriptJson = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
const tokenName = key => key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();

function loadTool(tool) {
  const dataPath = path.join(root, 'data', `${tool.id}-locales.json`);
  const templatePath = path.join(root, 'tools', 'local-tools', tool.id, 'template.html');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const template = fs.readFileSync(templatePath, 'utf8');
  validateTool(tool, data);
  return { data, template };
}

function validateTool(tool, data) {
  if (JSON.stringify(data.languages) !== JSON.stringify(LANGUAGES)) throw new Error(`${tool.id}: language list must match the 13 Pratix languages`);
  if (JSON.stringify(Object.keys(data.locales)) !== JSON.stringify(LANGUAGES)) throw new Error(`${tool.id}: locale object must cover all 13 languages in order`);
  const keys = Object.keys(data.locales.en);
  for (const language of LANGUAGES) {
    const copy = data.locales[language];
    if (!copy) throw new Error(`${tool.id}: missing locale ${language}`);
    if (JSON.stringify(Object.keys(copy)) !== JSON.stringify(keys)) throw new Error(`${tool.id}: locale keys differ for ${language}`);
    for (const [key, value] of Object.entries(copy)) {
      if (typeof value !== 'string' || !value.trim()) throw new Error(`${tool.id}: ${language}.${key} must be a non-empty string`);
      if (/\bundefined\b|__[A-Z][A-Z0-9_]*__/.test(value)) throw new Error(`${tool.id}: ${language}.${key} contains unresolved text`);
    }
  }
}

function faqSchema(copy) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: Array.from({ length: FAQ_COUNT }, (_item, index) => index + 1).map(i => ({
      '@type': 'Question', name: copy[`faqQ${i}`],
      acceptedAnswer: { '@type': 'Answer', text: copy[`faqA${i}`] },
    })),
  };
}

function appSchema(tool, copy, language, route) {
  return {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: copy.heroTitle, description: copy.metaDescription, url: route,
    applicationCategory: tool.appCategory || 'UtilitiesApplication', operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript. Requires HTML5.', inLanguage: language,
    isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'Pratix.io', url: `${BASE_URL}/` },
  };
}

function pageFor(tool, template, copy, language, fees) {
  const route = `${BASE_URL}/${language}/${tool.slugs[language]}`;
  const alternates = [
    ...LANGUAGES.map(lang => `<link rel="alternate" hreflang="${lang}" href="${BASE_URL}/${lang}/${tool.slugs[lang]}">`),
    `<link rel="alternate" hreflang="x-default" href="${BASE_URL}/en/${tool.slugs.en}">`,
  ].join('\n  ');
  const values = Object.fromEntries(Object.keys(copy).map(key => [tokenName(key), copy[key]]));
  Object.assign(values, {
    ALT_LINKS: alternates,
    CANONICAL: route,
    MARKETS_JSON: scriptJson(toMarketList(fees)),
    RATES_UPDATED: String(copy.ratesUpdated || '').replace('{date}', String(fees.updated || '')),
    APP_SCHEMA: `<script type="application/ld+json" data-seo-jsonld="true">${scriptJson(appSchema(tool, copy, language, route))}</script>`,
    FAQ_SCHEMA: `<script type="application/ld+json" data-faq-jsonld="true">${scriptJson(faqSchema(copy))}</script>`,
    SITE_LANGUAGE_OPTIONS: LANGUAGES.map(code =>
      `<option value="${code}"${code === language ? ' selected' : ''}>${escapeHtml(LANGUAGE_NAMES[code])} (${code.toUpperCase()})</option>`).join(''),
    FAQ_BLOCKS: Array.from({ length: FAQ_COUNT }, (_item, index) => index + 1)
      .map(i => `<details><summary>${escapeHtml(copy[`faqQ${i}`])}</summary><p>${escapeHtml(copy[`faqA${i}`])}</p></details>`).join('\n      '),
    COPY_JSON: scriptJson(copy),
    ROUTES_JSON: scriptJson(tool.slugs),
    TOOL_ID: tool.id,
  });
  let html = template.split('__LANG__').join(language);
  for (const [token, value] of Object.entries(values)) {
    // split/join instead of replaceAll: String.replaceAll expands `$`-patterns in the replacement
    // text (e.g. "$'", "$&"), which corrupted localized copy containing prices.
    html = html.split(`__${token}__`).join(RAW_TOKENS.has(token) ? String(value) : escapeHtml(value));
  }
  const unresolved = html.match(/__[A-Z][A-Z0-9_]*__/g);
  if (unresolved) throw new Error(`${tool.id}: unresolved template tokens for ${language}: ${[...new Set(unresolved)].join(', ')}`);
  return html;
}

function generate(tool) {
  const { data, template } = loadTool(tool);
  const fees = loadFees(root);
  const outputDir = path.join(root, 'tools', 'local-tools', tool.id);
  for (const language of LANGUAGES) {
    fs.writeFileSync(path.join(outputDir, `${language}.html`), pageFor(tool, template, data.locales[language], language, fees));
  }
  console.log(`Generated ${LANGUAGES.length} localized pages for ${tool.id} (${Object.keys(data.locales.en).length} strings each).`);
}

if (require.main === module) {
  for (const tool of TOOLS) generate(tool);
}

module.exports = { generate, loadTool, validateTool, LANGUAGES, FAQ_COUNT };

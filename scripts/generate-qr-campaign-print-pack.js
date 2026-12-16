const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const toolId = 'qr-campaign-print-pack';
const templatePath = path.join(root, 'tools', 'local-tools', toolId, 'template.html');
const localePath = path.join(root, 'data', `${toolId}-locales.json`);
const outputDir = path.join(root, 'tools', 'local-tools', toolId);
const localesData = JSON.parse(fs.readFileSync(localePath, 'utf8'));
const template = fs.readFileSync(templatePath, 'utf8');
const slugs = {
  en: 'bulk-qr-campaign-print-pack', tr: 'toplu-kampanya-qr-baski-paketi', de: 'qr-kampagnen-druckpaket',
  fr: 'kit-qr-campagne-impression', es: 'paquete-qr-campana-impresion', it: 'pacchetto-qr-campagna-stampa',
  nl: 'qr-campagne-printpakket', sv: 'qr-kampanj-tryckpaket', da: 'qr-kampagne-printpakke',
  no: 'qr-kampanje-utskriftspakke', fi: 'qr-kampanja-tulostuspaketti', zh: 'erwei-ma-yingxiao-yinshua-taozhuang',
  pt: 'pacote-qr-campanha-impressao',
};
const names = { en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', zh: '中文', pt: 'Português' };
const aux = {
  en: { inputLabel: 'Paste URLs or CSV', csvFileLabel: 'Upload CSV file', fgLabel: 'QR color', bgLabel: 'Background', allTools: 'All tools', languageLabel: 'Language', staticLabel: 'Static QR · no tracking' },
  tr: { inputLabel: 'URL veya CSV yapıştırın', csvFileLabel: 'CSV dosyası yükleyin', fgLabel: 'QR rengi', bgLabel: 'Arka plan', allTools: 'Tüm araçlar', languageLabel: 'Dil', staticLabel: 'Statik QR · izleme yok' },
  de: { inputLabel: 'URLs oder CSV einfügen', csvFileLabel: 'CSV-Datei hochladen', fgLabel: 'QR-Farbe', bgLabel: 'Hintergrund', allTools: 'Alle Tools', languageLabel: 'Sprache', staticLabel: 'Statischer QR · kein Tracking' },
  fr: { inputLabel: 'Coller des URL ou un CSV', csvFileLabel: 'Importer un fichier CSV', fgLabel: 'Couleur du QR', bgLabel: 'Arrière-plan', allTools: 'Tous les outils', languageLabel: 'Langue', staticLabel: 'QR statique · sans suivi' },
  es: { inputLabel: 'Pega URL o CSV', csvFileLabel: 'Subir archivo CSV', fgLabel: 'Color del QR', bgLabel: 'Fondo', allTools: 'Todas las herramientas', languageLabel: 'Idioma', staticLabel: 'QR estático · sin seguimiento' },
  it: { inputLabel: 'Incolla URL o CSV', csvFileLabel: 'Carica file CSV', fgLabel: 'Colore QR', bgLabel: 'Sfondo', allTools: 'Tutti gli strumenti', languageLabel: 'Lingua', staticLabel: 'QR statico · senza tracciamento' },
  nl: { inputLabel: 'Plak URL’s of CSV', csvFileLabel: 'CSV-bestand uploaden', fgLabel: 'QR-kleur', bgLabel: 'Achtergrond', allTools: 'Alle tools', languageLabel: 'Taal', staticLabel: 'Statische QR · geen tracking' },
  sv: { inputLabel: 'Klistra in URL:er eller CSV', csvFileLabel: 'Ladda upp CSV-fil', fgLabel: 'QR-färg', bgLabel: 'Bakgrund', allTools: 'Alla verktyg', languageLabel: 'Språk', staticLabel: 'Statisk QR · ingen spårning' },
  da: { inputLabel: 'Indsæt URL’er eller CSV', csvFileLabel: 'Upload CSV-fil', fgLabel: 'QR-farve', bgLabel: 'Baggrund', allTools: 'Alle værktøjer', languageLabel: 'Sprog', staticLabel: 'Statisk QR · ingen sporing' },
  no: { inputLabel: 'Lim inn URL-er eller CSV', csvFileLabel: 'Last opp CSV-fil', fgLabel: 'QR-farge', bgLabel: 'Bakgrunn', allTools: 'Alle verktøy', languageLabel: 'Språk', staticLabel: 'Statisk QR · ingen sporing' },
  fi: { inputLabel: 'Liitä URL-osoitteet tai CSV', csvFileLabel: 'Lataa CSV-tiedosto', fgLabel: 'QR-väri', bgLabel: 'Tausta', allTools: 'Kaikki työkalut', languageLabel: 'Kieli', staticLabel: 'Staattinen QR · ei seurantaa' },
  zh: { inputLabel: '粘贴网址或 CSV', csvFileLabel: '上传 CSV 文件', fgLabel: 'QR 颜色', bgLabel: '背景', allTools: '所有工具', languageLabel: '语言', staticLabel: '静态 QR · 无跟踪' },
  pt: { inputLabel: 'Cole URLs ou CSV', csvFileLabel: 'Carregar arquivo CSV', fgLabel: 'Cor do QR', bgLabel: 'Fundo', allTools: 'Todas as ferramentas', languageLabel: 'Idioma', staticLabel: 'QR estático · sem rastreamento' },
};

function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function scriptJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}
function faqSchema(copy) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5].map(i => ({ '@type': 'Question', name: copy[`faqQ${i}`], acceptedAnswer: { '@type': 'Answer', text: copy[`faqA${i}`] } })),
  };
}
function pageFor(language) {
  const copy = localesData.locales[language];
  if (!copy) throw new Error(`Missing locale data: ${language}`);
  const route = `https://www.pratix.io/${language}/${slugs[language]}`;
  const alternates = Object.entries(slugs).map(([lang, slug]) => `<link rel="alternate" hreflang="${lang}" href="https://www.pratix.io/${lang}/${slug}">`).join('\n  ')
    + `\n  <link rel="alternate" hreflang="x-default" href="https://www.pratix.io/en/${slugs.en}">`;
  const app = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: copy.heroTitle, description: copy.metaDescription, url: route, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: 'Pratix.io', url: 'https://www.pratix.io/' } };
  const faqBlocks = [1, 2, 3, 4, 5].map(i => `<details><summary>${escapeHtml(copy[`faqQ${i}`])}</summary><p>${escapeHtml(copy[`faqA${i}`])}</p></details>`).join('\n      ');
  const values = {
    LANG: language, SEO_TITLE: copy.pageTitle, SEO_DESC: copy.metaDescription, CANONICAL: route, ALT_LINKS: alternates,
    APP_SCHEMA: `<script type="application/ld+json" data-seo-jsonld="true">${scriptJson(app)}</script>`,
    FAQ_SCHEMA: `<script type="application/ld+json" data-faq-jsonld="true">${scriptJson(faqSchema(copy))}</script>`,
    LANGUAGE_OPTIONS: Object.entries(names).map(([code, label]) => `<option value="${code}"${code === language ? ' selected' : ''}>${label} (${code.toUpperCase()})</option>`).join(''),
    FAQ_BLOCKS: faqBlocks,
    COPY_JSON: scriptJson(copy),
    ROUTES_JSON: scriptJson(slugs),
    HERO_KICKER: copy.heroKicker, HERO_TITLE: copy.heroTitle, HERO_DESC: copy.heroDesc, FORM_TITLE: copy.formTitle,
    INPUT_LABEL: aux[language].inputLabel, CSV_FILE_LABEL: aux[language].csvFileLabel, CSV_HINT: copy.csvHint,
    UTM_TITLE: copy.utmTitle, UTM_SOURCE_LABEL: copy.utmSourceLabel, UTM_MEDIUM_LABEL: copy.utmMediumLabel,
    UTM_CAMPAIGN_LABEL: copy.utmCampaignLabel, UTM_CONTENT_LABEL: copy.utmContentLabel, UTM_TERM_LABEL: copy.utmTermLabel,
    FG_LABEL: aux[language].fgLabel, BG_LABEL: aux[language].bgLabel, BUTTON_BUILD: copy.buttonBuild, BUTTON_CLEAR: copy.buttonClear,
    BUTTON_ZIP: copy.buttonZip, BUTTON_PRINT: copy.buttonPrint, BUTTON_PNG: copy.buttonPng, RESULT_TITLE: copy.resultTitle,
    TOTAL_LABEL: copy.totalLabel, STATIC_LABEL: aux[language].staticLabel, EMPTY_STATE: copy.emptyState,
    PRIVACY_BANNER: copy.privacyBanner, PRIVACY_BODY: copy.privacyBody, HOW_TITLE: copy.howTitle, HOW_BODY: copy.howBody,
    FEATURE_TITLE: copy.featureTitle, FAQ_TITLE: copy.faqTitle, FOOTER: copy.footer, AD_LABEL: copy.adLabel,
    ALL_TOOLS: aux[language].allTools, LANGUAGE_LABEL: aux[language].languageLabel,
  };
  let html = template;
  const rawMarkup = new Set(['ALT_LINKS', 'APP_SCHEMA', 'FAQ_SCHEMA', 'LANGUAGE_OPTIONS', 'FAQ_BLOCKS', 'COPY_JSON', 'ROUTES_JSON']);
  for (const [key, value] of Object.entries(values)) {
    const safeValue = rawMarkup.has(key) ? String(value) : escapeHtml(value);
    html = html.replaceAll(`__${key}__`, safeValue);
  }
  const unresolved = html.match(/__[A-Z][A-Z0-9_]*__/g);
  if (unresolved) throw new Error(`Unresolved tokens for ${language}: ${[...new Set(unresolved)].join(', ')}`);
  return html;
}

for (const language of localesData.languages) {
  if (!slugs[language]) throw new Error(`Missing localized slug: ${language}`);
  fs.writeFileSync(path.join(outputDir, `${language}.html`), pageFor(language));
}
console.log(`Generated ${localesData.languages.length} localized pages for ${toolId}.`);

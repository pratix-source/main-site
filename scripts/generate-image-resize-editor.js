const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const toolId = 'image-resize-editor';
const languages = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const slugs = {
  en: 'image-resizer-editor', tr: 'resim-boyutlandirici-duzenleyici', de: 'bildgroessen-editor',
  fr: 'redimensionneur-editeur-image', es: 'redimensionador-editor-imagen', it: 'ridimensionatore-modifica-immagini',
  nl: 'afbeelding-formaat-editor', sv: 'bildstorlek-redigerare', da: 'billedstorrelse-editor',
  no: 'bildestorrelse-editor', fi: 'kuvan-koon-muuttaja-editor', zh: 'tupian-chicun-bianjiqi',
  pt: 'redimensionador-editor-imagens',
};
const languageNames = {
  en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano',
  nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', zh: '中文', pt: 'Português',
};
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', `${toolId}-locales.json`), 'utf8'));
const template = fs.readFileSync(path.join(root, 'tools', 'local-tools', toolId, 'template.html'), 'utf8');
const outputDir = path.join(root, 'tools', 'local-tools', toolId);
const baseUrl = 'https://www.pratix.io';

function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function scriptJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}
function faqSchema(copy) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5].map(i => ({
      '@type': 'Question', name: copy[`faqQ${i}`],
      acceptedAnswer: { '@type': 'Answer', text: copy[`faqA${i}`] },
    })),
  };
}
function pageFor(language) {
  const copy = data.locales[language];
  if (!copy) throw new Error(`Missing locale data: ${language}`);
  for (const key of Object.keys(data.locales.en)) {
    if (typeof copy[key] !== 'string' || !copy[key].trim()) throw new Error(`Missing ${key} for ${language}`);
  }
  const route = `${baseUrl}/${language}/${slugs[language]}`;
  const alternates = Object.entries(slugs).map(([lang, slug]) =>
    `<link rel="alternate" hreflang="${lang}" href="${baseUrl}/${lang}/${slug}">`).join('\n  ')
    + `\n  <link rel="alternate" hreflang="x-default" href="${baseUrl}/en/${slugs.en}">`;
  const appSchema = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: copy.heroTitle,
    description: copy.metaDescription, url: route, applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'Pratix.io', url: `${baseUrl}/` },
  };
  const faqBlocks = [1, 2, 3, 4, 5].map(i =>
    `<details><summary>${escapeHtml(copy[`faqQ${i}`])}</summary><p>${escapeHtml(copy[`faqA${i}`])}</p></details>`).join('\n      ');
  const values = {
    LANG: language, DIR: 'ltr', SEO_TITLE: copy.pageTitle, SEO_DESC: copy.metaDescription, CANONICAL: route,
    ALT_LINKS: alternates,
    APP_SCHEMA: `<script type="application/ld+json" data-seo-jsonld="true">${scriptJson(appSchema)}</script>`,
    FAQ_SCHEMA: `<script type="application/ld+json" data-faq-jsonld="true">${scriptJson(faqSchema(copy))}</script>`,
    SITE_LANGUAGE_OPTIONS: Object.entries(languageNames).map(([code, label]) =>
      `<option value="${code}"${code === language ? ' selected' : ''}>${escapeHtml(label)} (${code.toUpperCase()})</option>`).join(''),
    FAQ_BLOCKS: faqBlocks, COPY_JSON: scriptJson(copy), ROUTES_JSON: scriptJson(slugs),
    ALL_TOOLS: copy.allTools, LANGUAGE_LABEL: copy.languageLabel, AD_LABEL: copy.adLabel,
    HERO_KICKER: copy.heroKicker, HERO_TITLE: copy.heroTitle, HERO_DESC: copy.heroDesc,
    LOCAL_NOTICE: copy.localNotice, UPLOAD_TITLE: copy.uploadTitle, DROP_TITLE: copy.dropTitle,
    DROP_BODY: copy.dropBody, CHOOSE_FILES: copy.chooseFiles, FILE_HINT: copy.fileHint,
    QUEUE_TITLE: copy.queueTitle, NO_IMAGES: copy.noImages, CLEAR_IMAGES: copy.clearImages,
    UNSUPPORTED_FILE: copy.unsupportedFile, FORMAT_FALLBACK: copy.formatFallback,
    SOURCE_PIXEL_LIMIT: copy.sourcePixelLimit,
    REMOVE_IMAGE: copy.removeImage, ACTIVE_IMAGE: copy.activeImage, ORIGINAL_SIZE: copy.originalSize,
    CONTROLS_TITLE: copy.controlsTitle, WIDTH_LABEL: copy.widthLabel, HEIGHT_LABEL: copy.heightLabel,
    LOCK_ASPECT: copy.lockAspect, FIT_MODE: copy.fitMode, CONTAIN_MODE: copy.containMode,
    COVER_MODE: copy.coverMode, CONTAIN_HINT: copy.containHint, ROTATE_LABEL: copy.rotateLabel,
    ROTATE_LEFT: copy.rotateLeft, ROTATE_RIGHT: copy.rotateRight, FLIP_HORIZONTAL: copy.flipHorizontal,
    FLIP_VERTICAL: copy.flipVertical, RESET_EDITS: copy.resetEdits, BRIGHTNESS_LABEL: copy.brightnessLabel,
    CONTRAST_LABEL: copy.contrastLabel, SATURATION_LABEL: copy.saturationLabel,
    FORMAT_LABEL: copy.formatLabel, KEEP_ORIGINAL: copy.keepOriginal, FORMAT_PNG: copy.formatPng,
    FORMAT_JPEG: copy.formatJpeg, FORMAT_WEBP: copy.formatWebp, BACKGROUND_LABEL: copy.backgroundLabel,
    BACKGROUND_TRANSPARENT: copy.backgroundTransparent, BACKGROUND_WHITE: copy.backgroundWhite,
    QUALITY_LABEL: copy.qualityLabel, PROCESS_DOWNLOAD: copy.processDownload,
    OUTPUT_TITLE: copy.outputTitle, OUTPUT_EMPTY: copy.outputEmpty, DOWNLOAD_AGAIN: copy.downloadAgain,
    HOW_TITLE: copy.howTitle, HOW_BODY: copy.howBody, PRIVACY_TITLE: copy.privacyTitle,
    PRIVACY_BODY: copy.privacyBody, LIMITS_TITLE: copy.limitsTitle, LIMITS_BODY: copy.limitsBody,
    FAQ_TITLE: copy.faqTitle, FOOTER: copy.footer,
  };
  const raw = new Set(['ALT_LINKS', 'APP_SCHEMA', 'FAQ_SCHEMA', 'SITE_LANGUAGE_OPTIONS', 'FAQ_BLOCKS', 'COPY_JSON', 'ROUTES_JSON']);
  let html = template;
  for (const [key, value] of Object.entries(values)) {
    html = html.replaceAll(`__${key}__`, raw.has(key) ? String(value) : escapeHtml(value));
  }
  const unresolved = html.match(/__[A-Z][A-Z0-9_]*__/g);
  if (unresolved) throw new Error(`Unresolved template tokens for ${language}: ${[...new Set(unresolved)].join(', ')}`);
  return html;
}

if (JSON.stringify(data.languages) !== JSON.stringify(languages)) throw new Error('Language list must match the 13 supported Pratix languages.');
if (JSON.stringify(Object.keys(data.locales)) !== JSON.stringify(languages)) throw new Error('Locale object must cover all 13 languages in order.');
const keys = Object.keys(data.locales.en);
for (const language of languages) {
  if (JSON.stringify(Object.keys(data.locales[language])) !== JSON.stringify(keys)) throw new Error(`Locale keys differ for ${language}`);
  fs.writeFileSync(path.join(outputDir, `${language}.html`), pageFor(language));
}
console.log(`Generated ${languages.length} localized pages for ${toolId} (${keys.length} strings each).`);

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const sourcePath = path.join(root, 'index.html');
const distPath = path.join(root, 'dist');
const source = fs.readFileSync(sourcePath, 'utf8');
const languages = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const siteOrigin = 'https://www.pratix.io';
const newToolIds = ['creator-content-packager', 'ugc-ad-script-studio', 'creator-media-kit-generator'];
const localToolIds = ["csv-privacy-cleaner","image-metadata-cleaner","quote-pdf-builder","gps-area-measurer","file-duplicate-renamer","microphone-check","text-diff-checker","arduino-pin-checker","hardware-input-test","territory-csv-auditor","qr-campaign-print-pack","bilingual-invoice-receipt","ai-answer-visibility-tracker","image-resize-editor","utm-link-auditor","social-preview-checker","social-post-counter","marketplace-fee-calculator","email-signature-generator","auto-loan-calculator","retirement-savings-calculator","vat-calculator","ad-budget-calculator"];
const { getSeoCopy } = require('./seo-copy');
const { injectToolActions } = require('./tool-actions');
const { getRouteMeta, applyRouteMeta } = require('../api/seo-route-meta');
const { applyPratixDesignLayer } = require('../api/pratix-design-layer');

function escapeHtml(value) {
  return String(value).replaceAll('\\n', ' ').replace(/\s+/g, ' ').trim()
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function parseSlugMap() {
  const sectionMatch = source.match(/const LOCALIZED_SLUGS = \{([\s\S]*?)\n    \};/);
  if (!sectionMatch) throw new Error('LOCALIZED_SLUGS map not found');
  const map = {};
  const entryPattern = /'([^']+)': \{([^}]+)\}/g;
  for (const entry of sectionMatch[1].matchAll(entryPattern)) {
    const perLanguage = {};
    for (const pair of entry[2].matchAll(/(en|tr|de|fr|es|it|nl|sv|da|no|fi|zh|pt|pl|ru|ar|ja|ko): '([^']+)'/g)) {
      perLanguage[pair[1]] = pair[2];
    }
    map[entry[1]] = perLanguage;
  }
  return map;
}

function parseQuotedMap(block) {
  return Object.fromEntries([...block.matchAll(/"(en|tr|de|fr|es|it|nl|sv|da|no|fi|zh|pt)": "([^"]*)"/g)].map(match => [match[1], match[2]]));
}

function parseTools(slugMap) {
  const tools = {};
  for (const toolId of Object.keys(slugMap)) {
    const start = source.indexOf(`"id": "${toolId}"`);
    if (start === -1) throw new Error(`Tool not found: ${toolId}`);
    const end = source.indexOf('\n          {', start + 1);
    const block = source.slice(start, end === -1 ? source.length : end);
    const nameMatch = block.match(/"name": \{([\s\S]*?)\}/);
    const descMatch = block.match(/"desc": \{([\s\S]*?)\}/);
    if (!nameMatch || !descMatch) throw new Error(`Tool metadata not found: ${toolId}`);
    tools[toolId] = { name: parseQuotedMap(nameMatch[1]), desc: parseQuotedMap(descMatch[1]) };
  }
  return tools;
}

function parseUiTranslations() {
  const start = source.indexOf('const TRANSLATIONS = {');
  const end = source.indexOf('\n    };', start);
  const block = source.slice(start, end);
  const translations = {};
  for (const language of languages) {
    const match = block.match(new RegExp(`${language}: \\{ heroTitle: '([^']*)', heroDesc: '([^']*)'`));
    if (match) translations[language] = { heroTitle: match[1], heroDesc: match[2] };
  }
  return translations;
}

const slugMap = parseSlugMap();
const tools = parseTools(slugMap);
const uiTranslations = parseUiTranslations();
const localizedToolIds = Object.keys(slugMap);

function absoluteUrl(language, toolId = null) {
  if (!toolId) return `${siteOrigin}/${language}/`;
  if (newToolIds.includes(toolId)) return `${siteOrigin}/${language}/${toolId}`;
  return `${siteOrigin}/${language}/${slugMap[toolId][language] || slugMap[toolId].en || slugMap[toolId].en}`;
}

function replaceOrInsert(html, matcher, replacement, insertionPoint = '</head>') {
  if (matcher.test(html)) return html.replace(matcher, replacement);
  return html.replace(insertionPoint, `${replacement}\n${insertionPoint}`);
}

function setStaticMetadata(html, language, toolId = null) {
  const tool = toolId ? tools[toolId] : null;
  const rawName = tool ? (tool.name[language] || tool.name.en) : (uiTranslations[language]?.heroTitle || uiTranslations.en.heroTitle);
  const rawDescription = tool ? (tool.desc[language] || tool.desc.en) : (uiTranslations[language]?.heroDesc || uiTranslations.en.heroDesc);
  const { title, description } = getSeoCopy({ language, toolId, name: rawName, description: rawDescription });
  const canonical = absoluteUrl(language, toolId);
  const replacements = [
    [/<html\s+lang="[^"]*">/, `<html lang="${escapeHtml(language)}">`],
    [/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(description)}">`],
    [/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(title)}">`],
    [/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(description)}">`],
    [/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonical}">`],
    [/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escapeHtml(title)}">`],
    [/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escapeHtml(description)}">`],
    [/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`],
    [/<meta name="author" content="[^"]*">/, '<meta name="author" content="Pratix.io">'],
    [/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'],
    [/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="website">'],
    [/<meta property="og:site_name" content="[^"]*">/, '<meta property="og:site_name" content="Pratix.io">'],
    [/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${language}">`],
    [/<meta name="twitter:card" content="[^"]*">/, '<meta name="twitter:card" content="summary">'],
  ];
  for (const [matcher, replacement] of replacements) html = replaceOrInsert(html, matcher, replacement);

  const jsonLd = { '@context': 'https://schema.org', '@type': tool ? 'SoftwareApplication' : 'WebSite', name: rawName, description, url: canonical, ...(tool ? { applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true } : {}), publisher: { '@type': 'Organization', name: 'Pratix.io', url: siteOrigin } };
  html = html.replace(/<script type="application\/ld\+json" data-seo-jsonld="true">[\s\S]*?<\/script>/g, '');
  html = html.replace('</head>', `  <script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(jsonLd)}</script>\n</head>`);
  html = html.replace(/\n\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '');
  html = html.replace(/\n\s*<link data-seo-hreflang="true"[^>]*>/g, '');

  const alternateLinks = languages.map(candidate => `  <link rel="alternate" hreflang="${candidate}" href="${absoluteUrl(candidate, toolId)}" data-seo-hreflang="true">`);
  alternateLinks.push(`  <link rel="alternate" hreflang="x-default" href="${absoluteUrl('en', toolId)}" data-seo-hreflang="true">`);
  html = html.replace('</head>', `${alternateLinks.join('\n')}\n</head>`);

  const contentTitle = rawName;
  const contentDescription = description;
  const staticSection = `\n  <section class="max-w-4xl mx-auto px-6 py-8 prerendered-content" data-prerendered="true">\n    <h1 class="text-2xl font-bold text-zinc-900">${escapeHtml(contentTitle)}</h1>\n    <p class="mt-3 text-zinc-600 leading-relaxed">${escapeHtml(contentDescription)}</p>\n  </section>\n`;
  html = html.replace('<body>', `<body>${staticSection}`);
  return injectToolActions(html, language);
}

function normalizeLocalToolPage(html, language, toolId) {
  const stylesheet = '<link rel="stylesheet" href="/tools/local-tools/pratix-tool-theme.css">';
  if (!html.includes('pratix-tool-theme.css')) html = html.replace('</head>', `${stylesheet}\n</head>`);
  const brandPattern = /(<header\b[^>]*>\s*<a\b[^>]*)(>)[\s\S]*?(<\/a>)/i;
  html = html.replace(brandPattern, (_match, opening, anchorEnd, closing) => {
    let brandOpening = opening;
    if (/\sclass=/i.test(brandOpening)) {
      brandOpening = brandOpening.replace(/\sclass=(["'])(.*?)\1/i, (_classMatch, quote, classes) => ` class=${quote}${classes.split(/\s+/).includes('pratix-brand') ? classes : `${classes} pratix-brand`}${quote}`);
    } else {
      brandOpening += ' class="pratix-brand"';
    }
    if (!/\baria-label=/i.test(brandOpening)) brandOpening += ' aria-label="Pratix.io"';
    return `${brandOpening}${anchorEnd}<span class="pratix-brand-mark" aria-hidden="true">P</span><span class="pratix-brand-wordmark">Pratix.io</span>${closing}`;
  });
  html = html.replace(/<body\b([^>]*)>/i, (_match, attributes) => {
    const cleanAttributes = attributes.replace(/\sdata-pratix-tool=(['"]).*?\1/i, '');
    return `<body${cleanAttributes} data-pratix-tool="${toolId}">`;
  });
  const routes = JSON.stringify(slugMap[toolId]);
  const languageRouter = `<script data-pratix-locale-router="true">(()=>{const routes=${routes};const supported=${JSON.stringify(languages)};document.addEventListener('change',event=>{const select=event.target;if(!(select instanceof HTMLSelectElement))return;const label=[select.id,select.getAttribute('aria-label'),select.closest('label')?.textContent].filter(Boolean).join(' ');const codes=Array.from(select.options,option=>String(option.value).split(/[/:.]/).filter(Boolean)[0]);const isLanguage=/language|lang|dil|idioma|sprache|lingua|语言/i.test(label)||supported.filter(code=>codes.includes(code)).length>=8;if(!isLanguage)return;const code=String(select.value).split(/[/:.]/).filter(Boolean)[0];if(!supported.includes(code)||!routes[code])return;event.stopImmediatePropagation();location.href='/'+code+'/'+encodeURIComponent(routes[code])},true);document.querySelectorAll('header a[href="/"],footer a[href="/"]').forEach(link=>link.href='/${language}/')})();</script>`;
  if (!html.includes('data-pratix-locale-router')) html = html.replace('</body>', `${languageRouter}\n</body>`);
  return html;
}

function writePage(relativePath, language, toolId = null) {
  const outputPath = path.join(distPath, relativePath);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, setStaticMetadata(source, language, toolId));
}

function buildSitemap() {
  const cvLanguages = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'ru', 'ar', 'ja', 'ko'];
  const groups = [{ toolId: null, languages, urls: languages.map(language => absoluteUrl(language)) }];
  for (const toolId of localizedToolIds) {
    const groupLanguages = toolId === 'cv-builder' ? cvLanguages : languages;
    groups.push({ toolId, languages: groupLanguages, urls: groupLanguages.map(language => absoluteUrl(language, toolId)) });
  }

  const urlBlocks = [];
  for (const group of groups) {
    const alternates = [
      ...group.urls.map((url, index) => `    <xhtml:link rel="alternate" hreflang="${group.languages[index]}" href="${url}" />`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl('en', group.toolId)}" />`,
    ].join('\n');
    for (const [index, url] of group.urls.entries()) {
      const isPrimary = group.languages[index] === 'en';
      const priority = group.toolId === null ? (isPrimary ? '1.0' : '0.9') : (isPrimary ? '0.9' : '0.8');
      urlBlocks.push([
        '  <url>',
        `    <loc>${url}</loc>`,
        '    <changefreq>weekly</changefreq>',
        `    <priority>${priority}</priority>`,
        alternates,
        '  </url>',
      ].join('\n'));
    }
  }

  return `<?xml version='1.0' encoding='utf-8'?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks.join('\n')}\n</urlset>\n`;
}

const analyticsId = 'G-25RGRD522S';
const analyticsMarkup = `<!-- Pratix.io Google Analytics -->\n<script async src="https://www.googletagmanager.com/gtm.js?id=${analyticsId}"></script>\n<script data-pratix-analytics="true">\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n</script>`;
const plainHeadTerms = {
  en: 'HTML metadata section', tr: 'HTML meta', de: 'HTML-Kopfbereich', fr: 'bloc de métadonnées',
  es: 'bloque de metadatos', it: 'contenitore dei metadati', nl: 'metadatasectie', sv: 'metadataavsnitt',
  da: 'metadataafsnit', no: 'metadataområde', fi: 'metatieto-osio', zh: 'HTML 元数据区域', pt: 'espaço de metadados',
};

function normalizePublishedHtml(html, filePath) {
  const language = html.match(/<html\b[^>]*\blang=["']([a-z]{2})["']/i)?.[1] || 'en';
  html = html.replace(/&lt;\s*head\s*&gt;/gi, plainHeadTerms[language] || plainHeadTerms.en);
  const oldGoogleTag = /(?:\s*<!--\s*Google tag(?:\s*\([^)]*\))?\s*-->\s*)?<script\s+async\s+src=["']https:\/\/www\.googletagmanager\.com\/(?:gtag\/js|gtm\.js)\?id=G-[^"']+["']\s*>\s*<\/script>\s*<script(?:\s+[^>]*)?>[\s\S]*?function\s+gtag\s*\(\s*\)\s*\{[\s\S]*?<\/script>/gi;
  html = html.replace(oldGoogleTag, '');
  const headTag = /<head\b[^>]*>/i;
  if (!headTag.test(html)) {
    if (html.includes('G-C3351LV3ZF')) throw new Error(`Legacy Google Analytics ID remains in ${filePath}`);
    return html;
  }
  html = html.replace(headTag, match => `${match}\n${analyticsMarkup}`);
  if (html.includes('G-C3351LV3ZF')) throw new Error(`Legacy Google Analytics ID remains in ${filePath}`);
  return html;
}

function installAnalyticsAcrossOutput(directory) {
  let pageCount = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) pageCount += installAnalyticsAcrossOutput(target);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      const html = fs.readFileSync(target, 'utf8');
      fs.writeFileSync(target, normalizePublishedHtml(html, path.relative(distPath, target)));
      pageCount += 1;
    }
  }
  return pageCount;
}

for (const toolId of newToolIds) {
  process.env.TOOL_ID = toolId;
  execFileSync(process.execPath, [path.join(root, 'scripts/build-new-tools.js')], { stdio: 'inherit' });
}
delete process.env.TOOL_ID;
fs.rmSync(distPath, { recursive: true, force: true });
fs.mkdirSync(distPath, { recursive: true });
writePage('index.html', 'en');
for (const language of languages) writePage(`${language}/index.html`, language);
// Tool routes belong to the external tool deployments. Do not emit local tool-path
// index files here, or Vercel's filesystem can shadow the external rewrites.
for (const staticFile of ['robots.txt', 'google6ddf2b84ffac0dd8.html', 'pratix-standard.css', 'pratix-theme.js', 'manifest.webmanifest', 'sw.js', 'favicon.svg', 'tool-actions.js', 'tools/local-tools/pratix-tool-theme.css', 'tools/local-tools/pratix-tool-kit.css', 'tools/qr-code-generator.html', 'tools/llms-txt-generator.html', 'tools/robots-txt-generator.html', 'seller-pocket-sw.js']) {
  const staticSource = path.join(root, staticFile);
  if (fs.existsSync(staticSource)) {
    fs.mkdirSync(path.dirname(path.join(distPath, staticFile)), { recursive: true });
    const staticHtml = fs.readFileSync(staticSource, 'utf8');
    const languageMatch = staticHtml.match(/<html[^>]*\blang="([a-z]{2})"/i);
    const language = languageMatch ? languageMatch[1] : 'en';
    const output = staticFile.endsWith('.html') ? injectToolActions(staticHtml, language) : staticHtml;
    fs.writeFileSync(path.join(distPath, staticFile), output);
  }
}
// Emit one SEO-correct static page for every localized route of the standalone generators.
const standaloneToolFiles = {
  'qr-code-generator': 'tools/qr-code-generator.html',
  'llms-txt-generator': 'tools/llms-txt-generator.html',
  'robots-txt-generator': 'tools/robots-txt-generator.html',
};
for (const [toolId, sourceFile] of Object.entries(standaloneToolFiles)) {
  const baseHtml = fs.readFileSync(path.join(root, sourceFile), 'utf8');
  for (const language of languages) {
    const slug = slugMap[toolId]?.[language];
    if (!slug) continue;
    const route = `/${language}/${slug}`;
    const routeHtml = applyRouteMeta(baseHtml, getRouteMeta(route));
    const output = injectToolActions(routeHtml, language);
    const destination = path.join(distPath, language, slug, 'index.html');
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, output);
  }
}
// Bundle the three mobile utilities into the main deployment so their localized routes never depend on an undeployed external project.
const mobileSlugs = {
  'plan-measurement': { en: 'plan-measurement', tr: 'plan-olcum', de: 'planmessung', fr: 'mesure-de-plans', es: 'medicion-de-planos', it: 'misurazione-planimetria', nl: 'plattegrondmeting', sv: 'planmatning', da: 'planmaling', no: 'planmaling', fi: 'pohjapiirroksen-mittaus', zh: 'pingmiantu-ce-liang', pt: 'medicao-de-planta' },
  'pocket-whiteboard': { en: 'pocket-whiteboard', tr: 'cep-beyaz-tahta', de: 'pocket-whiteboard', fr: 'tableau-blanc-de-poche', es: 'pizarra-de-bolsillo', it: 'lavagna-tascabile', nl: 'zakelijk-whiteboard', sv: 'fickwhiteboard', da: 'lomme-whiteboard', no: 'lomme-whiteboard', fi: 'taskuvalkotaulu', zh: 'kou-dai-bai-ban', pt: 'quadro-branco-de-bolso' },
  'smart-level': { en: 'smart-level', tr: 'akilli-su-terazisi', de: 'wasserwaage-winkelmesser', fr: 'niveau-et-angle', es: 'nivel-y-angulo', it: 'livella-e-angolo', nl: 'waterpas-en-hoek', sv: 'vattenpass-vinkel', da: 'vaterpas-vinkel', no: 'vater-vinkel', fi: 'vesivaaka-ja-kulma', zh: 'zhineng-shuipingyi', pt: 'nivel-e-angulo' },
  'vibration-meter': { en: 'vibration-meter', tr: 'titresim-olcer', de: 'vibrationsmesser', fr: 'vibrometre', es: 'medidor-vibraciones', it: 'misuratore-vibrazioni', nl: 'trillingsmeter', sv: 'vibrationsmatare', da: 'vibrationsmaler', no: 'vibrasjonsmaler', fi: 'tarinamittari', zh: 'zhendong-yi', pt: 'medidor-vibracao' },
  'compass': { en: 'compass', tr: 'pusula', de: 'kompass', fr: 'boussole', es: 'brujula', it: 'bussola', nl: 'kompas', sv: 'kompass', da: 'kompas', no: 'kompass', fi: 'kompassi', zh: 'luopan', pt: 'bussola' },
  'protractor': { en: 'protractor', tr: 'aci-olcer', de: 'winkelmesser', fr: 'rapporteur', es: 'transportador', it: 'goniometro', nl: 'gradenboog', sv: 'vinkelmatare', da: 'vinkelmaler', no: 'vinkelmaler', fi: 'astelevy', zh: 'liangjiaoqi', pt: 'transferidor' },
  'decibel-meter': { en: 'decibel-meter', tr: 'desibel-olcer', de: 'dezibelmesser', fr: 'decibelmetre', es: 'decibelimetro', it: 'fonometro', nl: 'decibelmeter', sv: 'decibelmatare', da: 'decibelmaler', no: 'desibelmaler', fi: 'desibelimittari', zh: 'fenbei-yi', pt: 'decibelimetro' },
  'metronome': { en: 'metronome', tr: 'metronom', de: 'metronom', fr: 'metronome', es: 'metronomo', it: 'metronomo', nl: 'metronoom', sv: 'metronom', da: 'metronom', no: 'metronom', fi: 'metronomi', zh: 'jiepaiqi', pt: 'metronomo' },
  'screen-ruler': { en: 'screen-ruler', tr: 'ekran-cetveli', de: 'bildschirmlinieal', fr: 'regle-ecran', es: 'regla-en-pantalla', it: 'righello-schermo', nl: 'schermliniaal', sv: 'skarm-linjal', da: 'skaermlineal', no: 'skjermlinjal', fi: 'nayttoviivain', zh: 'pingmu-chizi', pt: 'regua-ecra' },
  'agent-readiness': { en: 'ai-agent-readiness-auditor', tr: 'ai-agent-hazirlik-denetleyicisi', de: 'ai-agent-bereitschaft', fr: 'audit-preparation-agent-ia', es: 'auditor-preparacion-agente-ia', it: 'audit-prontezza-agente-ia', nl: 'ai-agent-gereedheidsaudit', sv: 'ai-agent-beredskapsaudit', da: 'ai-agent-parathedsaudit', no: 'ai-agent-beredskapsaudit', fi: 'tekoaly-agentin-valmiusauditointi', zh: 'ai-agent-zbeil-shenji', pt: 'auditor-preparacao-agente-ia' },
  'c2pa-inspector': { en: 'c2pa-content-credentials-inspector', tr: 'c2pa-icerik-kimlik-denetleyicisi', de: 'c2pa-content-credentials-pruefer', fr: 'inspecteur-content-credentials-c2pa', es: 'inspector-content-credentials-c2pa', it: 'ispettore-content-credentials-c2pa', nl: 'c2pa-content-credentials-inspecteur', sv: 'c2pa-content-credentials-inspektor', da: 'c2pa-content-credentials-inspektor', no: 'c2pa-content-credentials-inspektor', fi: 'c2pa-content-credentials-tarkistin', zh: 'c2pa-content-credentials-jiancha', pt: 'inspetor-content-credentials-c2pa' },
  'passkey-checker': { en: 'passkey-readiness-checker', tr: 'passkey-hazirlik-kontrolu', de: 'passkey-bereitschaftstest', fr: 'test-de-preparation-passkey', es: 'comprobador-preparacion-passkey', it: 'verifica-prontezza-passkey', nl: 'passkey-gereedheidschecker', sv: 'passkey-beredskapstest', da: 'passkey-parathedstest', no: 'passkey-beredskapstest', fi: 'passkey-valmiustarkistus', zh: 'passkey-zbeil-jiancha', pt: 'verificador-prontidao-passkey' },
  'agent-store-assistant': { en: 'agent-ready-store-assistant', tr: 'agent-hazir-magaza-asistani', de: 'agentenbereiter-shop-assistent', fr: 'assistant-boutique-prete-aux-agents', es: 'asistente-tienda-lista-para-agentes', it: 'assistente-negozio-pronto-agenti', nl: 'agentklare-winkelassistent', sv: 'agentredo-butiksassistent', da: 'agentklar-butiksassistent', no: 'agentklar-butikkassistent', fi: 'agenttivalmiin-kaupan-avustaja', zh: 'zhineng-dianpu-zhushou', pt: 'assistente-loja-pronta-para-agentes' },
  'creator-rights-kit': { en: 'creator-proof-rights-kit', tr: 'uretici-kanit-hak-paketi', de: 'creator-rechte-nachweis-kit', fr: 'kit-droits-preuves-createur', es: 'kit-derechos-pruebas-creador', it: 'kit-diritti-prove-creator', nl: 'creator-rechten-bewijskit', sv: 'skaparrattighetsbevis-kit', da: 'creator-rettighedsbevis-kit', no: 'creator-rettighetsbevis-kit', fi: 'sisaltajan-oikeustodistepaketti', zh: 'chuangzuozhe-quanyi-pingzheng', pt: 'kit-direitos-provas-criador' },
  'field-quote-builder': { en: 'field-measure-quote-builder', tr: 'sahada-olc-teklif-ver', de: 'vor-ort-messen-angebot', fr: 'mesure-devis-sur-site', es: 'medir-presupuestar-en-campo', it: 'misura-preventivo-sul-campo', nl: 'meten-offerte-op-locatie', sv: 'mat-offert-pa-plats', da: 'maal-tilbud-pa-stedet', no: 'mal-tilbud-pa-stedet', fi: 'mittaa-tarjous-kohteessa', zh: 'xianchang-ce-liang-baojia', pt: 'medir-orcar-no-local' },
  'multi-market-image-kit': { en: 'multi-market-product-image-kit', tr: 'coklu-pazar-urun-gorseli-paketi', de: 'multi-market-produktbild-kit', fr: 'kit-image-produit-multi-marche', es: 'kit-imagen-producto-multimercado', it: 'kit-immagine-prodotto-multimercato', nl: 'multi-market-productafbeeldingskit', sv: 'produktbild-kit-flera-marknader', da: 'produktbillede-kit-flere-markeder', no: 'produktbilde-kit-flere-markeder', fi: 'monimarkkina-tuotekuvapaketti', zh: 'duo-shichang-shangpin-tupian-gongju', pt: 'kit-imagem-produto-multimercado' },
  'offline-seller-pocket': { en: 'offline-seller-operations-pocket', tr: 'cevrimdisi-satici-operasyon-cebi', de: 'offline-verkaeufer-betriebshelfer', fr: 'poche-operations-vendeur-hors-ligne', es: 'bolsillo-operaciones-vendedor-sin-conexion', it: 'tascabile-operazioni-venditore-offline', nl: 'offline-verkopersoperatiezak', sv: 'offline-saljarverktyg', da: 'offline-saelgervaerktoj', no: 'offline-selgerverktoy', fi: 'offline-myyjan-toimintatasku', zh: 'lixian-maijia-yunying', pt: 'bolso-operacoes-vendedor-offline' },
};
for (const [toolId, slugs] of Object.entries(mobileSlugs)) {
  for (const language of languages) {
    const sourceToolPage = path.join(root, 'mobile-tools', toolId, language, 'index.html');
    if (!fs.existsSync(sourceToolPage)) continue;
    const destination = path.join(distPath, language, slugs[language], 'index.html');
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    const route = `/${language}/${slugs[language]}`;
    const page = fs.readFileSync(sourceToolPage, 'utf8');
    fs.writeFileSync(destination, injectToolActions(applyRouteMeta(page, getRouteMeta(route)), language));
  }
}

// Bundle the multilingual hreflang/sitemap auditor so the Vercel rewrites resolve
// to real files in the production output instead of returning 404.
const hreflangAuditorDir = path.join(root, 'tools', 'hreflang-sitemap-auditor');
for (const language of languages) {
  const sourceToolPage = path.join(hreflangAuditorDir, `${language}.html`);
  if (!fs.existsSync(sourceToolPage)) continue;
  const destination = path.join(distPath, 'tools', 'hreflang-sitemap-auditor', `${language}.html`);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const route = `/${language}/${slugMap['hreflang-sitemap-auditor'][language]}`;
  const page = fs.readFileSync(sourceToolPage, 'utf8');
  fs.writeFileSync(destination, injectToolActions(applyRouteMeta(page, getRouteMeta(route)), language));
}

for (const toolId of newToolIds) {
  for (const language of languages) {
    const src = path.join(root, 'tools', toolId, `${language}.html`);
    const dest = path.join(distPath, 'tools', toolId, `${language}.html`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, fs.readFileSync(src, 'utf8'));
  }
}

// Prerender the newly integrated browser-only tools under their localized public routes.
for (const toolId of localToolIds) {
  for (const language of languages) {
    const slug = slugMap[toolId]?.[language];
    if (!slug) throw new Error(`Missing localized slug: ${toolId}:${language}`);
    const sourceToolPage = path.join(root, 'tools', 'local-tools', toolId, `${language}.html`);
    if (!fs.existsSync(sourceToolPage)) throw new Error(`Missing localized tool page: ${sourceToolPage}`);
    const route = `/${language}/${slug}`;
    const page = fs.readFileSync(sourceToolPage, 'utf8');
    const normalized = normalizeLocalToolPage(applyRouteMeta(page, getRouteMeta(route)), language, toolId);
    const output = injectToolActions(normalized, language);
    const destination = path.join(distPath, language, slug, 'index.html');
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, output);
  }
}

require('./build-organization-schema-pages').build(distPath);
fs.writeFileSync(path.join(distPath, 'sitemap.xml'), buildSitemap());
// Keep every tool page on the same Pratix surface, regardless of which legacy tool template it uses.
function installPratixDesignLayer(directory) {
  let count = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { count += installPratixDesignLayer(file); continue; }
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const relative = path.relative(distPath, file).split(path.sep).join('/');
    // Hub pages have their own design system; the shared layer is for tool experiences.
    if (relative === 'index.html' || /^[a-z]{2}\/index\.html$/.test(relative)) continue;
    let html = fs.readFileSync(file, 'utf8');
    const updatedHtml = applyPratixDesignLayer(html);
    if (updatedHtml !== html) {
      fs.writeFileSync(file, updatedHtml);
      count++;
    }
  }
  return count;
}
const brandedToolPageCount = installPratixDesignLayer(distPath);
console.log(`Applied the shared Pratix visual system to ${brandedToolPageCount} tool pages.`);

const analyticsPageCount = installAnalyticsAcrossOutput(distPath);

console.log(`Prerendered ${1 + languages.length} hub pages into ${path.relative(root, distPath)}/`);
console.log(`Localized tools: ${localizedToolIds.length}; languages: ${languages.length}`);
console.log(`Installed one Google Analytics tag on ${analyticsPageCount} HTML pages.`);

const fs = require('node:fs');
const path = require('node:path');
const { getSeoCopy } = require('../seo-copy');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const LANGUAGES = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const CV_LANGUAGES = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'ru', 'ar', 'ja', 'ko'];
const ROUTE_LANGUAGES = [...new Set([...LANGUAGES, 'pl', 'ru', 'ar', 'ja', 'ko'])];
const siteOrigin = 'https://www.pratix.io';
const unavailableLocalizedRoutes = new Set(['plan-measurement:pt', 'pocket-whiteboard:pt', 'smart-level:pt']);
const slugBlock = source.match(/const LOCALIZED_SLUGS = \{([\s\S]*?)\n    \};/)?.[1] || '';
const slugs = {};
for (const entry of slugBlock.matchAll(/'([^']+)': \{([^}]+)\}/g)) {
  const perLanguage = {};
  for (const pair of entry[2].matchAll(/(en|tr|de|fr|es|it|nl|sv|da|no|fi|zh|pt|pl|ru|ar|ja|ko): '([^']+)'/g)) perLanguage[pair[1]] = pair[2];
  slugs[entry[1]] = perLanguage;
}
const toolsMatch = source.match(/let PRATIX_TOOLS = (\[[\s\S]*?\]);/);
if (!toolsMatch) throw new Error('PRATIX_TOOLS catalog missing');
const tools = JSON.parse(toolsMatch[1]);
const toolById = Object.fromEntries(tools.map(tool => [tool.id, tool]));

function getRouteMeta(route) {
  if (typeof route !== 'string' || route.length > 240 || !(new RegExp(`^/(?:${ROUTE_LANGUAGES.join('|')})/[a-z0-9-]+/?$`)).test(route)) return null;
  const parts = route.split('/').filter(Boolean);
  const [language, slug] = parts;
  const match = Object.entries(slugs).find(([toolId, localized]) =>
    !unavailableLocalizedRoutes.has(`${toolId}:${language}`)
    && (localized[language] === slug || (!localized[language] && localized.en === slug))
  );
  if (!match) return null;
  const [toolId] = match;
  const tool = toolById[toolId];
  if (!tool) return null;
  const name = tool.name?.[language] || tool.name?.en || toolId;
  const description = tool.desc?.[language] || tool.desc?.en || '';
  const copy = getSeoCopy({ language, toolId, name, description });
  const canonical = `${siteOrigin}/${language}/${slug}`;
  const alternates = (toolId === 'cv-builder' ? CV_LANGUAGES : LANGUAGES).map(lang => {
    const alternateSlug = slugs[toolId]?.[lang];
    return alternateSlug ? { lang, href: `${siteOrigin}/${lang}/${alternateSlug}` } : null;
  }).filter(Boolean);
  return { language, toolId, canonical, title: copy.title, description: copy.description, alternates };
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function replaceOrInsert(html, matcher, replacement) {
  if (matcher.test(html)) return html.replace(matcher, replacement);
  return html.replace(/<\/head>/i, `${replacement}\n</head>`);
}
function metaTag(attribute, value, content) {
  return `<meta ${attribute}="${escapeHtml(value)}" content="${escapeHtml(content)}">`;
}
function normalizeH1(html, meta) {
  let count = 0;
  html = html.replace(/<h1\b([^>]*)>([\s\S]*?)<\/h1\s*>/gi, (tag, attrs, content) => {
    count += 1;
    return count === 1 ? tag : `<h2${attrs}>${content}</h2>`;
  });
  if (count === 0) {
    const section = `<section class="pratix-route-heading"><h1>${escapeHtml(meta.title)}</h1><p>${escapeHtml(meta.description)}</p></section>`;
    if (/<\/(?:nav|header)\s*>/i.test(html)) html = html.replace(/<\/(?:nav|header)\s*>/i, match => `${match}${section}`);
    else html = html.replace(/<body\b[^>]*>/i, match => `${match}${section}`);
  }
  return html;
}
function applyRouteMeta(html, meta) {
  if (!meta || !/<head\b/i.test(html)) return html;
  const title = escapeHtml(meta.title);
  const description = meta.description;
  html = html.replace(/<html\b([^>]*)>/i, (tag, attrs) => {
    if (/\blang\s*=/.test(attrs)) return `<html${attrs.replace(/\blang\s*=\s*(["']).*?\1/i, ` lang="${meta.language}"`)}>`;
    return `<html${attrs} lang="${meta.language}">`;
  });
  html = replaceOrInsert(html, /<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i, metaTag('name', 'description', description));
  html = replaceOrInsert(html, /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i, `<link rel="canonical" href="${escapeHtml(meta.canonical)}">`);
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bproperty=["']og:title["'])[^>]*>/i, metaTag('property', 'og:title', meta.title));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>/i, metaTag('property', 'og:description', description));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bproperty=["']og:url["'])[^>]*>/i, metaTag('property', 'og:url', meta.canonical));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bproperty=["']og:site_name["'])[^>]*>/i, metaTag('property', 'og:site_name', 'Pratix.io'));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bname=["']twitter:title["'])[^>]*>/i, metaTag('name', 'twitter:title', meta.title));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bname=["']twitter:description["'])[^>]*>/i, metaTag('name', 'twitter:description', description));
  html = replaceOrInsert(html, /<meta\b(?=[^>]*\bname=["']twitter:card["'])[^>]*>/i, metaTag('name', 'twitter:card', 'summary'));
  html = html.replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=["'][^"']+["'])[^>]*>\s*/gi, '');
  const links = [...meta.alternates.map(x => `<link rel="alternate" hreflang="${x.lang}" href="${escapeHtml(x.href)}">`), `<link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.alternates.find(x => x.lang === 'en')?.href || meta.canonical)}">`].join('\n');
  html = html.replace(/<\/head>/i, `${links}\n</head>`);
  return normalizeH1(html, meta);
}
module.exports = { getRouteMeta, applyRouteMeta };

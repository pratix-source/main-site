const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const languages = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const slugs = {
  en: 'image-resizer-editor', tr: 'resim-boyutlandirici-duzenleyici', de: 'bildgroessen-editor',
  fr: 'redimensionneur-editeur-image', es: 'redimensionador-editor-imagen', it: 'ridimensionatore-modifica-immagini',
  nl: 'afbeelding-formaat-editor', sv: 'bildstorlek-redigerare', da: 'billedstorrelse-editor',
  no: 'bildestorrelse-editor', fi: 'kuvan-koon-muuttaja-editor', zh: 'tupian-chicun-bianjiqi',
  pt: 'redimensionador-editor-imagens',
};
const localeData = JSON.parse(fs.readFileSync(path.join(root, 'data/image-resize-editor-locales.json'), 'utf8'));
assert.deepEqual(localeData.languages, languages, 'language order must match Pratix');
assert.deepEqual(Object.keys(localeData.locales), languages, 'all 13 locales must be present in order');
const keys = Object.keys(localeData.locales.en);
assert.equal(keys.length, 80, 'expected all localized UI, SEO and safety strings');
for (const language of languages) {
  assert.deepEqual(Object.keys(localeData.locales[language]), keys, `${language} key set/order differs`);
  for (const [key, value] of Object.entries(localeData.locales[language])) {
    assert.equal(typeof value, 'string', `${language}.${key} must be a string`);
    assert.ok(value.trim(), `${language}.${key} must not be blank`);
    assert.doesNotMatch(value, /\bundefined\b|__[A-Z][A-Z0-9_]*__/, `${language}.${key} has unresolved copy`);
  }
}
assert.match(localeData.locales.en.fileHint, /4 files.*20 MB.*12 MP/i);
assert.match(localeData.locales.en.tooManyFiles, /4 images/i);
assert.match(localeData.locales.en.sourcePixelLimit, /12-megapixel/i);
assert.match(localeData.locales.en.pixelLimit, /20 megapixels/i);
assert.match(localeData.locales.en.faqA5, /Animated formats are not supported/i);
assert.doesNotMatch(localeData.locales.en.faqA5, /first frame|GIF input/i);

const sourceIndex = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(sourceIndex, /"id": "image-resize-editor"/, 'homepage tool card missing');
const slugBlock = sourceIndex.match(/'image-resize-editor': \{([^}]+)\}/)?.[1];
assert.ok(slugBlock, 'localized slug map entry missing');
for (const language of languages) {
  assert.match(slugBlock, new RegExp(`${language}: '${slugs[language]}'`), `${language} slug mismatch`);
  assert.ok(sourceIndex.includes(localeData.locales[language].heroTitle), `homepage title missing in ${language}`);
}
const prerenderSource = fs.readFileSync(path.join(root, 'scripts/prerender.js'), 'utf8');
assert.match(prerenderSource, /"image-resize-editor"/, 'localToolIds must include the new tool');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
assert.match(packageJson.scripts.build, /generate-image-resize-editor\.js/);
assert.match(packageJson.scripts.test, /verify-image-resize-editor\.js/);

function decodeHtml(text) {
  return text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
const appTemplate = fs.readFileSync(path.join(root, 'tools/local-tools/image-resize-editor/template.html'), 'utf8');
assert.match(appTemplate, /accept="image\/png,image\/jpeg,image\/webp"/);
assert.match(appTemplate, /MAX_FILES=4/);
assert.match(appTemplate, /MAX_SOURCE_PIXELS=12000000/);
assert.match(appTemplate, /MAX_OUTPUT_PIXELS=20000000/);
const sourcePage = fs.readFileSync(path.join(root, 'tools/local-tools/image-resize-editor/en.html'), 'utf8');
const appScript = sourcePage.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(appScript, 'image editor application script missing');
new Function(appScript);
assert.match(appScript, /createImageBitmap/);
assert.match(appScript, /createElement\('canvas'\)/);
assert.match(appScript, /toBlob/);
assert.match(appScript, /createObjectURL/);
assert.doesNotMatch(appScript, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|https?:\/\//i, 'image processing must not make network requests');

for (const language of languages) {
  const slug = slugs[language];
  const source = fs.readFileSync(path.join(root, 'tools/local-tools/image-resize-editor', `${language}.html`), 'utf8');
  const route = `https://www.pratix.io/${language}/${slug}`;
  const destPath = path.join(root, 'dist', language, slug, 'index.html');
  assert.ok(fs.existsSync(destPath), `${language} prerendered route missing`);
  const html = fs.readFileSync(destPath, 'utf8');
  assert.match(html, new RegExp(`<html\\s+lang="${language}"`), `${language} html lang missing`);
  assert.match(html, new RegExp(`<link rel="canonical" href="${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">`), `${language} canonical mismatch`);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `${language} should have one canonical`);
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]);
  for (const lang of languages) assert.ok(alternates.some(([code, href]) => code === lang && href === `https://www.pratix.io/${lang}/${slugs[lang]}`), `${language} missing ${lang} hreflang`);
  assert.ok(alternates.some(([code, href]) => code === 'x-default' && href === `https://www.pratix.io/en/${slugs.en}`), `${language} missing x-default`);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:description"/);
  assert.match(html, /data-seo-jsonld="true"/);
  const appJson = html.match(/<script type="application\/ld\+json" data-seo-jsonld="true">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(appJson, `${language} SoftwareApplication schema missing`);
  assert.equal(JSON.parse(appJson)['@type'], 'SoftwareApplication');
  const faqJson = html.match(/<script type="application\/ld\+json" data-faq-jsonld="true">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(faqJson, `${language} FAQ schema missing`);
  const faq = JSON.parse(faqJson);
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
  const visibleFaq = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m => [decodeHtml(m[1]), decodeHtml(m[2])]);
  assert.equal(visibleFaq.length, 5, `${language} should expose five FAQ items`);
  assert.deepEqual(visibleFaq.map(([q, a]) => [q.trim(), a.trim()]), faq.mainEntity.map(x => [x.name, x.acceptedAnswer.text]), `${language} FAQ visible text/schema mismatch`);
  assert.equal((html.match(/class="ad-slot"/g) || []).length, 2, `${language} ad placeholders missing/duplicated`);
  assert.doesNotMatch(html, /\bundefined\b|__[A-Z][A-Z0-9_]*__/, `${language} page contains unresolved text`);
  assert.ok(source.includes(localeData.locales[language].sourcePixelLimit), `${language} source-pixel message not wired into page`);
}

const sitemap = fs.readFileSync(path.join(root, 'dist/sitemap.xml'), 'utf8');
for (const language of languages) {
  const url = `https://www.pratix.io/${language}/${slugs[language]}`;
  assert.ok(sitemap.includes(`<loc>${url}</loc>`), `sitemap missing ${language} route`);
}
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
for (const language of languages) {
  const slug = slugs[language];
  for (const suffix of ['', '/']) {
    const source = `/${language}/${slug}${suffix}`;
    assert.ok(vercel.rewrites.some(rule => rule.source === source && rule.destination === `/${language}/${slug}/index.html`), `Vercel rewrite missing ${source}`);
  }
}
const configuredRoutes = vercel.rewrites.length + (vercel.redirects || []).length + (vercel.headers || []).length;
assert.ok(configuredRoutes <= 2048, `Vercel route budget exceeded: ${configuredRoutes}/2048`);
console.log(`Image resize editor: ${languages.length} localized routes, ${keys.length} strings, SEO/FAQ/sitemap/rewrite/local-processing checks passed (${configuredRoutes}/2048 configured routes).`);

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const { langs, locales } = require('./ugc-copy');
const id = 'ugc-ad-script-studio';
const runtime = fs.readFileSync(path.join(root, 'scripts/ugc-runtime.js'), 'utf8');
const fail = message => { throw new Error(`[UGC verification] ${message}`); };

const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const catalogMatch = source.match(/let PRATIX_TOOLS = (\[[\s\S]*?\]);/);
if (!catalogMatch) fail('main-site tool catalog not found');
const catalog = JSON.parse(catalogMatch[1]);
const tool = catalog.find(entry => entry.id === id);
assert.ok(tool, 'UGC tool must exist in the main site catalog');
assert.equal(tool.category, 'marketing', 'UGC tool must use the marketing category');
for (const lang of langs) {
  assert.ok(tool.name[lang], `missing ${lang} catalog name`);
  assert.ok(tool.desc[lang], `missing ${lang} catalog description`);
  assert.ok(locales[lang].description && locales[lang].sections.features && locales[lang].sections.who, `${lang} localized SEO copy is missing`);
  assert.ok(locales[lang].dialogue.demo.length === 3 && locales[lang].briefCopy.checklist.length >= 4, `${lang}: localized dialogue or creator-brief checklist missing`);
  assert.ok(locales[lang].shots.camera.length >= 3 && locales[lang].shots.broll.length >= 3 && locales[lang].shots.overlay && locales[lang].out.claimPlaceholder, `${lang}: localized shot guidance or claim placeholder missing`);
  assert.ok(locales[lang].platformNotes['YouTube Shorts'] && locales[lang].sectionTitles.who && locales[lang].footerLinks.contact, `${lang}: localized platform/SEO/footer copy missing`);
}

for (const marker of ['ugcSelectedVariation', 'ugcCopyVariation', 'ugcStore()', 'proofs.map', 'o.durationEstimate', 'claimPlaceholder']) {
  assert.ok(runtime.includes(marker), `UGC runtime is missing ${marker}`);
}

const slugBlock = source.match(/const LOCALIZED_SLUGS = \{([\s\S]*?)\n    \};/);
if (!slugBlock || !slugBlock[1].includes(`'${id}':`)) fail('localized slug entry missing');
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
for (const lang of langs) for (const suffix of ['', '/']) {
  const route = `/${lang}/${id}${suffix}`;
  const rewrite = vercel.rewrites.find(entry => entry.source === route);
  assert.ok(rewrite, `missing Vercel rewrite ${route}`);
  assert.equal(rewrite.destination, `/tools/${id}/${lang}.html`);
}

const sitemap = fs.readFileSync(path.join(root, 'dist/sitemap.xml'), 'utf8');
for (const lang of langs) {
  const url = `https://www.pratix.io/${lang}/${id}`;
  assert.equal((sitemap.match(new RegExp(`<loc>${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`, 'g')) || []).length, 1, `${url} must appear once as a sitemap location`);
}

for (const lang of langs) {
  const creator = fs.readFileSync(path.join(root, 'dist', 'tools', 'creator-content-packager', `${lang}.html`), 'utf8');
  assert.ok(!creator.includes('const UGC_DICT=') && !creator.includes('function ugcRender('), `${lang}: Creator page must not embed UGC locale data or runtime`);
}

for (const lang of langs) {
  const file = path.join(root, 'dist', 'tools', id, `${lang}.html`);
  assert.ok(fs.existsSync(file), `missing built page ${file}`);
  const html = fs.readFileSync(file, 'utf8');
  assert.ok(html.includes(`<html lang="${lang}"`), `${lang}: html language missing`);
  assert.ok(html.includes(`https://www.pratix.io/${lang}/${id}`), `${lang}: canonical route missing`);
  assert.ok(html.includes('id="commerceJson"') && html.includes('id="importCommerce"'), `${lang}: Commerce JSON import controls missing`);
  assert.ok(html.includes('id="productPhoto"') && html.includes('id="teleprompterDialog"'), `${lang}: local image/teleprompter controls missing`);
  assert.ok(html.includes('data-ugc-tab="brief"'), `${lang}: creator-brief tab missing`);
  assert.ok(html.includes('id="privacy"') && html.includes('id="terms"') && html.includes('class="footer-links"'), `${lang}: privacy/terms/footer links missing`);
  for (const heading of Object.values(locales[lang].sectionTitles)) assert.ok(html.includes(heading), `${lang}: localized SEO heading missing: ${heading}`);
  assert.ok(html.includes(locales[lang].sections.who), `${lang}: localized audience section missing`);
  assert.ok(html.includes('ugcCopyVariation') && html.includes(locales[lang].out.words), `${lang}: variation copy or word-count output missing`);
  assert.ok(html.includes('name="format"'), `${lang}: format selector should render`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  assert.ok(desc && desc[1].length >= 120 && desc[1].length <= 155, `${lang}: meta description length invalid (${desc && desc[1].length})`);
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="(.*?)"/g)];
  assert.equal(alternates.length, 14, `${lang}: expected 13 language alternates plus x-default`);
  const jsonld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(jsonld.length >= 1, `${lang}: JSON-LD missing`);
  const parsedJsonLd = jsonld.map(([, data]) => JSON.parse(data)).flat();
  const application = parsedJsonLd.find(entry => entry['@type'] === 'SoftwareApplication');
  assert.ok(application && application.featureList?.includes(locales[lang].sections.who), `${lang}: SoftwareApplication featureList must match visible localized content`);
  const faq = parsedJsonLd.find(entry => entry['@type'] === 'FAQPage');
  assert.ok(faq && faq.mainEntity.length >= 5, `${lang}: visible FAQ JSON-LD missing questions`);
  const scripts = [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)];
  for (const [, code] of scripts) {
    if (!code.trim() || code.includes('"@context"')) continue;
    new vm.Script(code, {filename:`${id}/${lang}.html`});
  }
}
console.log(`UGC verification passed: ${langs.length} localized pages, 26 Vercel routes, Marketing catalog and sitemap entries.`);

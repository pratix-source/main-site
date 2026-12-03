const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const langs = ['en','tr','de','fr','es','it','nl','sv','da','no','fi','zh','pt'];
const slugs = {en:'organization-schema-generator',tr:'organizasyon-semasi-olusturucu',de:'organization-schema-generator',fr:'generateur-schema-organisation',es:'generador-schema-organizacion',it:'generatore-schema-organizzazione',nl:'organization-schema-generator',sv:'organization-schema-generator',da:'organization-schema-generator',no:'organization-schema-generator',fi:'organization-skeemageneraattori',zh:'organization-schema-generator',pt:'gerador-schema-organizacao'};
const failures = [];
for (const lang of langs) {
  const file = path.join(root, 'dist', 'tools', 'organization-schema-generator', `${lang}.html`);
  if (!fs.existsSync(file)) { failures.push(`${lang}: static page missing`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const description = html.match(/<meta name="description" content="([^"]*)">/)?.[1] || '';
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || '';
  if (title.length > 60) failures.push(`${lang}: title is ${title.length} characters`);
  if (description.length < 120 || description.length > 155) failures.push(`${lang}: description is ${description.length} characters`);
  if (canonical !== `https://www.pratix.io/${lang}/${slugs[lang]}`) failures.push(`${lang}: canonical ${canonical}`);
  if ((html.match(/rel="alternate" hreflang=/g) || []).length !== 14) failures.push(`${lang}: expected 13 language alternates + x-default`);
  for (const alternate of langs) {
    const href = `https://www.pratix.io/${alternate}/${slugs[alternate]}`;
    if (!html.includes(`hreflang="${alternate}" href="${href}"`)) failures.push(`${lang}: wrong hreflang target for ${alternate}`);
  }
  if (!html.includes(`hreflang="x-default" href="https://www.pratix.io/en/${slugs.en}"`)) failures.push(`${lang}: wrong x-default target`);
  if ((html.match(/<h1\b/g) || []).length !== 1) failures.push(`${lang}: expected one H1`);
  if ((html.match(/class="faq"/g) || []).length !== 4) failures.push(`${lang}: expected four visible FAQs`);
  if (!html.includes('id="generate"') || !html.includes('id="download"') || !html.includes('id="sameAs"')) failures.push(`${lang}: generator controls missing`);
  if (!html.includes('application/ld+json')) failures.push(`${lang}: SoftwareApplication JSON-LD missing`);
  if (/__[A-Z_]+__/.test(html)) failures.push(`${lang}: unreplaced template token`);
  for (const match of html.matchAll(/<script(?![^>]*type="application\/ld\+json")(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    try { new vm.Script(match[1]); } catch (err) { failures.push(`${lang}: JavaScript parse error: ${err.message}`); }
  }
}
const sitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
for (const lang of langs) {
  const url = `https://www.pratix.io/${lang}/${slugs[lang]}`;
  if ([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].filter(x => x[1] === url).length !== 1) failures.push(`${lang}: sitemap entry missing/duplicated: ${url}`);
  const block = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].find(x => x[1].includes(`<loc>${url}</loc>`))?.[1] || '';
  for (const alternate of langs) {
    const href = `https://www.pratix.io/${alternate}/${slugs[alternate]}`;
    if (!block.includes(`hreflang="${alternate}" href="${href}"`)) failures.push(`${lang}: sitemap hreflang target is wrong for ${alternate}`);
  }
}
const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
for (const lang of langs) {
  const route = `/${lang}/${slugs[lang]}`;
  if (!config.rewrites.some(x => x.source === route && x.destination === `/tools/organization-schema-generator/${lang}.html`)) failures.push(`${lang}: Vercel rewrite missing for ${route}`);
}
if (failures.length) throw new Error(failures.join('\n'));
console.log(`Organization Schema Generator checks passed for ${langs.length} localized pages: route, canonical, hreflang, metadata, visible FAQs and inline JavaScript.`);

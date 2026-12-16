const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const langs = ['en','tr','de','fr','es','it','nl','sv','da','no','fi','zh','pt'];
const ids = ['agent-store-assistant','creator-rights-kit','field-quote-builder','multi-market-image-kit','offline-seller-pocket'];
const localizationData = JSON.parse(fs.readFileSync(path.join(root, 'data', 'next-app-localizations.json'), 'utf8'));
const failures = [];
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (JSON.stringify(localizationData.locales) !== JSON.stringify(langs)) failures.push('app localizations: expected all 13 supported locales in site order');
for (const lang of langs) for (const id of ids) {
  const app = localizationData.data?.[lang]?.tools?.[id];
  if (!app?.title || !app?.description || !Array.isArray(app.faqs) || app.faqs.length !== 5) failures.push(`app localizations: incomplete ${lang}/${id} SEO or five-FAQ copy`);
}
for (const lang of langs) if (!localizationData.data?.[lang]?.common?.agentChecks || localizationData.data[lang].common.agentChecks.length !== 10) failures.push(`app localizations: incomplete ${lang} common UI strings`);
const catalogMatch = home.match(/let PRATIX_TOOLS = (\[[\s\S]*?\]);/);
const catalog = catalogMatch ? JSON.parse(catalogMatch[1]) : [];
const routeSection = home.match(/const LOCALIZED_SLUGS = \{([\s\S]*?)\n    \};/);
const routeMap = {};
if (routeSection) {
  const pattern = /'([^']+)': \{([^}]+)\}/g;
  for (const match of routeSection[1].matchAll(pattern)) {
    routeMap[match[1]] = Object.fromEntries([...match[2].matchAll(/(en|tr|de|fr|es|it|nl|sv|da|no|fi|zh|pt): '([^']+)'/g)].map(x => [x[1], x[2]]));
  }
}
const profiles = JSON.parse(fs.readFileSync(path.join(root, 'data', 'marketplace-image-profiles.json'), 'utf8'));
if (profiles.length !== 22) failures.push(`market profiles: expected 22, found ${profiles.length}`);
for (const profile of profiles) {
  for (const lang of langs) {
    const localized = profile.i18n?.[lang];
    if (!localized?.country || !localized?.min || !localized?.note) failures.push(`market profile ${profile.id}: missing ${lang} country/min/note translation`);
  }
}
for (const id of ids) {
  const entry = catalog.find(x => x.id === id);
  if (!entry) failures.push(`catalog: ${id} missing`);
  else for (const lang of langs) if (!entry.name?.[lang] || !entry.desc?.[lang]) failures.push(`catalog: ${id} missing ${lang} name/description`);
  if (!routeMap[id]) failures.push(`routes: ${id} missing`);
for (const lang of langs) if (!routeMap[id]?.[lang]) failures.push(`routes: ${id} missing ${lang} slug`);
}
function decodeHtml(s) { return s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'); }
const sitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1]);
for (const id of ids) for (const lang of langs) {
  const slug = routeMap[id]?.[lang];
  if (!slug) continue;
  const filename = path.join(root, 'dist', lang, slug, 'index.html');
  if (!fs.existsSync(filename)) { failures.push(`${lang}/${slug}: missing built page`); continue; }
  const html = fs.readFileSync(filename, 'utf8');
  const visibleHtml = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
  if (/\bundefined\b|\[object Object\]/i.test(visibleHtml)) failures.push(`${lang}/${slug}: visible undefined/object string`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const desc = html.match(/<meta name="description" content="([^"]*)">/)?.[1] || '';
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1] || '';
  if (!title || title.length > 80) failures.push(`${lang}/${slug}: invalid title (${title.length})`);
  if (desc.length < 25 || desc.length > 180) failures.push(`${lang}/${slug}: description length ${desc.length}`);
  if (!canonical.endsWith(`/${lang}/${slug}`)) failures.push(`${lang}/${slug}: wrong canonical ${canonical}`);
  if ((html.match(/rel="alternate" hreflang=/g) || []).length !== 14) failures.push(`${lang}/${slug}: expected 13 hreflang + x-default`);
  if ((html.match(/<h1\b/g) || []).length !== 1) failures.push(`${lang}/${slug}: expected exactly one H1`);
  if (!html.includes('id="lang"') || !html.includes('APP_SLUGS')) failures.push(`${lang}/${slug}: localized language switch missing`);
  if (!html.includes('class="ad"')) failures.push(`${lang}/${slug}: discreet ad reserve missing`);
  const appPayload = html.match(/window\.APP_STRINGS=(\{[\s\S]*?\});window\.APP_COPY=(\{[\s\S]*?\});window\.APP_MARKETS=/);
  if (!appPayload) failures.push(`${lang}/${slug}: localized UI payload missing`);
  else {
    try {
      const ui = JSON.parse(appPayload[1]);
      const common = JSON.parse(appPayload[2]);
      for (const key of ['home','input','result','faq','ad','localNote','legal']) if (!ui[key]) failures.push(`${lang}/${slug}: missing UI translation ${key}`);
      for (const key of ['agentChecks','statusPass','statusCheck','auditDisclaimer','rightsNotice','quoteTaxNote','invalidBackup']) if (!common[key]) failures.push(`${lang}/${slug}: missing localized copy ${key}`);
    } catch (e) { failures.push(`${lang}/${slug}: malformed localized UI payload ${e.message}`); }
  }
  if (id === 'multi-market-image-kit') {
    const marketPayload = html.match(/window\.APP_MARKETS=(\[[\s\S]*?\]);/);
    const stringPayload = html.match(/window\.APP_STRINGS=(\{[\s\S]*?\});window\.APP_COPY=/);
    if (!marketPayload || !stringPayload) failures.push(`${lang}/${slug}: marketplace data or localized strings missing`);
    else {
      try {
        const embeddedMarkets = JSON.parse(marketPayload[1]);
        const embeddedStrings = JSON.parse(stringPayload[1]);
        if (embeddedMarkets.length !== 22) failures.push(`${lang}/${slug}: expected 22 marketplace entries`);
        if (embeddedMarkets.some(x => !x.countryLabel || !x.min || !x.note)) failures.push(`${lang}/${slug}: untranslated country or market rules`);
        for (const key of ['faq','mode','uploadImage','targetLabel','autoLong','autoFixed','manualTarget','noUpscaleNote']) if (!embeddedStrings[key]) failures.push(`${lang}/${slug}: missing localized image-tool string ${key}`);
        if (!html.includes('Automatic target') && lang === 'en') failures.push(`${lang}/${slug}: automatic-target explanation missing`);
      } catch (e) { failures.push(`${lang}/${slug}: malformed marketplace/string payload ${e.message}`); }
    }
  }
  const scriptBlocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
  for (const script of scriptBlocks) { try { new vm.Script(script); } catch (e) { failures.push(`${lang}/${slug}: inline JS syntax ${e.message}`); } }
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x => JSON.parse(x[1]));
  if (!schemas.some(x => x['@type'] === 'SoftwareApplication')) failures.push(`${lang}/${slug}: SoftwareApplication JSON-LD missing`);
  const faqSchema = schemas.find(x => x['@type'] === 'FAQPage');
  const visibleFaq = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(x => [decodeHtml(x[1]), decodeHtml(x[2])]);
  if (!faqSchema) failures.push(`${lang}/${slug}: FAQ JSON-LD missing`);
  if (visibleFaq.length !== 5) failures.push(`${lang}/${slug}: expected five visible FAQ pairs, found ${visibleFaq.length}`);
  if (!Array.isArray(faqSchema?.mainEntity) || faqSchema.mainEntity.length !== 5) failures.push(`${lang}/${slug}: expected five FAQ JSON-LD entries`);
  else if (visibleFaq.length === 5 && faqSchema.mainEntity.some((item, i) => item.name !== visibleFaq[i][0] || item.acceptedAnswer?.text !== visibleFaq[i][1])) failures.push(`${lang}/${slug}: visible FAQ and FAQ JSON-LD content differs`);
  const url = `https://www.pratix.io/${lang}/${slug}`;
  if (locs.filter(x => x === url).length !== 1) failures.push(`${lang}/${slug}: sitemap URL must appear exactly once`);
}
if (!fs.existsSync(path.join(root, 'dist', 'seller-pocket-sw.js'))) failures.push('seller offline service worker missing from build');
if (failures.length) throw new Error(failures.join('\n'));
console.log(`Five Pratix app validations passed: ${ids.length} tools × ${langs.length} locales, metadata, hreflang, JSON-LD, inline JS, route files and sitemap.`);

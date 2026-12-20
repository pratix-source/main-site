const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TOOLS } = require('./local-tool-registry');
const { loadTool, LANGUAGES, FAQ_COUNT } = require('./generate-local-tools');

const root = path.resolve(__dirname, '..');
const BASE_URL = 'https://www.pratix.io';
const sourceIndex = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const prerenderSource = fs.readFileSync(path.join(root, 'scripts/prerender.js'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const sitemap = fs.readFileSync(path.join(root, 'dist/sitemap.xml'), 'utf8');
const decodeHtml = text => text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

assert.match(packageJson.scripts.build, /node scripts\/generate-local-tools\.js/, 'build must run generate-local-tools.js');
assert.match(packageJson.scripts.test, /node scripts\/verify-local-tools\.js/, 'test must run verify-local-tools.js');
assert.ok(prerenderSource.includes("'tools/local-tools/pratix-tool-kit.css'"), 'shared tool kit stylesheet must be published');
const configuredRoutes = vercel.rewrites.length + (vercel.redirects || []).length + (vercel.headers || []).length;
assert.ok(configuredRoutes <= 2048, `Vercel route budget exceeded: ${configuredRoutes}/2048`);

let routeTotal = 0;
for (const tool of TOOLS) {
  const { data } = loadTool(tool);
  const keys = Object.keys(data.locales.en);
  for (const language of LANGUAGES) {
    const copy = data.locales[language];
    assert.ok(copy.pageTitle.length <= 60, `${tool.id}: ${language} pageTitle is ${copy.pageTitle.length} chars (max 60)`);
    const descRange = language === 'zh' ? [40, 80] : [120, 155];
    assert.ok(copy.metaDescription.length >= descRange[0] && copy.metaDescription.length <= descRange[1],
      `${tool.id}: ${language} metaDescription is ${copy.metaDescription.length} chars (${descRange.join('-')} required)`);
    for (let i = 1; i <= FAQ_COUNT; i += 1) {
      assert.ok(copy[`faqQ${i}`] && copy[`faqA${i}`], `${tool.id}: ${language} FAQ ${i} missing`);
    }
    assert.doesNotMatch(copy.privacyBody, /no data is sent|no information is sent|nothing is sent|hiçbir veri gönderilmez/i, `${tool.id}: ${language} overbroad privacy claim`);
  }

  // Homepage catalogue + localized slug map
  assert.match(sourceIndex, new RegExp(`"id": "${escapeRegExp(tool.id)}"`), `${tool.id} homepage tool card missing`);
  assert.match(sourceIndex, new RegExp(`"category": "${escapeRegExp(tool.category)}"`), `${tool.id} category missing`);
  const slugBlock = sourceIndex.match(new RegExp(`'${escapeRegExp(tool.id)}': \\{([^}]+)\\}`))?.[1];
  assert.ok(slugBlock, `${tool.id} localized slug map entry missing`);
  for (const language of LANGUAGES) {
    assert.match(slugBlock, new RegExp(`${language}: '${escapeRegExp(tool.slugs[language])}'`), `${tool.id}: ${language} slug mismatch`);
    assert.ok(sourceIndex.includes(data.locales[language].heroTitle), `${tool.id}: homepage title missing in ${language}`);
  }
  const toolEntry = sourceIndex.slice(sourceIndex.indexOf(`"id": "${tool.id}"`));
  const entryBlock = toolEntry.slice(0, toolEntry.indexOf('\n          {'));

  // Template safety: inline JavaScript must parse and must not talk to the network.
  const template = fs.readFileSync(path.join(root, 'tools', 'local-tools', tool.id, 'template.html'), 'utf8');
  const inlineScripts = [...template.matchAll(/<script(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(code => code.trim());
  assert.ok(inlineScripts.length >= 1, `${tool.id} application script missing`);
  for (const code of inlineScripts) {
    new Function(code);
    assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts/, `${tool.id} must process inputs locally`);
  }
  assert.match(template, /pratix-tool-kit\.css/, `${tool.id} must load the shared tool kit`);

  for (const language of LANGUAGES) {
    const slug = tool.slugs[language];
    const route = `${BASE_URL}/${language}/${slug}`;
    const html = fs.readFileSync(path.join(root, 'dist', language, slug, 'index.html'), 'utf8');
    assert.match(html, new RegExp(`<html\\s+lang="${language}"`), `${language} html lang missing`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${escapeRegExp(route)}">`), `${language} canonical mismatch`);
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `${language} should have one canonical`);
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]);
    for (const lang of LANGUAGES) assert.ok(alternates.some(([code, href]) => code === lang && href === `${BASE_URL}/${lang}/${tool.slugs[lang]}`), `${language} missing ${lang} hreflang`);
    assert.ok(alternates.some(([code, href]) => code === 'x-default' && href === `${BASE_URL}/en/${tool.slugs.en}`), `${language} missing x-default`);
    for (const meta of ['property="og:title"', 'property="og:description"', 'property="og:url"', 'name="twitter:title"', 'name="twitter:description"', 'name="description"']) {
      assert.ok(html.includes(meta), `${language} missing ${meta}`);
    }
    const appJson = html.match(/<script type="application\/ld\+json" data-seo-jsonld="true">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(appJson, `${language} SoftwareApplication schema missing`);
    const app = JSON.parse(appJson);
    assert.equal(app['@type'], 'SoftwareApplication');
    assert.equal(app.url, route);
    assert.equal(app.offers.price, '0');
    const faqJson = html.match(/<script type="application\/ld\+json" data-faq-jsonld="true">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(faqJson, `${language} FAQ schema missing`);
    const faq = JSON.parse(faqJson);
    assert.equal(faq['@type'], 'FAQPage');
    assert.equal(faq.mainEntity.length, FAQ_COUNT);
    const visibleFaq = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m => [decodeHtml(m[1]).trim(), decodeHtml(m[2]).trim()]);
    assert.equal(visibleFaq.length, FAQ_COUNT, `${language} should expose ${FAQ_COUNT} FAQ items`);
    assert.deepEqual(visibleFaq, faq.mainEntity.map(x => [x.name.trim(), x.acceptedAnswer.text.trim()]), `${language} FAQ visible text/schema mismatch`);
    assert.equal((html.match(/class="ad-slot"/g) || []).length, 2, `${language} discreet ad placeholders missing/duplicated`);
    assert.doesNotMatch(html, /\bundefined\b|__[A-Z][A-Z0-9_]*__/, `${language} page contains unresolved text`);
    assert.ok(html.includes(data.locales[language].heroDesc), `${language} hero copy missing`);
    assert.ok(html.includes(`data-pratix-tool="${tool.id}"`), `${language} tool id missing`);
    assert.ok(sitemap.includes(`<loc>${route}</loc>`), `sitemap missing ${language} route`);
    for (const suffix of ['', '/']) {
      const source = `/${language}/${slug}${suffix}`;
      assert.ok(vercel.rewrites.some(rule => rule.source === source && rule.destination === `/${language}/${slug}/index.html`), `Vercel rewrite missing ${source}`);
      routeTotal += 1;
    }
  }
  assert.ok(entryBlock.includes('"name"') && entryBlock.includes('"desc"'), `${tool.id} catalogue metadata missing`);
  assert.ok(prerenderSource.includes(`"${tool.id}"`), `${tool.id} must be listed in prerender localToolIds`);
}

// Marketplace fee calculator: presets must come from data/marketplace-fees.yml.
const { loadFees, toMarketList } = require('./lib/marketplace-fees');
const fees = loadFees(root);
const feeMarket = TOOLS.find(tool => tool.id === 'marketplace-fee-calculator');
assert.ok(feeMarket, 'marketplace-fee-calculator registry entry missing');
const feeTemplate = fs.readFileSync(path.join(root, 'tools', 'local-tools', feeMarket.id, 'template.html'), 'utf8');
assert.ok(feeTemplate.includes('const MARKETS=__MARKETS_JSON__;'), 'marketplace template must inject MARKETS from data/marketplace-fees.yml');
assert.doesNotMatch(feeTemplate, /commission:\d/, 'marketplace template must not hard-code commission values');
assert.ok(feeTemplate.includes('__RATES_UPDATED__'), 'marketplace template must show the rates update date');
assert.match(fees.updated, /^\d{4}-\d{2}-\d{2}$/, 'marketplace-fees.yml needs an ISO `updated` date');
const refreshScript = fs.readFileSync(path.join(root, 'scripts', 'refresh-marketplace-rates.py'), 'utf8');
assert.match(refreshScript, /marketplace-fees\.yml/, 'refresh script must write data/marketplace-fees.yml');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'monthly-marketplace-fees-refresh.yml'), 'utf8');
assert.match(workflow, /cron:\s*"[^"]+"/, 'monthly fee refresh workflow needs a schedule');
assert.match(workflow, /refresh-marketplace-rates\.py/, 'monthly fee refresh workflow must run the refresh script');
assert.match(packageJson.scripts['refresh:rates'] || '', /refresh-marketplace-rates\.py/, 'package.json must expose npm run refresh:rates');
for (const language of LANGUAGES) {
  const copy = dataForMarketplace().locales[language];
  assert.ok(copy.ratesUpdated && copy.ratesUpdated.includes('{date}'), `${language} ratesUpdated copy missing {date}`);
  const html = fs.readFileSync(path.join(root, 'dist', language, feeMarket.slugs[language], 'index.html'), 'utf8');
  assert.ok(html.includes(`<p class="rates-updated">${copy.ratesUpdated.replace('{date}', fees.updated)}</p>`), `${language} rates update line missing`);
  const injected = html.match(/const MARKETS=(\[[\s\S]*?\]);/)?.[1];
  assert.ok(injected, `${language} MARKETS preset missing`);
  assert.deepEqual(JSON.parse(injected), toMarketList(fees), `${language} MARKETS must match data/marketplace-fees.yml`);
}
console.log(`Marketplace fee presets verified from data/marketplace-fees.yml (${fees.markets.length} markets, updated ${fees.updated}).`);

function dataForMarketplace() { return loadTool(feeMarket).data; }
console.log(`Browser tool suite verified: ${TOOLS.length} tools × ${LANGUAGES.length} routes, SEO/FAQ/schema/sitemap/rewrite/local-processing checks passed (${configuredRoutes}/2048 configured routes).`);

const fs = require('node:fs');
const path = require('node:path');
const { getRouteMeta, applyRouteMeta } = require('../api/seo-route-meta');
const { applyPratixDesignLayer } = require('../api/pratix-design-layer');
const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const failures = [];
const proxied = config.rewrites.filter(x => x.destination.startsWith('/api/tool-proxy?target='));
for (const rule of proxied) {
  const route = new URLSearchParams(rule.destination.split('?')[1]).get('route');
  if (route !== rule.source) failures.push(`proxy route parameter does not match ${rule.source}`);
  if (/^\/(?:en|tr|de|fr|es|it|nl|sv|da|no|fi|zh|pt|pl|ru|ar|ja|ko)\//.test(rule.source) && !getRouteMeta(route)) failures.push(`localized proxy SEO route not recognized: ${rule.source}`);
}
const sample = getRouteMeta('/en/loan-calculator');
const page = applyRouteMeta('<html lang="en"><head><title>Old</title><meta name="description" content="old"><link rel="canonical" href="https://example.test/"></head><body></body></html>', sample);
if (!page.includes('<link rel="canonical" href="https://www.pratix.io/en/loan-calculator">')) failures.push('proxy canonical not replaced');
const brandedProxyPage = applyPratixDesignLayer('<html><head></head><body></body></html>');
if (!brandedProxyPage.includes('href="/pratix-standard.css"')) failures.push('shared Pratix visual layer missing from proxy page');
if ((applyPratixDesignLayer(brandedProxyPage).match(/pratix-standard\.css/g) || []).length !== 1) failures.push('shared Pratix visual layer was duplicated');
if ((brandedProxyPage.match(/data-pratix-theme-bootstrap=["']true["']/g) || []).length !== 1) failures.push('proxy page must receive exactly one theme bootstrap');
if ((brandedProxyPage.match(/src=["']\/pratix-theme\.js["']/g) || []).length !== 1) failures.push('proxy page must receive exactly one shared theme script');
if (brandedProxyPage.indexOf('data-pratix-theme-bootstrap') > brandedProxyPage.indexOf('</head>')) failures.push('theme bootstrap must be placed in the head before first paint');
if (!/<script defer src="\/pratix-theme\.js" data-pratix-theme-script="true"><\/script>/.test(brandedProxyPage)) failures.push('shared theme script should be deferred and carry its idempotency marker');
const rebrandedProxyPage = applyPratixDesignLayer(brandedProxyPage);
if ((rebrandedProxyPage.match(/data-pratix-theme-bootstrap=["']true["']/g) || []).length !== 1) failures.push('reapplying proxy visual layer duplicated the theme bootstrap');
if ((rebrandedProxyPage.match(/src=["']\/pratix-theme\.js["']/g) || []).length !== 1) failures.push('reapplying proxy visual layer duplicated the shared theme script');
const malformedHeadPage = applyPratixDesignLayer('<html><head><title>Tool</title><body class="app">');
if (!malformedHeadPage.includes('pratix-standard.css') || malformedHeadPage.indexOf('pratix-standard.css') > malformedHeadPage.indexOf('<body')) failures.push('shared visual layer not injected into page with implicit head close');
if ((page.match(/hreflang=/g) || []).length !== 14) failures.push('proxy hreflang set incomplete');
if (!page.includes('Free Loan Calculator')) failures.push('localized title override missing');
if ((page.match(/<h1\b/gi) || []).length !== 1) failures.push('missing proxy H1 was not added');
const duplicateH1Page = applyRouteMeta('<html><head></head><body><h1>First</h1><h1>Second</h1></body></html>', sample);
if ((duplicateH1Page.match(/<h1\b/gi) || []).length !== 1 || !duplicateH1Page.includes('<h2>Second</h2>')) failures.push('duplicate proxy H1 was not demoted');
const fallbackHeadingPage = applyRouteMeta('<html><head></head><body><nav><a>Brand</a></nav><main><section>Tool</section></main></body></html>', sample);
if (fallbackHeadingPage.indexOf('pratix-route-heading') < fallbackHeadingPage.indexOf('</nav>') || fallbackHeadingPage.indexOf('pratix-route-heading') > fallbackHeadingPage.indexOf('<main')) failures.push('proxy fallback H1 should follow the masthead and precede the tool workspace');
if (getRouteMeta('/pt/plan-measurement')) failures.push('unsupported Portuguese mobile route should not resolve to English metadata');
if (getRouteMeta('/pt/medicao-de-planta')) failures.push('nonexistent Portuguese mobile route should not resolve');
const sitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
for (const loc of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const route = new URL(loc[1]).pathname;
  if (route.split('/').filter(Boolean).length < 2) continue;
  const meta = getRouteMeta(route);
  if (meta && meta.title.length > 60) failures.push(`${route}: title exceeds 60 characters`);
  if (meta && (meta.description.length < 120 || meta.description.length > 155)) failures.push(`${route}: description length ${meta.description.length}`);
}
if (failures.length) throw new Error(failures.slice(0, 30).join('\n'));
console.log(`Proxy SEO checks passed: ${proxied.length} proxy rewrites carry their public route; locale metadata and canonical/hreflang injection tested.`);

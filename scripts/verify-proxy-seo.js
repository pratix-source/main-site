const fs = require('node:fs');
const path = require('node:path');
const { getRouteMeta, applyRouteMeta } = require('../api/seo-route-meta');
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
if ((page.match(/hreflang=/g) || []).length !== 14) failures.push('proxy hreflang set incomplete');
if (!page.includes('Free Loan Calculator')) failures.push('localized title override missing');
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

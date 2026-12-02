const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const id = 'creator-media-kit-generator';
const langs = ['en','tr','de','fr','es','it','nl','sv','da','no','fi','zh','pt'];
const failures = [];
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const catalogSource = home.match(/let PRATIX_TOOLS = (\[[\s\S]*?\]);/);
if (!catalogSource) failures.push('homepage tool catalog is missing');
else {
  const entry = JSON.parse(catalogSource[1]).find(x => x.id === id);
  if (!entry) failures.push('homepage catalog entry is missing');
  else {
    if (entry.category !== 'marketing') failures.push('tool must be categorized as marketing');
    for (const lang of langs) if (!entry.name[lang] || !entry.desc[lang]) failures.push(`catalog copy missing: ${lang}`);
  }
}
const slugs = home.match(/'creator-media-kit-generator':\s*\{([^}]+)\}/)?.[1] || '';
for (const lang of langs) if (!new RegExp(`${lang}:\\s*'${id}'`).test(slugs)) failures.push(`homepage localized route mapping missing: ${lang}`);
const packageNames = ['Story','Static post','Reel / Short','Dedicated video','Product integration','Bundle package','UGC-only package'];
const rewrites = JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8')).rewrites;
for (const lang of langs) for (const slash of ['', '/']) {
  const source = `/${lang}/${id}${slash}`;
  if (!rewrites.some(x => x.source === source && x.destination === `/tools/${id}/${lang}.html`)) failures.push(`Vercel rewrite missing: ${source}`);
}
for (const lang of langs) {
  const file = path.join(root,'dist','tools',id,`${lang}.html`);
  if (!fs.existsSync(file)) { failures.push(`${lang}: HTML output missing`); continue; }
  const html = fs.readFileSync(file,'utf8');
  if (!html.includes(`<html lang="${lang}">`)) failures.push(`${lang}: wrong HTML language`);
  if (!html.includes('<meta name="description"')) failures.push(`${lang}: meta description missing`);
  if (!html.includes(`href="https://www.pratix.io/${lang}/${id}"`)) failures.push(`${lang}: canonical missing`);
  if ((html.match(/rel="alternate" hreflang=/g)||[]).length !== 14) failures.push(`${lang}: expected 13 hreflang + x-default`);
  if (!html.includes('data-kit-package="6"')) failures.push(`${lang}: seven package editors missing`);
  if (!html.includes('id="mediaPhoto"') || !html.includes('id="photoPreview"')) failures.push(`${lang}: local photo picker missing`);
  for (const control of ['printKit','htmlKit','jsonKit','mediaKitHtml','mediaKitText']) if (!html.includes(control)) failures.push(`${lang}: ${control} feature missing`);
  if (!html.includes('window.print()') || !html.includes('application/json') || !html.includes('text/html')) failures.push(`${lang}: PDF/JSON/HTML exports missing`);
  if (!html.includes('FAQPage')) failures.push(`${lang}: FAQ schema missing`);
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>x.trim());
  for (const script of scripts) try { new vm.Script(script); } catch(e) { failures.push(`${lang}: inline JavaScript syntax: ${e.message}`); }
  let schemas=[];
  try { schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1])).flat(); }
  catch(e) { failures.push(`${lang}: invalid JSON-LD: ${e.message}`); }
  const faq=schemas.find(x=>x['@type']==='FAQPage');
  const visible=[...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)];
  if (!faq || !visible.length || faq.mainEntity.length!==visible.length) failures.push(`${lang}: visible FAQ / FAQPage count mismatch`);
  for (let i=0;i<Math.min(faq?.mainEntity?.length||0,visible.length);i++) {
    if (faq.mainEntity[i].name!==visible[i][1] || faq.mainEntity[i].acceptedAnswer.text!==visible[i][2]) failures.push(`${lang}: FAQ JSON-LD does not match visible FAQ ${i+1}`);
  }
}
const sitemap=fs.readFileSync(path.join(root,'dist','sitemap.xml'),'utf8');
for (const lang of langs) if ((sitemap.match(new RegExp(`<loc>https://www\\.pratix\\.io/${lang}/${id}</loc>`,'g'))||[]).length!==1) failures.push(`sitemap URL missing/duplicated: ${lang}`);
if (failures.length) throw new Error(failures.slice(0,40).join('\n'));
console.log(`Creator Media Kit validation passed: ${langs.length} localized routes, catalogue/category, metadata, FAQ, seven packages, exports, Vercel routes, sitemap and inline JS.`);

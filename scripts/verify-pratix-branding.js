const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const stylesheet = fs.readFileSync(path.join(root, 'pratix-standard.css'), 'utf8');
const themeScript = fs.readFileSync(path.join(root, 'pratix-theme.js'), 'utf8');
const failures = [];
const toolPages = [];

function collectHtml(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectHtml(file);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.html')) continue;
    const relative = path.relative(dist, file).split(path.sep).join('/');
    if (relative === 'index.html' || /^[a-z]{2}\/index\.html$/.test(relative) || relative === 'google6ddf2b84ffac0dd8.html') continue;
    toolPages.push({ file, relative, html: fs.readFileSync(file, 'utf8') });
  }
}

collectHtml(dist);
if (!toolPages.length) failures.push('No built tool pages were found.');

for (const page of toolPages) {
  const links = page.html.match(/<link\b[^>]*href=["'][^"']*pratix-standard\.css(?:[?#][^"']*)?["'][^>]*>/gi) || [];
  if (links.length !== 1) failures.push(`${page.relative}: expected exactly one shared Pratix stylesheet link, found ${links.length}`);
  if (!/<h1\b/i.test(page.html)) failures.push(`${page.relative}: tool page has no H1 title`);
  const bootstraps = page.html.match(/data-pratix-theme-bootstrap=["']true["']/gi) || [];
  if (bootstraps.length !== 1) failures.push(`${page.relative}: expected one early theme bootstrap, found ${bootstraps.length}`);
  const themeScripts = page.html.match(/<script\b[^>]*src=["']\/pratix-theme\.js["'][^>]*>/gi) || [];
  if (themeScripts.length !== 1) failures.push(`${page.relative}: expected one shared theme script, found ${themeScripts.length}`);
}

const requiredRules = [
  'body:not([data-pratix-hub]) header',
  'body:not([data-pratix-hub]) h1',
  '.pratix-masthead',
  '.pratix-all-tools-link',
  'header:has(h1)',
  '.pratix-route-heading',
  '#prerendered-seo-content',
  'select[id*="lang" i]',
  'header a[hreflang]',
  'html[data-pratix-theme="dark"]',
  'html[data-pratix-theme="dark"] body:not([data-pratix-hub]) #builder',
  '#builder :is(.badge, .history-item, .preview)',
  '.pratix-theme-toggle',
  '.pratix-theme-toggle svg',
  ':has(> :only-child)',
  'main h1',
  '.pratix-masthead label:has(select',
  'data-pratix-tool="gps-area-measurer"] .pratix-masthead label:has(select)',
  '.privacy, .legal-notice, .disclaimer',
  'body:not([data-pratix-hub])[data-pratix-tool] main > :is(section, div)',
  '.stat, .note, .stats > div, .result, main > article, main > aside',
  'data-pratix-tool="territory-csv-auditor"] main :is(.grid, #status)',
  'data-pratix-tool="territory-csv-auditor"] main :is(input[type="file"], textarea)',
  'data-pratix-tool="territory-csv-auditor"] main > section.card:first-child textarea#poly',
  'html[data-pratix-theme="dark"] body:not([data-pratix-hub]) .pratix-masthead a:first-child',
  ':is(.notice, .limit, .warning, .alert, .info, .privacy',
];
for (const rule of requiredRules) {
  if (!stylesheet.includes(rule)) failures.push(`Shared design system is missing required rule: ${rule}`);
}
for (const locale of ['da', 'de', 'en', 'es', 'fi', 'fr', 'it', 'nl', 'no', 'pt', 'sv', 'tr', 'zh']) {
  const quoteTemplate = fs.readFileSync(path.join(root, `tools/local-tools/quote-pdf-builder/${locale}.html`), 'utf8');
  if (!quoteTemplate.includes('class="wrap nav tool-controls"')) failures.push(`Quote PDF builder (${locale}) brand and locale controls must share one toolbar host.`);
  const hreflangTemplate = fs.readFileSync(path.join(root, `tools/hreflang-sitemap-auditor/${locale}.html`), 'utf8');
  const hreflangHeader = hreflangTemplate.match(/<header\b[\s\S]*?<\/header>/i)?.[0] || '';
  if (!hreflangHeader.includes('<header class="tool-controls">') || /<nav><a href=[^>]*>Pratix\.io<\/a>/.test(hreflangHeader)) failures.push(`Hreflang header (${locale}) must have one brand and a single shared controls row.`);
  const territoryTemplate = fs.readFileSync(path.join(root, `tools/local-tools/territory-csv-auditor/${locale}.html`), 'utf8');
  if (!territoryTemplate.includes('<header class="tool-controls">')) failures.push(`Territory CSV Auditor (${locale}) brand and controls must share one toolbar host.`);
}
if (/body:has\(nav\.nav\):not\(\.light\)/.test(stylesheet)) {
  failures.push('A navigation class must not be treated as a dark-mode setting.');
}
if (/body:not\(\[data-pratix-hub\]\)\s+header\s*\{/.test(stylesheet)) failures.push('Shared masthead rules must not style every semantic content header.');
if (!themeScript.includes("host.classList.add('pratix-masthead')") || !themeScript.includes('nativeToggle.replaceWith(button)') || !themeScript.includes("document.querySelectorAll('#themeBtn, #theme')")) failures.push('Theme script must mark the language-control masthead and reuse native theme controls.');
if (!themeScript.includes('normalizePratixHeading') || !themeScript.includes("seoSection.remove()")) failures.push('Theme script must merge fallback H1 content into an existing tool hero.');
if (!themeScript.includes('new MutationObserver') || !themeScript.includes('existingH1')) failures.push('Theme script must normalize late-rendered tool titles and remove duplicate SEO headings.');
if (!themeScript.includes('allToolsLink.href = `/${language}/`') || !themeScript.includes('existingAllToolsLink.href = `/${language}/`') || !themeScript.includes('const isHomePage = /^\\/(?:[a-z]{2})?\\/?$/i.test(location.pathname)') || !themeScript.includes('&& !isHomePage') || !themeScript.includes('querySelectorAll(\'aside, .ad,') || !themeScript.includes('removeExtraAdPlaceholders')) failures.push('Theme script must keep localized tool navigation off home headers and remove only duplicate ad placeholders.');
if (!fs.existsSync(path.join(dist, 'pratix-theme.js'))) failures.push('Shared theme script missing from build output.');

if (failures.length) throw new Error(failures.slice(0, 40).join('\n'));
console.log(`Pratix visual-system checks passed: ${toolPages.length} tool pages each load one shared stylesheet and persistent theme script with common title, header, language-control and dark-mode rules.`);

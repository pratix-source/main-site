const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const stylesheet = fs.readFileSync(path.join(root, 'pratix-standard.css'), 'utf8');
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
  'select[id*="lang" i]',
  'header a[hreflang]',
  'html[data-pratix-theme="dark"]',
  '.pratix-theme-toggle',
];
for (const rule of requiredRules) {
  if (!stylesheet.includes(rule)) failures.push(`Shared design system is missing required rule: ${rule}`);
}
if (/body:has\(nav\.nav\):not\(\.light\)/.test(stylesheet)) {
  failures.push('A navigation class must not be treated as a dark-mode setting.');
}
if (!fs.existsSync(path.join(dist, 'pratix-theme.js'))) failures.push('Shared theme script missing from build output.');

if (failures.length) throw new Error(failures.slice(0, 40).join('\n'));
console.log(`Pratix visual-system checks passed: ${toolPages.length} tool pages each load one shared stylesheet and persistent theme script with common title, header, language-control and dark-mode rules.`);

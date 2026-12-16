const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const languages = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const start = html.indexOf('const TRANSLATIONS = {');
const end = html.indexOf('\n    };', start);
assert.ok(start >= 0 && end > start, 'homepage translation object missing');
const translationObject = new Function(html.slice(start, end).replace('const TRANSLATIONS =', 'return') + '\n};')();
assert.deepEqual(Object.keys(translationObject).sort(), [...languages].sort(), 'homepage language coverage changed');
const analyticsTerms = {
  en: /analytics/i, tr: /analiz/i, de: /analysen/i, fr: /analyse/i, es: /anal[ií]tica/i,
  it: /analisi/i, nl: /analyses/i, sv: /webbplatsanalys/i, da: /analyse/i, no: /webanalyse/i,
  fi: /analytiikka/i, zh: /分析/, pt: /análise/i,
};
const browserTerms = {
  en: /browser/i, tr: /tarayıcı/i, de: /browser/i, fr: /navigateur/i, es: /navegador/i,
  it: /browser/i, nl: /browser/i, sv: /webbläsare/i, da: /browser/i, no: /nettleser/i,
  fi: /selaim/i, zh: /浏览器/, pt: /navegador/i,
};
for (const language of languages) {
  const copy = translationObject[language];
  assert.match(copy.heroDesc, browserTerms[language], `${language} should scope local processing to browser tools`);
  assert.match(copy.heroDesc, analyticsTerms[language], `${language} hero must disclose possible site analytics`);
  assert.match(copy.footerText, analyticsTerms[language], `${language} footer must disclose possible site analytics`);
  assert.ok(copy.badge1 && copy.badge2);
  assert.doesNotMatch(`${copy.heroDesc} ${copy.footerText} ${copy.badge1} ${copy.badge2}`, /no data collection|100% client-side|all tools run client-side|hiç veri toplanm|veri toplanmıyor|keine datenerfassung|aucune collecte de données/i, `${language} retains an overbroad privacy claim`);
}
assert.match(html, /Many tools process inputs in your browser; service-backed tools may work differently/);
assert.match(html, /Standard website analytics may collect page-usage information/);
assert.doesNotMatch(html, /100% Client-Side Processing|No Data Collection|All tools run client-side securely|Everything runs safely directly in your browser/);
for (const [relative, phrase] of [
  ['tools/local-tools/arduino-pin-checker/en.html', 'Pratix may collect standard site-usage analytics'],
  ['tools/local-tools/quote-pdf-builder/en.html', 'Pratix may still collect standard website-usage analytics'],
]) {
  const source = fs.readFileSync(path.join(root, relative), 'utf8');
  assert.ok(source.includes(phrase), `${relative} should distinguish tool inputs from site analytics`);
  assert.doesNotMatch(source, /No data is sent to a server|No information is sent to a server/i, `${relative} retains a broad no-data claim`);
}
const imageLocales = JSON.parse(fs.readFileSync(path.join(root, 'data/image-resize-editor-locales.json'), 'utf8'));
for (const language of languages) {
  const privacy = imageLocales.locales[language].privacyBody;
  assert.match(privacy, /image|bild|billede|photo|archivo|imagen|immagin|imagens|afbeeld|kuva|图片|görsel/i, `${language} privacy copy should identify image files`);
  assert.doesNotMatch(privacy, /nothing is sent|no data is sent|no information is sent|hiçbir veri gönderilmez/i);
}
console.log(`Privacy scope verified: homepage disclosures in ${languages.length} locales; image/tool-input claims remain distinct from site analytics.`);

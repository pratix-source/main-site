const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const toolId = 'bilingual-invoice-receipt';
const dir = path.join(root, 'tools', 'local-tools', toolId);
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', `${toolId}-locales.json`), 'utf8'));
const template = fs.readFileSync(path.join(dir, 'template.html'), 'utf8');
const slugs = {
  en: 'bilingual-invoice-receipt-builder', tr: 'cift-dilli-fatura-tahsilat-makbuzu', de: 'zweisprachiger-rechnungsbeleg-generator',
  fr: 'facture-recu-paiement-bilingue', es: 'generador-factura-recibo-bilingue', it: 'generatore-fattura-ricevuta-bilingue',
  nl: 'tweetalige-factuur-betalingsbewijs', sv: 'tvaprakig-faktura-betalningskvitto', da: 'tosproget-faktura-betalingskvittering',
  no: 'tospraklig-faktura-betalingskvittering', fi: 'kaksikielinen-lasku-maksukuitti', zh: 'shuangyu-fapiao-fukuan-pingzheng',
  pt: 'fatura-recibo-pagamento-bilingue',
};
const languageNames = { en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', nl: 'Nederlands', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', zh: '中文', pt: 'Português' };
const ui = {
  en: { allTools: 'All tools', language: 'Language', documentType: 'Document type', paymentSection: 'Payment details', disclaimerTitle: 'Important limitations' },
  tr: { allTools: 'Tüm araçlar', language: 'Dil', documentType: 'Belge türü', paymentSection: 'Ödeme bilgileri', disclaimerTitle: 'Önemli sınırlamalar' },
  de: { allTools: 'Alle Tools', language: 'Sprache', documentType: 'Dokumenttyp', paymentSection: 'Zahlungsdetails', disclaimerTitle: 'Wichtige Einschränkungen' },
  fr: { allTools: 'Tous les outils', language: 'Langue', documentType: 'Type de document', paymentSection: 'Détails du paiement', disclaimerTitle: 'Limites importantes' },
  es: { allTools: 'Todas las herramientas', language: 'Idioma', documentType: 'Tipo de documento', paymentSection: 'Datos del pago', disclaimerTitle: 'Limitaciones importantes' },
  it: { allTools: 'Tutti gli strumenti', language: 'Lingua', documentType: 'Tipo di documento', paymentSection: 'Dettagli di pagamento', disclaimerTitle: 'Limitazioni importanti' },
  nl: { allTools: 'Alle tools', language: 'Taal', documentType: 'Documenttype', paymentSection: 'Betalingsgegevens', disclaimerTitle: 'Belangrijke beperkingen' },
  sv: { allTools: 'Alla verktyg', language: 'Språk', documentType: 'Dokumenttyp', paymentSection: 'Betalningsuppgifter', disclaimerTitle: 'Viktiga begränsningar' },
  da: { allTools: 'Alle værktøjer', language: 'Sprog', documentType: 'Dokumenttype', paymentSection: 'Betalingsoplysninger', disclaimerTitle: 'Vigtige begrænsninger' },
  no: { allTools: 'Alle verktøy', language: 'Språk', documentType: 'Dokumenttype', paymentSection: 'Betalingsopplysninger', disclaimerTitle: 'Viktige begrensninger' },
  fi: { allTools: 'Kaikki työkalut', language: 'Kieli', documentType: 'Asiakirjan tyyppi', paymentSection: 'Maksutiedot', disclaimerTitle: 'Tärkeät rajoitukset' },
  zh: { allTools: '所有工具', language: '语言', documentType: '文档类型', paymentSection: '付款信息', disclaimerTitle: '重要限制' },
  pt: { allTools: 'Todas as ferramentas', language: 'Idioma', documentType: 'Tipo de documento', paymentSection: 'Dados do pagamento', disclaimerTitle: 'Limitações importantes' },
};
function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function scriptJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}
function makeFaqSchema(copy) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5].map((i) => ({ '@type': 'Question', name: copy[`faqQ${i}`], acceptedAnswer: { '@type': 'Answer', text: copy[`faqA${i}`] } })),
  };
}
function buildPage(language) {
  const copy = data.locales[language];
  if (!copy) throw new Error(`Missing locale: ${language}`);
  const canonical = `https://www.pratix.io/${language}/${slugs[language]}`;
  const alternates = Object.entries(slugs).map(([lang, slug]) => `<link rel="alternate" hreflang="${lang}" href="https://www.pratix.io/${lang}/${slug}">`).join('\n  ')
    + `\n  <link rel="alternate" hreflang="x-default" href="https://www.pratix.io/en/${slugs.en}">`;
  const appSchema = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: copy.heroTitle, description: copy.metaDescription,
    url: canonical, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'Pratix.io', url: 'https://www.pratix.io/' },
  };
  const faqBlocks = [1, 2, 3, 4, 5].map((i) => `<details><summary>${escapeHtml(copy[`faqQ${i}`])}</summary><p>${escapeHtml(copy[`faqA${i}`])}</p></details>`).join('\n      ');
  const values = {
    LANG: language, SEO_TITLE: copy.pageTitle, SEO_DESC: copy.metaDescription, CANONICAL: canonical, ALT_LINKS: alternates,
    APP_SCHEMA: `<script type="application/ld+json" data-seo-jsonld="true">${scriptJson(appSchema)}</script>`,
    FAQ_SCHEMA: `<script type="application/ld+json" data-faq-jsonld="true">${scriptJson(makeFaqSchema(copy))}</script>`,
    LANGUAGE_OPTIONS: Object.entries(languageNames).map(([lang, name]) => `<option value="${lang}"${lang === language ? ' selected' : ''}>${name} (${lang.toUpperCase()})</option>`).join(''),
    FAQ_BLOCKS: faqBlocks, COPY_JSON: scriptJson(copy), ROUTES_JSON: scriptJson(slugs),
    HERO_KICKER: copy.heroKicker, HERO_TITLE: copy.heroTitle, HERO_DESC: copy.heroDesc, FORM_TITLE: copy.formTitle,
    DOCUMENT_TYPE: ui[language].documentType, MODE_INVOICE: copy.modeInvoice, MODE_RECEIPT: copy.modeReceipt,
    SELLER_SECTION: copy.sellerSection, SELLER_NAME: copy.sellerName, SELLER_ADDRESS: copy.sellerAddress, SELLER_EMAIL: copy.sellerEmail,
    CUSTOMER_SECTION: copy.customerSection, CUSTOMER_NAME: copy.customerName, CUSTOMER_ADDRESS: copy.customerAddress,
    INVOICE_NUMBER: copy.invoiceNumber, INVOICE_DATE: copy.invoiceDate, DUE_DATE: copy.dueDate, CURRENCY: copy.currency,
    ITEMS_SECTION: copy.itemsSection, ADD_ITEM: copy.addItem, DISCOUNT: copy.discount, TAX: copy.tax,
    PAYMENT_SECTION: ui[language].paymentSection, AMOUNT_PAID: copy.amountPaid, PAYMENT_DATE: copy.paymentDate,
    PAYMENT_METHOD: copy.paymentMethod, PAYMENT_REFERENCE: copy.paymentReference, NOTES: copy.notes,
    PRINT_PDF: copy.printPdf, RESET: copy.reset, STATUS_READY: copy.statusReady, PREVIEW_TITLE: copy.previewTitle,
    DOC_DISCLAIMER: copy.documentDisclaimer, HOW_TITLE: copy.howTitle, HOW_BODY: copy.howBody,
    DISCLAIMER_TITLE: ui[language].disclaimerTitle, DISCLAIMER: copy.disclaimer, FAQ_TITLE: copy.faqTitle,
    FOOTER: copy.footer, AD_LABEL: copy.adLabel, PRIVACY_BANNER: copy.privacyBanner,
    ALL_TOOLS: ui[language].allTools, LANGUAGE_LABEL: ui[language].language,
  };
  const rawMarkup = new Set(['ALT_LINKS', 'APP_SCHEMA', 'FAQ_SCHEMA', 'LANGUAGE_OPTIONS', 'FAQ_BLOCKS', 'COPY_JSON', 'ROUTES_JSON']);
  let html = template;
  for (const [key, value] of Object.entries(values)) html = html.replaceAll(`__${key}__`, rawMarkup.has(key) ? String(value) : escapeHtml(value));
  const unresolved = html.match(/__[A-Z][A-Z0-9_]*__/g);
  if (unresolved) throw new Error(`Unresolved placeholders for ${language}: ${[...new Set(unresolved)].join(', ')}`);
  return html;
}

for (const language of data.languages) {
  if (!slugs[language] || !ui[language]) throw new Error(`Missing route or UI support: ${language}`);
  fs.writeFileSync(path.join(dir, `${language}.html`), buildPage(language));
}
console.log(`Generated ${data.languages.length} localized ${toolId} pages.`);

// Integrates the finance/marketing calculators that live in tools/local-tools into:
// vercel.json (rewrites, legacy 301 redirects, security headers), index.html (catalogue + slug map),
// scripts/local-tool-registry.js, scripts/prerender.js and seo-copy.js title overrides.
// Idempotent: safe to re-run.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const LANGUAGES = ['en', 'tr', 'de', 'fr', 'es', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'zh', 'pt'];
const LEGACY_REDIRECTS = [
  ['/vatcalculator', '/en/vat-calculator'],
  ['/tools/vat-calculator.html', '/en/vat-calculator'],
  ['/autoloancalculator', '/en/auto-loan-calculator'],
  ['/tools/auto-loan-calculator.html', '/en/auto-loan-calculator'],
  ['/retirementsavingscalculator', '/en/retirement-savings-calculator'],
  ['/tools/retirement-savings-calculator.html', '/en/retirement-savings-calculator'],
];
const LEGACY_REWRITE_PREFIXES = ['/vatcalculator', '/autoloancalculator', '/retirementsavingscalculator', '/loancalculator'];

const TOOLS = [
  {
    id: 'auto-loan-calculator', category: 'finance', icon: 'car',
    name: { en: 'Auto Loan Calculator', tr: 'Araç Kredisi Hesaplayıcı', de: 'Autokredit-Rechner', fr: 'Calculateur de prêt auto', es: 'Calculadora de préstamo auto', it: 'Calcolatore prestito auto', nl: 'Autolening-calculator', sv: 'Billånskalkylator', da: 'Billånsberegner', no: 'Billånskalkulator', fi: 'Autolainalaskuri', zh: '汽车贷款计算器', pt: 'Calculadora de crédito auto' },
    desc: {
      en: 'Estimate car loan monthly payments, total interest and payoff time with taxes, trade-in and extra payments. Includes an amortization table and balance chart.',
      tr: 'Vergi, takas ve ek ödemelerle araç kredisi taksitini, toplam faizi ve kapanış süresini hesaplayın. Ödeme planı tablosu ve bakiye grafiği dahil.',
      de: 'Schätzen Sie die Monatsrate, die Gesamtzinsen und die Laufzeit eines Autokredits mit Steuern, Inzahlungnahme und Sondertilgungen. Mit Tilgungsplan und Saldendiagramm.',
      fr: 'Estimez les mensualités, le coût total et la durée d’un prêt auto avec taxes, reprise et remboursements anticipés. Tableau d’amortissement et graphique inclus.',
      es: 'Estima la cuota mensual, los intereses totales y la duración de un préstamo de auto con impuestos, parte de pago y pagos extra. Incluye tabla de amortización y gráfico.',
      it: 'Stima la rata mensile, gli interessi totali e la durata di un prestito auto con tasse, permuta e rate extra. Piano di ammortamento e grafico inclusi.',
      nl: 'Schat de maandlast, totale rente en looptijd van een autolening met btw, inruil en extra aflossingen. Met aflossingsschema en saldo-overzicht.',
      sv: 'Beräkna månadskostnaden, totala räntan och återbetalningstiden för ett billån med skatter, inbyte och extra amorteringar. Med amorteringsplan och diagram.',
      da: 'Beregn månedlig ydelse, samlede renter og tilbagebetalingstid for et billån med afgifter, indbytte og ekstra afdrag. Med amortiseringsplan og graf.',
      no: 'Beregn månedlig betaling, totale renter og nedbetalingstid for et billån med avgifter, innbytte og ekstra nedbetalinger. Med nedbetalingsplan og graf.',
      fi: 'Laske autolainan kuukausierä, korot ja takaisinmaksuaika verot, vaihtoauto ja ylimääräiset lyhennykset huomioiden. Lyhennystaulukko ja kuvaaja mukana.',
      zh: '计算含税费、置换抵扣与提前还款的汽车贷款月供、总利息和还款周期，附还款计划表与余额图表。',
      pt: 'Estime a prestação mensal, os juros totais e o prazo de um crédito auto com impostos, retoma e pagamentos extra. Inclui tabela de amortização e gráfico.',
    },
    slugs: { en: 'auto-loan-calculator', tr: 'arac-kredisi-hesaplayici', de: 'autokredit-rechner', fr: 'calculateur-pret-auto', es: 'calculadora-prestamo-auto', it: 'calcolatore-prestito-auto', nl: 'autolening-calculator', sv: 'billanskalkylator', da: 'billaansberegner', no: 'billanskalkulator', fi: 'autolainalaskuri', zh: 'qiche-daikuan-jisuanqi', pt: 'calculadora-credito-auto' },
    title: { en: 'Free Auto Loan Calculator — Car Payment & Payoff', tr: 'Araç Kredisi Hesaplama — Aylık Taksit ve Toplam Maliyet', de: 'Autokredit-Rechner — Monatsrate und Gesamtkosten', fr: 'Calculateur de prêt auto — Mensualité et coût total', es: 'Calculadora de préstamo auto — Cuota y coste total', it: 'Calcolatore prestito auto — Rata e costo totale', nl: 'Autolening-calculator — Maandlast en totale kosten', sv: 'Billånskalkylator — Månadskostnad och totalkostnad', da: 'Billånsberegner — Månedlig ydelse og samlet pris', no: 'Billånskalkulator — Månedlig betaling og totalkostnad', fi: 'Autolainalaskuri — Kuukausierä ja kokonaiskustannus', zh: '免费汽车贷款计算器 — 月供与总成本', pt: 'Calculadora de crédito auto — Prestação e custo total' },
  },
  {
    id: 'retirement-savings-calculator', category: 'finance', icon: 'piggy-bank',
    name: { en: 'Retirement Savings Calculator', tr: 'Emeklilik Tasarrufu Hesaplayıcı', de: 'Altersvorsorge-Rechner', fr: 'Calculateur d’épargne retraite', es: 'Calculadora de ahorro para la jubilación', it: 'Calcolatore risparmio pensione', nl: 'Pensioenspaar-calculator', sv: 'Pensionssparkalkylator', da: 'Pensionsopsparingsberegner', no: 'Pensjonssparingskalkulator', fi: 'Eläkesäästölaskuri', zh: '退休储蓄计算器', pt: 'Calculadora de poupança para a reforma' },
    desc: {
      en: 'Project your retirement fund from age, monthly savings and expected return — in today’s money and with inflation. See the monthly income it could support.',
      tr: 'Yaşınıza, aylık tasarrufunuza ve beklenen getiriye göre emeklilik birikiminizi bugünkü paranızla ve enflasyonlu olarak görün. Aylık gelir potansiyelini hesaplayın.',
      de: 'Projizieren Sie Ihr Altersvorsorgekapital aus Alter, Sparrate und erwarteter Rendite – in heutiger Kaufkraft und mit Inflation. Sehen Sie das mögliche Monatseinkommen.',
      fr: 'Projetez votre capital retraite selon votre âge, votre épargne mensuelle et le rendement attendu – en euros actuels et avec inflation. Estimez le revenu mensuel possible.',
      es: 'Proyecta tu ahorro para la jubilación según tu edad, ahorro mensual y rentabilidad esperada, en dinero actual y con inflación. Ve el ingreso mensual posible.',
      it: 'Proietta il capitale per la pensione in base a età, risparmio mensile e rendimento atteso, in valore attuale e con inflazione. Vedi la rendita mensile possibile.',
      nl: 'Bereken je pensioenkapitaal op basis van leeftijd, maandelijkse spaarrente en verwacht rendement – in huidige koopkracht en met inflatie. Zie het mogelijke maandinkomen.',
      sv: 'Prognostisera ditt pensionssparande utifrån ålder, månadssparande och förväntad avkastning – i dagens penningvärde och med inflation. Se möjlig månadsinkomst.',
      da: 'Fremskriv din pensionsopsparing ud fra alder, månedligt opsparingsbeløb og forventet afkast – i nutidskroner og med inflation. Se mulig månedlig indkomst.',
      no: 'Fremskriv pensjonssparingen din ut fra alder, månedlig sparing og forventet avkastning – i dagens kroner og med inflasjon. Se mulig månedlig inntekt.',
      fi: 'Ennakoi eläkesäästösi iän, kuukausisäästön ja odotetun tuoton perusteella – nykyrahassa ja inflaatiolla. Näe mahdollinen kuukausitulo.',
      zh: '根据年龄、每月储蓄和预期回报预测退休资金，提供当前购买力与含通胀两种结果，并估算可支持的月收入。',
      pt: 'Projete a sua poupança para a reforma com base na idade, poupança mensal e rentabilidade esperada, em valor atual e com inflação. Veja o rendimento mensal possível.',
    },
    slugs: { en: 'retirement-savings-calculator', tr: 'emeklilik-tasarrufu-hesaplayici', de: 'altersvorsorge-rechner', fr: 'calculateur-epargne-retraite', es: 'calculadora-ahorro-jubilacion', it: 'calcolatore-risparmio-pensione', nl: 'pensioenspaar-calculator', sv: 'pensionsspar-kalkylator', da: 'pensionsopsparing-beregner', no: 'pensjonssparing-kalkulator', fi: 'elakesaastolaskuri', zh: 'tuixiu-chuxu-jisuanqi', pt: 'calculadora-poupanca-reforma' },
    title: { en: 'Free Retirement Savings Calculator — 401k & Pension', tr: 'Emeklilik Tasarrufu Hesaplama — Aylık Gelir Tahmini', de: 'Altersvorsorge-Rechner — Monatliche Rente schätzen', fr: 'Calculateur d’épargne retraite — Revenu mensuel', es: 'Calculadora de jubilación — Ingreso mensual', it: 'Calcolatore pensione — Rendita mensile', nl: 'Pensioenspaar-calculator — Maandelijks inkomen', sv: 'Pensionssparkalkylator — Månadsinkomst', da: 'Pensionsopsparing — Månedlig indkomst', no: 'Pensjonssparing — Månedlig inntekt', fi: 'Eläkesäästölaskuri — Kuukausitulo', zh: '免费退休储蓄计算器 — 每月收入估算', pt: 'Calculadora de reforma — Rendimento mensal' },
  },
  {
    id: 'vat-calculator', category: 'finance', icon: 'receipt',
    name: { en: 'VAT Calculator', tr: 'KDV Hesaplama', de: 'MwSt-Rechner', fr: 'Calculateur de TVA', es: 'Calculadora de IVA', it: 'Calcolatore IVA', nl: 'Btw-calculator', sv: 'Momskalkylator', da: 'Momsberegner', no: 'MVA-kalkulator', fi: 'ALV-laskuri', zh: '增值税计算器', pt: 'Calculadora de IVA' },
    desc: {
      en: 'Add or remove VAT at common or custom rates. Get the net amount, VAT and gross total instantly, with invoice-ready line items and copy.',
      tr: 'KDV’yi yaygın veya özel oranlarla ekleyin ya da çıkarın. Net tutarı, KDV’yi ve brüt toplamı anında görün; faturaya hazır satırlar ve kopyalama.',
      de: 'MwSt. mit Standard- oder eigenen Sätzen aufschlagen oder herausrechnen. Nettobetrag, Steuer und Brutto sofort, mit rechnungsfertigen Positionen.',
      fr: 'Ajoutez ou retirez la TVA avec des taux courants ou personnalisés. Montant HT, TVA et TTC instantanés, avec lignes prêtes pour facture.',
      es: 'Añade o quita el IVA con tipos comunes o personalizados. Neto, IVA y total al instante, con líneas listas para factura.',
      it: 'Aggiungi o scorpora l’IVA con aliquote comuni o personalizzate. Netto, IVA e lordo subito, con righe pronte per fattura.',
      nl: 'Tel btw op of haal btw eruit met gangbare of eigen tarieven. Netto, btw en bruto direct, met regels die klaar zijn voor de factuur.',
      sv: 'Lägg till eller dra av moms med vanliga eller egna satser. Netto, moms och brutto direkt, med fakturaklara rader.',
      da: 'Læg moms til eller træk moms fra med almindelige eller egne satser. Netto, moms og brutto med det samme, med fakturaklare linjer.',
      no: 'Legg til eller trekk fra MVA med vanlige eller egne satser. Netto, MVA og brutto umiddelbart, med fakturak­lare linjer.',
      fi: 'Lisää ALV tai poista se yleisillä tai omilla kannoilla. Netto, ALV ja bruttosumma heti, laskuvalmiilla riveillä.',
      zh: '按常用或自定义税率加算或反算增值税，即时得出不含税金额、税额与含税总额，并可复制发票明细。',
      pt: 'Adicione ou retire o IVA com taxas comuns ou personalizadas. Líquido, IVA e total na hora, com linhas prontas para fatura.',
    },
    slugs: { en: 'vat-calculator', tr: 'kdv-hesaplama', de: 'mwst-rechner', fr: 'calculateur-tva', es: 'calculadora-iva', it: 'calcolatore-iva', nl: 'btw-calculator', sv: 'moms-kalkylator', da: 'momsberegner', no: 'mva-kalkulator', fi: 'alv-laskuri', zh: 'zengzhi-shui-jisuanqi', pt: 'calculadora-iva' },
    title: { en: 'Free VAT Calculator — Add or Remove VAT', tr: 'KDV Hesaplama — KDV Dahil ve Hariç Fiyat', de: 'MwSt-Rechner — Netto, Brutto und Steuer', fr: 'Calculateur de TVA — HT et TTC', es: 'Calculadora de IVA — Neto y total', it: 'Calcolatore IVA — Netto e lordo', nl: 'Btw-calculator — Inclusief en exclusief', sv: 'Momskalkylator — Inklusive och exklusive', da: 'Momsberegner — Inkl. og ekskl. moms', no: 'MVA-kalkulator — Inkl. og ekskl. mva', fi: 'ALV-laskuri — Veroton ja verollinen', zh: '免费增值税计算器 — 含税与不含税', pt: 'Calculadora de IVA — Líquido e total' },
  },
  {
    id: 'ad-budget-calculator', category: 'marketing', icon: 'target',
    name: { en: 'Ad Budget & ROAS Calculator', tr: 'Reklam Bütçesi ve ROAS Hesaplayıcı', de: 'Werbebudget- und ROAS-Rechner', fr: 'Calculateur de budget publicitaire et ROAS', es: 'Calculadora de presupuesto de anuncios y ROAS', it: 'Calcolatore budget annunci e ROAS', nl: 'Advertentiebudget- en ROAS-calculator', sv: 'Annonsbudget- och ROAS-kalkylator', da: 'Annoncebudget- og ROAS-beregner', no: 'Annonsebudsjett- og ROAS-kalkulator', fi: 'Mainosbudjetti- ja ROAS-laskuri', zh: '广告预算与 ROAS 计算器', pt: 'Calculadora de orçamento de anúncios e ROAS' },
    desc: {
      en: 'Plan an ad budget from CPC, conversion rate and target conversions, or audit a campaign’s CTR, CVR, CPA, ROAS and break-even ROAS against your margin.',
      tr: 'TBM, dönüşüm oranı ve hedef dönüşümle reklam bütçesi planlayın; kampanya TBM, dönüşüm oranı, DBO, ROAS ve başabaş ROAS değerlerini marjınıza göre denetleyin.',
      de: 'Planen Sie ein Werbebudget aus CPC, Conversion-Rate und Ziel-Conversions oder prüfen Sie CTR, CVR, CPA, ROAS und Break-even-ROAS einer Kampagne gegen Ihre Marge.',
      fr: 'Planifiez un budget pub à partir du CPC, du taux de conversion et des conversions visées, ou analysez CTR, CVR, CPA, ROAS et ROAS d’équilibre d’une campagne.',
      es: 'Planifica un presupuesto publicitario con CPC, tasa de conversión y conversiones objetivo, o analiza CTR, CVR, CPA, ROAS y ROAS de equilibrio frente a tu margen.',
      it: 'Pianifica un budget pubblicitario da CPC, tasso di conversione e conversioni obiettivo, oppure analizza CTR, CVR, CPA, ROAS e ROAS di pareggio rispetto al margine.',
      nl: 'Plan een advertentiebudget op basis van CPC, conversieratio en doelconversies, of analyseer CTR, CVR, CPA, ROAS en break-even ROAS van een campagne tegen je marge.',
      sv: 'Planera annonsbudget utifrån CPC, konverteringsfrekvens och målkonverteringar, eller granska en kampanjs CTR, CVR, CPA, ROAS och break-even ROAS mot din marginal.',
      da: 'Planlæg et annoncebudget ud fra CPC, konverteringsrate og målkonverteringer, eller analyser en kampagnes CTR, CVR, CPA, ROAS og break-even ROAS mod din margin.',
      no: 'Planlegg et annonsebudsjett ut fra CPC, konverteringsrate og målkonverteringer, eller analyser CTR, CVR, CPA, ROAS og break-even ROAS for en kampanje mot marginen din.',
      fi: 'Suunnittele mainosbudjetti CPC:n, konversioprosentin ja tavoiteltujen konversioiden perusteella tai analysoi kampanjan CTR, CVR, CPA, ROAS ja kannattavuusrajan ROAS katteesi nähden.',
      zh: '根据每次点击费用、转化率和目标转化量规划广告预算，或对照利润率评估 CTR、CVR、CPA、ROAS 与盈亏平衡 ROAS。',
      pt: 'Planeie um orçamento de anúncios a partir do CPC, taxa de conversão e conversões-alvo, ou analise CTR, CVR, CPA, ROAS e ROAS de equilíbrio face à sua margem.',
    },
    slugs: { en: 'ad-budget-calculator', tr: 'reklam-butcesi-hesaplayici', de: 'werbebudget-rechner', fr: 'calculateur-budget-publicitaire', es: 'calculadora-presupuesto-anuncios', it: 'calcolatore-budget-annunci', nl: 'advertentiebudget-calculator', sv: 'annonsbudget-kalkylator', da: 'annoncebudget-beregner', no: 'annonsebudsjett-kalkulator', fi: 'mainosbudjettilaskuri', zh: 'guanggao-yusuan-jisuanqi', pt: 'calculadora-orcamento-anuncios' },
    title: { en: 'Ad Budget Calculator — CPC, CPA, ROAS & Break-even', tr: 'Reklam Bütçesi Hesaplama — ROAS ve Başabaş Noktası', de: 'Werbebudget-Rechner — CPC, CPA, ROAS', fr: 'Calculateur budget pub — CPC, CPA, ROAS', es: 'Calculadora de presupuesto — CPC, CPA, ROAS', it: 'Calcolatore budget — CPC, CPA, ROAS', nl: 'Advertentiebudget — CPC, CPA, ROAS', sv: 'Annonsbudget — CPC, CPA, ROAS', da: 'Annoncebudget — CPC, CPA, ROAS', no: 'Annonsebudsjett — CPC, CPA, ROAS', fi: 'Mainosbudjetti — CPC, CPA, ROAS', zh: '广告预算计算器 — CPC、CPA、ROAS', pt: 'Orçamento de anúncios — CPC, CPA, ROAS' },
  },
];

function loadLocale(toolId) {
  return JSON.parse(fs.readFileSync(path.join(root, 'data', `${toolId}-locales.json`), 'utf8'));
}
function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function quotedSlugs(slugs) {
  return `{ ${LANGUAGES.map(lang => `${lang}: '${slugs[lang]}'`).join(', ')} }`;
}

function updateVercel() {
  const file = path.join(root, 'vercel.json');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  config.rewrites = (config.rewrites || []).filter(rule => !LEGACY_REWRITE_PREFIXES.some(prefix => rule.source === prefix || rule.source.startsWith(`${prefix}/`)));
  const legacySet = new Set(LEGACY_REDIRECTS.map(([source]) => source));
  config.redirects = (config.redirects || []).filter(rule => !legacySet.has(rule.source));
  const addRedirect = (source, destination) => {
    if (config.redirects.some(rule => rule.source === source)) return;
    config.redirects.push({ source, destination, permanent: true });
    if (source.endsWith('/')) return;
    config.redirects.push({ source: `${source}/`, destination, permanent: true });
  };
  for (const [source, destination] of LEGACY_REDIRECTS) addRedirect(source, destination);
  for (const tool of TOOLS) {
    for (const lang of LANGUAGES) {
      const route = `/${lang}/${tool.slugs[lang]}`;
      for (const source of [route, `${route}/`]) {
        const existing = config.rewrites.find(rule => rule.source === source);
        const rule = { source, destination: `${route}/index.html` };
        if (existing) Object.assign(existing, rule); else config.rewrites.push(rule);
      }
    }
  }
  config.headers = config.headers || [];
  const globalHeaders = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=(self)' },
  ];
  const global = config.headers.find(rule => rule.source === '/(.*)');
  if (global) global.headers = globalHeaders; else config.headers.unshift({ source: '/(.*)', headers: globalHeaders });
  fs.writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  console.log(`vercel.json: ${config.rewrites.length} rewrites, ${config.redirects.length} redirects, ${config.headers.length} header rule(s)`);
}

function updateIndex() {
  const file = path.join(root, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const match = html.match(/let PRATIX_TOOLS = (\[[\s\S]*?\]);/);
  if (!match) throw new Error('PRATIX_TOOLS catalogue missing');
  const tools = JSON.parse(match[1]);
  let changed = false;
  for (const tool of TOOLS) {
    const locale = loadLocale(tool.id);
    const name = {}, desc = {};
    for (const lang of LANGUAGES) { name[lang] = locale.locales[lang].heroTitle; desc[lang] = locale.locales[lang].metaDescription; }
    const card = { id: tool.id, name, desc, category: tool.category, icon: tool.icon };
    const existing = tools.find(entry => entry.id === tool.id);
    if (existing) {
      if (JSON.stringify(existing) !== JSON.stringify(card)) { Object.assign(existing, card); changed = true; }
    } else { tools.push(card); changed = true; }
  }
  if (changed) html = html.replace(match[0], `let PRATIX_TOOLS = ${JSON.stringify(tools, null, 2)};`);
  let slugAdded = false;
  for (const tool of TOOLS) {
    if (html.includes(`'${tool.id}': { en: '${tool.slugs.en}'`)) continue;
    const anchor = '    const LOCALIZED_SLUGS = {\n';
    if (!html.includes(anchor)) throw new Error('LOCALIZED_SLUGS anchor missing');
    html = html.replace(anchor, `${anchor}      '${tool.id}': ${quotedSlugs(tool.slugs)},\n`);
    slugAdded = true;
  }
  fs.writeFileSync(file, html);
  console.log(`index.html: catalogue ${changed ? 'updated' : 'unchanged'}, slug map ${slugAdded ? 'updated' : 'unchanged'} (${tools.length} tools)`);
}

function updateRegistry() {
  const file = path.join(root, 'scripts/local-tool-registry.js');
  let source = fs.readFileSync(file, 'utf8');
  const appCategories = { finance: 'FinanceApplication', marketing: 'BusinessApplication' };
  for (const tool of TOOLS) {
    if (source.includes(`id: '${tool.id}'`)) continue;
    const entry = `  {\n    id: '${tool.id}',\n    category: '${tool.category}',\n    icon: '${tool.icon}',\n    appCategory: '${appCategories[tool.category] || 'UtilitiesApplication'}',\n    slugs: ${quotedSlugs(tool.slugs).replace(/: '/g, ": '").replace(/}, /g, ', ')},\n  },\n`;
    source = source.replace(/^const TOOLS = \[\n/m, match => `${match}${entry}`);
  }
  fs.writeFileSync(file, source);
  console.log('local-tool-registry.js updated');
}

function updatePrerenderList() {
  const file = path.join(root, 'scripts/prerender.js');
  let source = fs.readFileSync(file, 'utf8');
  const match = source.match(/const localToolIds = (\[[^\]]*\]);/);
  if (!match) throw new Error('localToolIds list missing');
  const ids = new Set(JSON.parse(match[1]));
  for (const tool of TOOLS) ids.add(tool.id);
  source = source.replace(match[0], `const localToolIds = ${JSON.stringify([...ids])};`);
  fs.writeFileSync(file, source);
  console.log(`prerender.js: ${ids.size} local tools`);
}

function updateSeoCopy() {
  const file = path.join(root, 'seo-copy.js');
  let source = fs.readFileSync(file, 'utf8');
  for (const tool of TOOLS) {
    if (source.includes(`'${tool.id}': {`)) continue;
    const anchor = 'const TITLE_OVERRIDES = {\n';
    source = source.replace(anchor, `${anchor}  '${tool.id}': ${JSON.stringify(tool.title)},\n`);
  }
  fs.writeFileSync(file, source);
  console.log('seo-copy.js updated');
}

if (require.main === module) {
  updateVercel();
  updateIndex();
  updateRegistry();
  updatePrerenderList();
  updateSeoCopy();
}
module.exports = { TOOLS, LANGUAGES, escapeHtml };

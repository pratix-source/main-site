const TITLE_OVERRIDES = {
  'ad-budget-calculator': {"en": "Ad Budget Calculator — CPC, CPA and ROAS", "tr": "Reklam Bütçesi Hesaplama — ROAS ve Kâr", "de": "Werbebudget-Rechner — CPC, CPA, ROAS", "fr": "Calculateur budget pub — CPC, CPA, ROAS", "es": "Calculadora de presupuesto — CPC, CPA, ROAS", "it": "Calcolatore budget — CPC, CPA, ROAS", "nl": "Advertentiebudget — CPC, CPA, ROAS", "sv": "Annonsbudget — CPC, CPA, ROAS", "da": "Annoncebudget — CPC, CPA, ROAS", "no": "Annonsebudsjett — CPC, CPA, ROAS", "fi": "Mainosbudjetti — CPC, CPA, ROAS", "zh": "广告预算计算器 — CPC、CPA、ROAS", "pt": "Orçamento de anúncios — CPC, CPA, ROAS"},
  'vat-calculator': {"en":"Free VAT Calculator — Add or Remove VAT","tr":"KDV Hesaplama — KDV Dahil ve Hariç Fiyat","de":"MwSt-Rechner — Netto, Brutto und Steuer","fr":"Calculateur de TVA — HT et TTC","es":"Calculadora de IVA — Neto y total","it":"Calcolatore IVA — Netto e lordo","nl":"Btw-calculator — Inclusief en exclusief","sv":"Momskalkylator — Inklusive och exklusive","da":"Momsberegner — Inkl. og ekskl. moms","no":"MVA-kalkulator — Inkl. og ekskl. mva","fi":"ALV-laskuri — Veroton ja verollinen","zh":"免费增值税计算器 — 含税与不含税","pt":"Calculadora de IVA — Líquido e total"},
  'retirement-savings-calculator': {"en": "Free Retirement Savings Calculator — Pension", "tr": "Emeklilik Tasarrufu Hesaplama — Aylık Gelir Tahmini", "de": "Altersvorsorge-Rechner — Monatliche Rente schätzen", "fr": "Calculateur d’épargne retraite — Revenu mensuel", "es": "Calculadora de jubilación — Ingreso mensual", "it": "Calcolatore pensione — Rendita mensile", "nl": "Pensioenspaar-calculator — Maandelijks inkomen", "sv": "Pensionssparkalkylator — Månadsinkomst", "da": "Pensionsopsparing — Månedlig indkomst", "no": "Pensjonssparing — Månedlig inntekt", "fi": "Eläkesäästölaskuri — Kuukausitulo", "zh": "免费退休储蓄计算器 — 每月收入估算", "pt": "Calculadora de reforma — Rendimento mensal"},
  'auto-loan-calculator': {"en": "Free Auto Loan Calculator — Car Payment & Payoff", "tr": "Araç Kredisi Hesaplama — Aylık Taksit ve Maliyet", "de": "Autokredit-Rechner — Monatsrate und Gesamtkosten", "fr": "Calculateur de prêt auto — Mensualité et coût total", "es": "Calculadora de préstamo auto — Cuota y coste total", "it": "Calcolatore prestito auto — Rata e costo totale", "nl": "Autolening-calculator — Maandlast en kosten", "sv": "Billånskalkylator — Månadskostnad och ränta", "da": "Billånsberegner — Månedlig ydelse og samlet pris", "no": "Billånskalkulator — Månedlig betaling", "fi": "Autolainalaskuri — Kuukausierä ja korot", "zh": "免费汽车贷款计算器 — 月供与总成本", "pt": "Calculadora de crédito auto — Mensalidade"},
  'delivery-zone-map': { en: 'Free Delivery Zone Map Generator', tr: 'Ücretsiz Teslimat Bölgesi Haritası', pt: 'Gerador de mapa de área de entrega' },
  'field-visit-map': { en: 'Free CSV Field Visit Map Planner', tr: 'Ücretsiz CSV Saha Ziyaret Haritası', pt: 'Planeador de visitas de campo CSV' },
  'event-parking-map': { en: 'Free Event Parking Map Planner', tr: 'Ücretsiz Etkinlik Otopark Haritası', pt: 'Mapa de estacionamento para eventos' },

  'content-repurposer': {"en": "Free Short-Form Content Repurposer — Hooks & Captions", "tr": "Kısa İçerik Dönüştürücü — Hook ve Açıklama", "de": "Kurzformat-Content-Repurposer", "fr": "Adaptateur de contenu court", "es": "Reutilizador de contenido corto", "it": "Riutilizzatore di contenuti brevi", "nl": "Shortform-contentrepurposer", "sv": "Återanvändare för kortformat", "da": "Genbruger af kortformatindhold", "no": "Gjenbruker for kortformat", "fi": "Lyhytmuotoisen sisällön uudelleenkäyttö", "zh": "短内容改写工具"},
  'utm-campaign-builder': { en: 'Free UTM Builder — Campaign URLs', tr: 'Ücretsiz UTM Oluşturucu — Kampanya Linkleri', de: 'Kostenloser UTM-Generator — Kampagnenlinks', fr: 'Générateur UTM Gratuit — Liens de Campagne', es: 'Generador UTM Gratis — Enlaces de Campaña', it: 'Generatore UTM Gratuito — Link Campagna', nl: 'Gratis UTM-generator — Campagnelinks', sv: 'Gratis UTM-generator — Kampanjlänkar', da: 'Gratis UTM-generator — Kampagnelinks', no: 'Gratis UTM-generator — Kampanjelenker', fi: 'Ilmainen UTM-generaattori — Kampanjalinkit', zh: '免费 UTM 生成器 — 营销活动链接' },
  'privacy-file-inspector': { en: 'Privacy File Inspector — Clean Hidden File Data', tr: 'Dosya Gizlilik Kontrolü — Gizli Verileri Temizleyin', de: 'Datei-Datenschutz-Prüfer — Metadaten bereinigen', fr: 'Inspecteur de fichiers — Nettoyez les métadonnées', es: 'Inspector de archivos — Limpia los metadatos', it: 'Ispettore file — Pulisci i metadati', nl: 'Bestandsprivacy-controle — Metadata opschonen', sv: 'Sekretesskontroll — Rensa metadata', da: 'Privatlivstjek — Rens metadata', no: 'Personvernkontroll — Rens metadata', fi: 'Yksityisyystarkistus — Puhdista metadata', zh: '文件隐私检查器 — 清理隐藏数据' },
  'secure-note': {
    en: 'Free Secure Note — AES-256-GCM Encryption',
    tr: 'Ücretsiz Şifreli Not — AES-256-GCM Şifreleme',
    de: 'Kostenlose sichere Notiz — AES-256-GCM-Verschlüsselung',
    fr: 'Note sécurisée gratuite — Chiffrement AES-256-GCM',
    es: 'Nota segura gratis — Cifrado AES-256-GCM',
    it: 'Nota sicura gratuita — Crittografia AES-256-GCM',
    nl: 'Gratis veilige notitie — AES-256-GCM-versleuteling',
    sv: 'Gratis säker anteckning — AES-256-GCM-kryptering',
    da: 'Gratis sikker note — AES-256-GCM-kryptering',
    no: 'Gratis sikkert notat — AES-256-GCM-kryptering',
    fi: 'Ilmainen suojattu muistiinpano — AES-256-GCM-salaus',
    zh: '免费安全便笺 — AES-256-GCM 加密',
  },
  'ad-layout---banner-placeholder-generator': {
    fr: 'Outil de mise en page publicitaire et bannière',
    es: 'Diseño de anuncios y banners',
    nl: 'Advertentie- en bannertool',
    sv: 'Annons- och bannergenerator',
    fi: 'Mainos- ja bannertyökalu',
  },
  'loan-calculator': { en: 'Loan Calculator — Monthly Payment & Interest', tr: 'Ücretsiz Kredi Hesaplama — Aylık Taksit', de: 'Kreditrechner — Monatliche Rate berechnen', fr: 'Calculateur de prêt — Mensualités', es: 'Calculadora de préstamos — Cuota mensual', it: 'Calcolatore prestiti — Rata mensile', nl: 'Leningcalculator — Maandlasten', sv: 'Lånekalkylator — Månadskostnad', da: 'Låneberegner — Månedlig ydelse', no: 'Lånekalkulator — Månedlig betaling', fi: 'Lainalaskuri — Kuukausierä', zh: '贷款计算器 — 每月还款额', pt: 'Calculadora de empréstimo — Prestação mensal' },
  'compressor': { en: 'File Compressor — Reduce Size, No Upload', tr: 'Ücretsiz Dosya Sıkıştırıcı — Dosya Boyutunu Küçült', de: 'Dateikompressor — Dateigröße verkleinern', fr: 'Compresseur de fichiers — Réduire la taille', es: 'Compresor de archivos — Reduce el tamaño', it: 'Compressore file — Riduci le dimensioni', nl: 'Bestandscompressor — Verklein bestanden', sv: 'Filkompressor — Minska filstorleken', da: 'Filkomprimering — Reducér filstørrelse', no: 'Filkomprimering — Reduser filstørrelse', fi: 'Tiedostopakkaaja — Pienennä kokoa', zh: '文件压缩器 — 减小文件体积', pt: 'Compressor de ficheiros — Reduzir tamanho' },
  'schema-generator': {
    en: 'Free Schema Generator — JSON-LD Structured Data',
    tr: 'Ücretsiz Schema Oluşturucu — JSON-LD Veri',
    de: 'Kostenloser Schema-Generator — JSON-LD Daten',
    fr: 'Générateur de Schema JSON-LD Gratuit',
    es: 'Generador de Schema JSON-LD Gratis',
    it: 'Generatore di Schema JSON-LD Gratuito',
    nl: 'Gratis Schema Generator — JSON-LD Data',
    sv: 'Gratis Schema Generator — JSON-LD Data',
    da: 'Gratis Schema Generator — JSON-LD Data',
    no: 'Gratis Skjemagenerator — JSON-LD Data',
    fi: 'Ilmainen Skeemageneraattori — JSON-LD',
    zh: '免费 Schema 生成器 — JSON-LD 结构化数据',
  },
  'qr-code-generator': {
    en: 'Free QR Code Generator — Links, Wi-Fi, vCard',
    tr: 'Ücretsiz QR Kod Oluşturucu — Link, Wi-Fi, vCard',
    de: 'Kostenloser QR-Code-Generator — WLAN, vCard',
    fr: 'Générateur de QR Code Gratuit — Lien, Wi-Fi',
    es: 'Generador de Códigos QR Gratis — Wi-Fi, vCard',
    it: 'Generatore di QR Code Gratuito — Wi-Fi, vCard',
    nl: 'Gratis QR-codegenerator — Link, Wifi, vCard',
    sv: 'Gratis QR-kodsgenerator — Länk, Wi-Fi, vCard',
    da: 'Gratis QR-kodegenerator — Link, Wi-Fi, vCard',
    no: 'Gratis QR-kodegenerator — Lenke, Wi-Fi, vCard',
    fi: 'Ilmainen QR-koodigeneraattori — Linkki, Wi-Fi',
    zh: '免费二维码生成器 — 链接、Wi-Fi、名片',
  },
  'revenue-calculator': { en: 'Revenue Calculator — Ad, YouTube & Creator Income', tr: 'Gelir Hesaplayıcı — Reklam ve YouTube Kazancı', de: 'Einnahmenrechner — Werbung, YouTube, Creator', fr: 'Calculateur de revenus — Pub, YouTube, créateur', es: 'Calculadora de ingresos — Publicidad, YouTube', it: 'Calcolatore di ricavi — Pubblicità e YouTube', nl: 'Inkomstencalculator — Advertenties en YouTube', sv: 'Intäktskalkylator — Annonser och YouTube', da: 'Indtægtsberegner — Annoncer og YouTube', no: 'Inntektskalkulator — Annonser og YouTube', fi: 'Tulolaskuri — Mainokset ja YouTube', zh: '收入计算器 — 广告与 YouTube 收益', pt: 'Calculadora de receita — Anúncios e YouTube' },
  'text-diff-checker': { en: 'Text & Code Diff Checker — Compare Online', tr: 'Metin ve Kod Karşılaştırma — Çevrimiçi Fark Bul', de: 'Text- & Code-Diff — Online vergleichen', fr: 'Comparateur de texte et code — En ligne', es: 'Comparador de texto y código — Online', it: 'Confronto testo e codice — Online', nl: 'Tekst- en codevergelijker — Online', sv: 'Text- och kodjämförelse — Online', da: 'Tekst- og kodeforskelle — Online', no: 'Tekst- og kodesammenligning — Online', fi: 'Teksti- ja koodivertailu — Verkossa', zh: '文本与代码对比 — 在线差异比较', pt: 'Comparador de texto e código — Online' },
  'debt-payoff-calculator': { en: 'Debt Payoff Calculator — Pay Off Cards Faster', tr: 'Borç Kapatma Hesaplayıcı — Kart Borcunu Erken Bitir', de: 'Schuldenfrei-Rechner — Karten schneller abzahlen', fr: 'Calculateur de remboursement de dettes', es: 'Calculadora para pagar deudas — Salda antes', it: 'Calcolatore rimborso debiti — Paga prima le carte', nl: 'Schuldenaflossingscalculator — Los sneller af', sv: 'Skuldbetalningskalkylator — Betala kort snabbare', da: 'Gældsnedbetalingsberegner — Betal kort hurtigere', no: 'Gjeldsberegner — Betal ned kort raskere', fi: 'Velanmaksulaskuri — Maksa kortit nopeammin', zh: '债务还清计算器 — 更快清偿信用卡', pt: 'Calculadora de pagamento de dívidas' },
  'c2pa-inspector': { en: 'C2PA Checker — Inspect Content Credentials', tr: 'C2PA Kontrolü — İçerik Kaynağını İncele', de: 'C2PA-Prüfer — Inhaltsnachweise ansehen', fr: 'Vérificateur C2PA — Preuves de contenu', es: 'Comprobador C2PA — Credenciales de contenido', it: 'Controllo C2PA — Credenziali del contenuto', nl: 'C2PA-controle — Inhoudsbewijzen bekijken', sv: 'C2PA-kontroll — Innehållsintyg', da: 'C2PA-tjek — Indholdscertifikater', no: 'C2PA-kontroll — Innholdsbevis', fi: 'C2PA-tarkistus — Sisällön alkuperä', zh: 'C2PA 内容凭证检查器 — 检查媒体来源', pt: 'Verificador C2PA — Credenciais de conteúdo' },
  'llms-txt-generator': {
    en: 'Free llms.txt Generator — AI-Friendly Sites',
    tr: 'Ücretsiz llms.txt Oluşturucu — Yapay Zekâ',
    de: 'Kostenloser llms.txt-Generator — KI-Websites',
    fr: 'Générateur de llms.txt Gratuit — Sites IA',
    es: 'Generador de llms.txt Gratis — Webs para IA',
    it: 'Generatore di llms.txt Gratis — Siti Web AI',
    nl: 'Gratis llms.txt-generator — AI-vriendelijk',
    sv: 'Gratis llms.txt-generator — AI-vänliga sajter',
    da: 'Gratis llms.txt-generator — AI-venlige websites',
    no: 'Gratis llms.txt-generator — AI-vennlig nettsted',
    fi: 'Ilmainen llms.txt-generaattori — tekoälyyn',
    zh: '免费 llms.txt 生成器 — AI 友好网站',
  },
  'cv-builder': {
    en: 'Free CV Builder & Resume Maker — 10 Templates, Photo and PDF', tr: 'Ücretsiz CV Oluşturucu — 10 Şablon, Fotoğraf ve PDF', de: 'Kostenloser CV-Builder — 10 Vorlagen, Foto und PDF', fr: 'Créateur de CV gratuit — 10 modèles, photo et PDF', es: 'Creador de CV gratis — 10 plantillas, foto y PDF', it: 'Creatore di CV gratuito — 10 modelli, foto e PDF', nl: 'Gratis CV-maker — 10 sjablonen, foto en PDF', sv: 'Gratis CV-byggare — 10 mallar, foto och PDF', da: 'Gratis CV-bygger — 10 skabeloner, foto og PDF', no: 'Gratis CV-bygger — 10 maler, foto og PDF', fi: 'Ilmainen CV-työkalu — 10 mallia, kuva ja PDF', zh: '免费简历制作工具 — 10 个模板、照片和 PDF', pt: 'Criador de CV gratuito — 10 modelos, foto e PDF', pl: 'Darmowy kreator CV — 10 szablonów, zdjęcie i PDF', ru: 'Бесплатный создатель резюме — 10 шаблонов, фото и PDF', ar: 'منشئ سيرة ذاتية مجاني — 10 قوالب وصورة وPDF', ja: '無料履歴書メーカー — 10種類のテンプレートとPDF', ko: '무료 이력서 작성기 — 10개 템플릿과 PDF',
  },
  'seo-metadata-generator': {
    en: 'Free SEO Metadata & Open Graph Generator',
    tr: 'Ücretsiz SEO Metadata ve Open Graph Oluşturucu',
    de: 'Kostenloser SEO-Metadaten- und Open-Graph-Generator',
    fr: 'Générateur gratuit de métadonnées SEO et Open Graph',
    es: 'Generador gratuito de metadatos SEO y Open Graph',
    it: 'Generatore gratuito di metadati SEO e Open Graph',
    nl: 'Gratis SEO-metadata- en Open Graph-generator',
    sv: 'Gratis SEO-metadata- och Open Graph-generator',
    da: 'Gratis SEO-metadata- og Open Graph-generator',
    no: 'Gratis SEO-metadata- og Open Graph-generator',
    fi: 'Ilmainen SEO-metatietojen ja Open Graph -generaattori',
    zh: '免费 SEO 元数据与 Open Graph 生成器',
    pt: 'Gerador gratuito de metadados SEO e Open Graph',
  },
  'robots-txt-generator': {
    en: 'Free Robots.txt Generator — AI Bot Rules',
    tr: 'Ücretsiz Robots.txt Oluşturucu — AI Botlar',
    de: 'Kostenloser Robots.txt-Generator — KI-Bots',
    fr: 'Générateur de robots.txt Gratuit — Bots IA',
    es: 'Generador de robots.txt Gratis — Bots de IA',
    it: 'Generatore di robots.txt Gratuito — Bot IA',
    nl: 'Gratis robots.txt-generator — AI-bots',
    sv: 'Gratis robots.txt-generator — AI-robotar',
    da: 'Gratis robots.txt-generator — AI-botter',
    no: 'Gratis robots.txt-generator — AI-boter',
    fi: 'Ilmainen robots.txt-generaattori — tekoälybotit',
    zh: '免费 robots.txt 生成器 — AI 爬虫规则',
  },
};

const DESCRIPTION_SUFFIXES = {
  en: ' Runs in your browser without uploads. Simple, private, and ready when you are.',
  tr: ' Tarayıcınızda çalışır; yükleme veya sunucu gerektirmez. Hızlı, özel ve kullanıma hazırdır.',
  de: ' Läuft direkt im Browser – ohne Upload und ohne Server. Schnell, einfach und privat.',
  fr: ' Fonctionne directement dans votre navigateur, sans téléversement ni serveur. Rapide, simple et privé.',
  es: ' Funciona directamente en su navegador, sin cargas ni servidor. Rápido, sencillo y privado.',
  it: ' Funziona direttamente nel browser, senza caricamenti né server. Semplice, veloce e privato.',
  nl: ' Werkt direct in je browser, zonder upload of server. Snel, eenvoudig en privé.',
  sv: ' Körs direkt i webbläsaren utan uppladdning eller server. Snabbt, enkelt och privat.',
  da: ' Kører direkte i browseren uden upload eller server. Hurtigt, enkelt og privat.',
  no: ' Kjører direkte i nettleseren uten opplasting eller server. Raskt, enkelt og privat.',
  fi: ' Toimii suoraan selaimessa ilman latausta tai palvelinta. Nopeaa, helppoa ja yksityistä.',
  pt: ' Funciona diretamente no navegador, sem uploads nem servidor. Rápido, simples e privado.',
  pt: ' Funciona diretamente no navegador, sem uploads nem servidor. Rápido, simples e privado.',
  zh: ' 在浏览器中本地运行，无需上传或服务器，快速、私密、即开即用。',
};

const MAX_DESCRIPTION_LENGTH = 155;
const MIN_DESCRIPTION_LENGTH = 120;

function clean(value) {
  return String(value || '').replaceAll('\\n', ' ').replace(/\s+/g, ' ').trim();
}

function trimAtWord(value, limit) {
  if (value.length <= limit) return value;
  const clipped = value.slice(0, limit);
  const boundary = clipped.lastIndexOf(' ');
  const base = clipped.slice(0, boundary >= limit - 30 ? boundary : limit - 1).replace(/[,:;–—-]+$/, '').trim();
  return `${base.slice(0, limit - 1).trim()}.`;
}

const DESCRIPTION_OVERRIDES = {
  'revenue-calculator': { en: 'Calculate website, YouTube and creator revenue from views, CPM and sponsorships in seconds. Free, private, no signup.', tr: 'Web sitesi, YouTube ve içerik üreticisi gelirini görüntülenme, CPM ve sponsorluklardan saniyeler içinde hesaplayın. Ücretsiz ve özeldir.', de: 'Berechnen Sie Website-, YouTube- und Creator-Einnahmen aus Aufrufen, CPM und Sponsoring in Sekunden. Kostenlos, privat.', fr: 'Calculez vos revenus de site, YouTube et créateur selon vues, CPM et sponsoring en quelques secondes. Gratuit et privé.', es: 'Calcula tus ingresos de sitio web, YouTube y creador con vistas, CPM y patrocinios en segundos. Gratis y privado.', it: 'Calcola i ricavi di sito, YouTube e creator da visualizzazioni, CPM e sponsorizzazioni in pochi secondi. Gratis e privato.', nl: 'Bereken website-, YouTube- en creatorinkomsten uit weergaven, CPM en sponsoring in seconden. Gratis en privé.', sv: 'Beräkna webbplats-, YouTube- och skaparintäkter från visningar, CPM och sponsring på sekunder. Gratis och privat.', da: 'Beregn indtægter fra web, YouTube og creators ud fra visninger, CPM og sponsorater på sekunder. Gratis og privat.', no: 'Beregn inntekter fra nettsted, YouTube og skapere fra visninger, CPM og sponsorer på sekunder. Gratis og privat.', fi: 'Laske verkkosivuston, YouTube-kanavan ja sisällöntuottajan tulot katseluista, CPM:stä ja sponsoroinnista sekunneissa. Ilmainen ja yksityinen.', zh: '根据播放量、CPM 与赞助在数秒内计算网站、YouTube 与创作者收入，免费且保护隐私。', pt: 'Calcule a receita do site, do YouTube e do criador a partir de visualizações, CPM e patrocínios em segundos. Grátis e privado.' },
  'text-diff-checker': { en: 'Compare two texts or code snippets side by side and highlight every changed line instantly. Free online diff checker, runs in your browser.', tr: 'İki metni veya kod parçasını yan yana karşılaştırın ve değişen her satırı anında vurgulayın. Tarayıcınızda çalışan ücretsiz çevrimiçi araç.', de: 'Vergleichen Sie zwei Texte oder Codes nebeneinander und heben Sie geänderte Zeilen sofort hervor. Kostenlos und lokal im Browser.', fr: 'Comparez deux textes ou codes côte à côte et surlignez chaque ligne modifiée instantanément. Gratuit, dans votre navigateur.', es: 'Compara dos textos o códigos en paralelo y resalta cada línea cambiada al instante. Gratis y en tu navegador.', it: 'Confronta due testi o codici affiancati e evidenzia subito ogni riga modificata. Gratis, nel tuo browser.', nl: 'Vergelijk twee teksten of codes naast elkaar en markeer gewijzigde regels direct. Gratis, in je browser.', sv: 'Jämför två texter eller koder sida vid sida och markera ändrade rader direkt. Gratis i webbläsaren.', da: 'Sammenlign to tekster eller koder side om side, og fremhæv ændrede linjer med det samme. Gratis i browseren.', no: 'Sammenlign to tekster eller koder side om side og uthev endrede linjer umiddelbart. Gratis i nettleseren.', fi: 'Vertaa kahta tekstiä tai koodia rinnakkain ja korosta muuttuneet rivit heti. Ilmainen selaimessa.', zh: '并排对比两段文本或代码，立即高亮所有变更行。免费、本地运行，无需上传。', pt: 'Compare dois textos ou códigos lado a lado e destaque cada linha alterada na hora. Grátis no navegador.' },
  'debt-payoff-calculator': { en: 'Build a payoff plan for credit cards and loans: add balances and APRs, see the fastest debt-free date and interest saved.', tr: 'Kredi kartı ve kredileriniz için ödeme planı oluşturun: bakiye ve faizleri ekleyin, en erken borçsuzluk tarihini ve tasarrufu görün.', de: 'Erstellen Sie einen Tilgungsplan für Karten und Kredite: Salden und Zinsen eintragen, schnellsten schuldenfreien Termin sehen.', fr: 'Créez un plan de remboursement cartes et prêts : ajoutez soldes et taux, voyez la date sans dette la plus rapide.', es: 'Crea un plan para saldar tarjetas y préstamos: añade saldos y tasas y ve la fecha sin deudas más rápida.', it: 'Crea un piano per saldare carte e prestiti: aggiungi saldi e tassi e vedi la data senza debiti più rapida.', nl: 'Maak een aflossingsplan voor kaarten en leningen: voeg saldi en rentes toe en zie de snelste schuldenvrije datum.', sv: 'Skapa en återbetalningsplan för kort och lån: lägg till saldon och räntor och se snabbaste skuldfria datum.', da: 'Lav en afbetalingsplan for kort og lån: tilføj saldi og renter, og se den hurtigste gældfri dato.', no: 'Lag en nedbetalingsplan for kort og lån: legg til saldoer og renter, og se raskeste gjeldfri dato.', fi: 'Luo maksusuunnitelma korteille ja lainoille: lisää saldot ja korot ja näe nopein velaton päivämäärä.', zh: '为信用卡与贷款制定还款计划：添加余额与利率，查看最快的无债日期与节省利息。', pt: 'Crie um plano para pagar cartões e empréstimos: adicione saldos e taxas e veja a data sem dívidas mais rápida.' },
  'c2pa-inspector': { en: 'Inspect C2PA content credentials in images and video locally: provenance, issuer and edit history, no upload needed.', tr: 'Görsel ve videolardaki C2PA içerik kimlik bilgilerini yerel olarak inceleyin: kaynak, yayıncı ve düzenleme geçmişi, yükleme gerekmez.', de: 'Prüfen Sie C2PA-Inhaltsnachweise in Bildern und Videos lokal: Herkunft, Aussteller und Bearbeitungsverlauf, ohne Upload.', fr: 'Inspectez les identifiants C2PA des images et vidéos localement : provenance, émetteur et historique, sans téléversement.', es: 'Inspecciona las credenciales C2PA en imágenes y vídeos localmente: procedencia, emisor e historial, sin subir archivos.', it: 'Ispeziona le credenziali C2PA in immagini e video in locale: provenienza, emittente e cronologia, senza upload.', nl: 'Controleer C2PA-inhoudsbewijzen in afbeeldingen en video lokaal: herkomst, uitgever en bewerkingsgeschiedenis, geen upload.', sv: 'Inspektera C2PA-innehållsintyg i bilder och video lokalt: ursprung, utfärdare och redigeringshistorik, utan uppladdning.', da: 'Undersøg C2PA-indholdscertifikater i billeder og video lokalt: oprindelse, udsteder og redigeringshistorik, ingen upload.', no: 'Inspiser C2PA-innholdsbevis i bilder og video lokalt: opprinnelse, utsteder og redigeringshistorikk, uten opplasting.', fi: 'Tarkista kuvien ja videoiden C2PA-sisältötodisteet paikallisesti: alkuperä, myöntäjä ja muokkaushistoria, ei latausta.', zh: '本地检查图像与视频中的 C2PA 内容凭证：来源、颁发方与编辑历史，无需上传文件。', pt: 'Inspecione credenciais C2PA em imagens e vídeo localmente: proveniência, emissor e histórico, sem carregamento.' },
  'delivery-zone-map': { en: 'Create delivery zones and service areas for local businesses without uploading addresses. Private, simple and browser-based.', tr: 'Adres yüklemeden yerel işletmeniz için teslimat ve hizmet bölgeleri oluşturun. Özel, basit ve tarayıcı tabanlı.', pt: 'Crie áreas de entrega para negócios locais sem carregar endereços. Privado, simples e funciona no navegador.' },
  'field-visit-map': { en: 'Turn a private CSV list into a grouped field visit map for sales teams and technicians. No upload or account required.', tr: 'Özel CSV listenizi satış ve teknik ekipler için gruplanmış saha ziyaret haritasına dönüştürün. Yükleme veya hesap gerekmez.', pt: 'Transforme uma lista CSV privada num mapa de visitas de campo agrupado. Sem upload ou conta.' },
  'event-parking-map': { en: 'Plan entrances, parking, accessible routes and visitor points on a clear event venue map. Export it locally.', tr: 'Giriş, otopark, erişilebilir rota ve ziyaretçi noktalarını net bir etkinlik haritasında planlayın. Yerel olarak dışa aktarın.', pt: 'Planeie entradas, estacionamento e pontos de visitantes num mapa de evento claro. Exporte localmente.' },

  'content-repurposer': {"en": "Turn one idea into platform-ready hooks, titles, captions, hashtags and calls to action for TikTok, Reels, YouTube Shorts and X. Private and browser-only.", "tr": "Tek bir fikri TikTok, Reels, YouTube Shorts ve X için platforma hazır hook, başlık, açıklama, hashtag ve aksiyon çağrılarına dönüştürün. Özel ve tarayıcı tabanlı.", "de": "Verwandle eine Idee in plattformfertige Hooks, Titel, Captions, Hashtags und CTAs für TikTok, Reels, YouTube Shorts und X. Privat und browserbasiert.", "fr": "Transformez une idée en hooks, titres, légendes, hashtags et appels à l’action pour TikTok, Reels, YouTube Shorts et X. Privé et dans le navigateur.", "es": "Convierte una idea en hooks, títulos, captions, hashtags y llamadas a la acción para TikTok, Reels, YouTube Shorts y X. Privado y en el navegador.", "it": "Trasforma un’idea in hook, titoli, caption, hashtag e CTA pronti per TikTok, Reels, YouTube Shorts e X. Privato e nel browser.", "nl": "Zet één idee om in platformklare hooks, titels, captions, hashtags en CTA’s voor TikTok, Reels, YouTube Shorts en X. Privé in je browser.", "sv": "Gör en idé till plattformsklara hooks, titlar, captions, hashtags och CTA:er för TikTok, Reels, YouTube Shorts och X. Privat i webbläsaren.", "da": "Gør én idé til platformsklare hooks, titler, captions, hashtags og CTA’er til TikTok, Reels, YouTube Shorts og X. Privat i browseren.", "no": "Gjør én idé om til plattformsklare hooks, titler, captions, hashtags og CTA-er for TikTok, Reels, YouTube Shorts og X. Privat i nettleseren.", "fi": "Muunna yksi idea TikTok-, Reels-, YouTube Shorts- ja X-valmiiksi hookeiksi, otsikoiksi, kuvateksteiksi, hashtageiksi ja CTA-kutsuiksi. Yksityinen selain-työkalu.", "zh": "将一个创意转换为适用于 TikTok、Reels、YouTube Shorts 和 X 的标题、文案、标签与行动号召。浏览器本地处理，保护隐私。"},
  'utm-campaign-builder': { en: 'Create clean UTM campaign URLs for Google Analytics, ads, newsletters and social media. Copy or export links privately in your browser.', tr: 'Google Analytics, reklam, bülten ve sosyal medya için temiz UTM kampanya URL’leri oluşturun. Linkleri tarayıcınızda özel olarak kopyalayın veya dışa aktarın.', de: 'Erstellen Sie saubere UTM-Kampagnen-URLs für Analytics, Anzeigen, Newsletter und Social Media. Privat im Browser kopieren oder exportieren.', fr: 'Créez des URL de campagne UTM propres pour Analytics, publicités, newsletters et réseaux sociaux. Copiez ou exportez en privé dans le navigateur.', es: 'Crea URL UTM limpias para Analytics, anuncios, newsletters y redes sociales. Copia o exporta tus enlaces de forma privada en el navegador.', it: 'Crea URL UTM pulite per Analytics, annunci, newsletter e social. Copia o esporta i link privatamente nel browser.', nl: 'Maak schone UTM-campagne-URL’s voor Analytics, advertenties, nieuwsbrieven en social media. Kopieer of exporteer privé in je browser.', sv: 'Skapa rena UTM-kampanj-URL:er för Analytics, annonser, nyhetsbrev och sociala medier. Kopiera eller exportera privat i webbläsaren.', da: 'Opret rene UTM-kampagne-URL’er til Analytics, annoncer, nyhedsbreve og sociale medier. Kopiér eller eksportér privat i browseren.', no: 'Lag rene UTM-kampanje-URL-er for Analytics, annonser, nyhetsbrev og sosiale medier. Kopier eller eksporter privat i nettleseren.', fi: 'Luo siistejä UTM-kampanja-URL-osoitteita Analyticsiin, mainoksiin, uutiskirjeisiin ja someen. Kopioi tai vie linkit yksityisesti selaimessa.', zh: '为 Analytics、广告、邮件和社交媒体创建清晰的 UTM 活动链接。在浏览器中私密复制或导出，内容无需上传。' },
  'privacy-file-inspector': { en: 'Inspect hidden metadata, remove EXIF from images, and verify SHA-256 locally. A privacy-first browser tool with no uploads, accounts, or tracking.', tr: 'İşaretli dosyalardaki gizli metadata’yı inceleyin, görsellerden EXIF’i kaldırın ve SHA-256 değerini yerel olarak doğrulayın. Yükleme yok.', de: 'Prüfen Sie versteckte Metadaten, entfernen Sie EXIF und verifizieren Sie SHA-256 lokal. Keine Uploads.', fr: 'Inspectez les métadonnées, supprimez l’EXIF et vérifiez SHA-256 localement. Aucun envoi.', es: 'Inspeccione metadatos, elimine EXIF y verifique SHA-256 localmente. Sin cargas.', it: 'Ispeziona i metadati, rimuovi EXIF e verifica SHA-256 localmente. Nessun upload.', nl: 'Controleer metadata, verwijder EXIF en verifieer SHA-256 lokaal. Geen uploads.', sv: 'Kontrollera metadata, ta bort EXIF och verifiera SHA-256 lokalt. Inga uppladdningar.', da: 'Undersøg metadata, fjern EXIF og verificer SHA-256 lokalt. Ingen uploads.', no: 'Kontroller metadata, fjern EXIF og verifiser SHA-256 lokalt. Ingen opplastinger.', fi: 'Tarkista metadata, poista EXIF ja vahvista SHA-256 paikallisesti. Ei latauksia.', zh: '检查隐藏元数据、移除图片 EXIF，并在本地验证 SHA-256。无需上传。' },
  'secure-note': {
    en: 'Free private note encryption in your browser with AES-256-GCM. No uploads, account, or tracking. Create an encrypted bundle and keep your note on your device.',
    tr: 'AES-256-GCM ile tarayıcınızda ücretsiz özel not şifreleme. Yükleme, hesap veya takip yok. Şifreli paket oluşturun ve notunuzu cihazınızda tutun.',
    de: 'Kostenlose private Notizverschlüsselung mit AES-256-GCM im Browser. Keine Uploads, Konten oder Tracking. Erstellen Sie ein verschlüsseltes Bundle.',
    fr: 'Chiffrement gratuit de notes privées avec AES-256-GCM dans votre navigateur. Sans téléversement, compte ni suivi. Créez un bundle chiffré.',
    es: 'Cifrado gratuito de notas privadas con AES-256-GCM en tu navegador. Sin subidas, cuentas ni seguimiento. Crea un paquete cifrado.',
    it: 'Crittografia gratuita di note private con AES-256-GCM nel browser. Nessun upload, account o tracking. Crea un pacchetto criptato.',
    nl: 'Versleutel gratis privénotities met AES-256-GCM in je browser. Geen uploads, accounts of tracking. Maak een versleutelde bundel.',
    sv: 'Gratis kryptering av privata anteckningar med AES-256-GCM i webbläsaren. Inga uppladdningar, konton eller spårning.',
    da: 'Gratis kryptering af private noter med AES-256-GCM i browseren. Ingen upload, konto eller sporing.',
    no: 'Gratis kryptering av private notater med AES-256-GCM i nettleseren. Ingen opplasting, konto eller sporing.',
    fi: 'Salaa yksityiset muistiinpanot ilmaiseksi AES-256-GCM:llä selaimessa. Ei latauksia, tilejä tai seurantaa.',
    zh: '在浏览器中使用 AES-256-GCM 免费加密私人便笺。无需上传、账号或追踪，创建加密数据包。',
  },
  'loan-calculator': { en: 'See your monthly loan payment, total interest and payoff date instantly. Adjust amount, rate and term — free, private, no signup.', tr: 'Kredi tutarı, faiz ve vadeyi değiştirerek aylık taksiti, toplam faizi ve geri ödeme maliyetini hesaplayın. Ücretsiz ve tarayıcı tabanlı.', de: 'Berechnen Sie Monatsrate, Gesamtzinsen und Rückzahlungskosten. Passen Sie Betrag, Zinssatz und Laufzeit im kostenlosen Rechner an.', fr: 'Estimez les mensualités, les intérêts totaux et le coût du remboursement. Ajustez le montant, le taux et la durée gratuitement.', es: 'Calcula cuotas mensuales, intereses totales y coste de devolución. Ajusta importe, tasa y plazo con esta herramienta gratuita.', it: 'Stima rate mensili, interessi totali e costo del rimborso. Modifica importo, tasso e durata con questo strumento gratuito.', nl: 'Bereken maandlasten, totale rente en aflossingskosten. Pas bedrag, rente en looptijd aan in deze gratis calculator.', sv: 'Beräkna månadsbetalning, total ränta och återbetalningskostnad. Justera belopp, ränta och löptid kostnadsfritt.', da: 'Beregn månedlig ydelse, samlet rente og tilbagebetaling. Tilpas beløb, rente og løbetid gratis.', no: 'Beregn månedsbeløp, samlet rente og tilbakebetaling. Juster lånebeløp, rente og løpetid gratis.', fi: 'Arvioi kuukausierä, kokonaiskorot ja takaisinmaksu. Muuta lainasummaa, korkoa ja laina-aikaa maksutta.', zh: '估算每月还款、总利息和还款成本。可调整本金、利率与期限，免费在线使用。', pt: 'Estime prestações mensais, juros totais e custo do empréstimo. Ajuste o capital, a taxa e o prazo nesta calculadora gratuita.' },
  'compressor': { en: 'Shrink images, PDFs and documents online for free — files never leave your browser. Compress, compare sizes and download, no upload.', tr: 'Paylaşmadan veya saklamadan önce görsel, belge ve desteklenen dosyaları sıkıştırın. Çıktıyı tarayıcıda karşılaştırın.', de: 'Komprimieren Sie Bilder, Dokumente und unterstützte Dateien vor dem Teilen. Vergleichen Sie das Ergebnis lokal.', fr: 'Compressez images, documents et fichiers pris en charge avant partage. Comparez le résultat localement, sans compte.', es: 'Comprime imágenes, documentos y archivos compatibles antes de compartirlos. Compara el resultado localmente.', it: 'Comprimi immagini, documenti e file supportati prima di condividerli. Confronta il risultato in locale.', nl: 'Comprimeer afbeeldingen, documenten en ondersteunde bestanden voor delen. Vergelijk het resultaat lokaal.', sv: 'Komprimera bilder, dokument och filer som stöds före delning. Jämför resultatet lokalt.', da: 'Komprimér billeder, dokumenter og understøttede filer før deling. Sammenlign resultatet lokalt.', no: 'Komprimer bilder, dokumenter og støttede filer før deling. Sammenlign resultatet lokalt.', fi: 'Pakkaa kuvia, asiakirjoja ja tuettuja tiedostoja ennen jakamista. Vertaa tulosta paikallisesti.', zh: '分享或存储前压缩图片、文档及受支持的文件。可在本地比较结果，无需注册。', pt: 'Comprima imagens, documentos e ficheiros suportados antes de partilhar ou guardar. Compare o resultado no navegador, sem conta.' },
  'schema-generator': {
    en: 'Generate valid JSON-LD structured data for rich results in seconds — Article, FAQ, Product, LocalBusiness and more. Free, no signup.',
    tr: 'JSON-LD şema oluşturucu ile yapılandırılmış verinizi saniyeler içinde üretin. Zengin sonuçlar için ücretsiz schema generator; tarayıcınızda çalışır.',
    de: 'JSON-LD Schema-Generator für strukturierte Daten: Erstellen Sie gültiges Markup für Rich Results direkt im Browser — ohne Anmeldung, ohne Upload.',
    fr: 'Générateur de schéma JSON-LD pour données structurées : créez un balisage valide pour les rich results dans votre navigateur, sans inscription.',
    es: 'Generador de esquema JSON-LD para datos estructurados: crea marcado válido para resultados enriquecidos en tu navegador, sin registro ni subidas.',
    it: 'Generatore di schema JSON-LD per dati strutturati: crea markup validi per i rich results direttamente nel browser, senza registrazione né upload.',
    nl: 'JSON-LD schema generator voor gestructureerde data: maak geldige markup voor rich results direct in je browser, zonder registratie of uploads.',
    sv: 'JSON-LD schemagenerator för strukturerad data: skapa giltig markup för rich results direkt i webbläsaren, utan registrering eller uppladdning.',
    da: 'JSON-LD skemagenerator til strukturerede data: opret gyldig markup til rich results direkte i browseren, uden registrering eller upload.',
    no: 'JSON-LD skjemagenerator for strukturerte data: lag gyldig markup for rich results direkte i nettleseren, uten registrering eller opplasting.',
    fi: 'JSON-LD skeemageneraattori rakenteiselle datalle: luo kelvollinen merkintä rich results -tuloksiin suoraan selaimessa ilman rekisteröitymistä.',
    zh: '免费的 JSON-LD Schema 生成器：在浏览器中为结构化数据生成有效标记，助力 Google 搜索富结果展示，无需注册、无需上传文件，适合 Shopify、WooCommerce、Webflow、Wix、Squarespace 与 Magento 等平台的站长与开发者，即开即用。',
  },
  'qr-code-generator': {
    en: 'Make QR codes for links, Wi-Fi and vCards in seconds — customize color and size, download print-ready PNG or SVG. Free and private.',
    tr: 'URL, metin, Wi-Fi ve iletişim kartları için tarayıcınızda özel QR kodlar oluşturun. Renk ve boyut seçin, baskıya hazır PNG veya SVG olarak indirin.',
    de: 'Erstellen Sie individuelle QR-Codes für URLs, Text, WLAN und Kontaktkarten direkt im Browser. Farben und Größe wählen und als PNG oder SVG herunterladen.',
    fr: 'Créez des QR codes personnalisés pour URL, texte, Wi-Fi et cartes de visite dans votre navigateur. Choisissez couleurs et taille, exportez en PNG ou SVG.',
    es: 'Crea códigos QR personalizados para URL, texto, Wi-Fi y tarjetas de contacto en tu navegador. Elige colores y tamaño y descarga en PNG o SVG para impresión.',
    it: 'Crea QR code personalizzati per URL, testo, Wi-Fi e biglietti da visita nel browser. Scegli colori e dimensioni e scarica in PNG o SVG pronto per la stampa.',
    nl: "Maak aangepaste QR-codes voor URL's, tekst, wifi en contactkaarten in je browser. Kies kleuren en grootte en download drukklare PNG- of SVG-bestanden.",
    sv: 'Skapa anpassade QR-koder för URL:er, text, Wi-Fi och kontaktkort i webbläsaren. Välj färger och storlek och ladda ner utskriftsklara PNG- eller SVG-filer.',
    da: "Opret brugerdefinerede QR-koder til URL'er, tekst, Wi-Fi og kontaktkort i browseren. Vælg farver og størrelse og download printklare PNG- eller SVG-filer.",
    no: 'Lag egendefinerte QR-koder for URL-er, tekst, Wi-Fi og kontaktkort i nettleseren. Velg farger og størrelse og last ned utskriftsklare PNG- eller SVG-filer.',
    fi: 'Luo mukautettuja QR-koodeja linkkejä, tekstiä, Wi-Fi-yhteyksiä ja yhteystietoja varten selaimessa. Valitse värit ja koko ja lataa painovalmis PNG tai SVG.',
    zh: '在浏览器中为网址、文本、Wi-Fi 和联系人名片创建自定义二维码，自由调整颜色与尺寸，导出高清 PNG 或矢量 SVG，适用于海报、包装与名片印刷，无需注册，内容不上传服务器。',
  },
  'llms-txt-generator': {
    en: 'Create an llms.txt file so ChatGPT, Claude and Perplexity understand your site. Add sections and links, preview live, copy or download free.',
    tr: 'ChatGPT, Perplexity ve Claude için standartlara uygun llms.txt dosyası oluşturun. Bölüm ve bağlantı ekleyin, canlı önizleyin, kopyalayın.',
    de: 'Erstellen Sie eine standardkonforme llms.txt-Datei für ChatGPT, Perplexity und Claude. Abschnitte und Links hinzufügen, live ansehen, kopieren.',
    fr: 'Créez un fichier llms.txt conforme au standard pour ChatGPT, Perplexity et Claude. Ajoutez sections et liens, prévisualisez en direct, copiez.',
    es: 'Crea un archivo llms.txt que cumple el estándar para ChatGPT, Perplexity y Claude. Añade secciones y enlaces, previsualiza en vivo y cópialo.',
    it: 'Crea un file llms.txt conforme allo standard per ChatGPT, Perplexity e Claude. Aggiungi sezioni e link, visualizza anteprima e copia o scarica.',
    nl: 'Maak een llms.txt-bestand volgens de standaard voor ChatGPT, Perplexity en Claude. Voeg secties en links toe, bekijk live en kopieer of download.',
    sv: 'Skapa en standardmässig llms.txt-fil för ChatGPT, Perplexity och Claude. Lägg till sektioner och länkar, förhandsgranska live och kopiera.',
    da: 'Opret en standardoverensstemmende llms.txt-fil til ChatGPT, Perplexity og Claude. Tilføj sektioner og links, forhåndsvis live og kopier eller download.',
    no: 'Lag en standardisert llms.txt-fil for ChatGPT, Perplexity og Claude. Legg til seksjoner og lenker, forhåndsvis live, kopier eller last ned.',
    fi: 'Luo standardin mukainen llms.txt-tiedosto ChatGPT:lle, Perplexitylle ja Claudelle. Lisää osioita ja linkkejä, esikatsele reaaliajassa ja kopioi.',
    zh: '创建符合标准的 llms.txt 文件，帮助 ChatGPT、Perplexity 和 Claude 理解您的网站。添加分区与链接，实时预览，一键复制或下载，全部在浏览器本地完成。',
  },
  'robots-txt-generator': {
    en: 'Generate robots.txt rules for GPTBot, ClaudeBot, PerplexityBot and Google-Extended. Control AI crawlers with a live preview — free.',
    tr: 'GPTBot, ClaudeBot, Google-Extended ve daha fazlası için robots.txt kuralları oluşturun. AI arama botlarına izin verin, eğitim botlarını engelleyin.',
    de: 'Erstellen Sie robots.txt-Regeln für GPTBot, ClaudeBot, Google-Extended und mehr. Erlauben Sie KI-Such-Bots und blockieren Sie KI-Training-Crawler.',
    fr: "Créez des règles robots.txt pour GPTBot, ClaudeBot, Google-Extended et plus. Autorisez les bots de recherche IA, bloquez les crawlers d'entraînement.",
    es: 'Crea reglas de robots.txt para GPTBot, ClaudeBot, Google-Extended y más. Permite los bots de búsqueda de IA y bloquea los rastreadores de entrenamiento.',
    it: 'Crea regole robots.txt per GPTBot, ClaudeBot, Google-Extended e altri. Consenti ai bot di ricerca IA e blocca i crawler di addestramento.',
    nl: 'Maak robots.txt-regels voor GPTBot, ClaudeBot, Google-Extended en meer. Sta AI-zoekbots toe en blokkeer AI-trainingscrawlers, bekijk live.',
    sv: 'Skapa robots.txt-regler för GPTBot, ClaudeBot, Google-Extended med flera. Tillåt AI-sökrobotar, blockera AI-träningscrawlers, förhandsgranska.',
    da: 'Opret robots.txt-regler for GPTBot, ClaudeBot, Google-Extended m.fl. Tillad AI-søgebotter, bloker AI-træningscrawlers, forhåndsvis live.',
    no: 'Lag robots.txt-regler for GPTBot, ClaudeBot, Google-Extended med flere. Tillat AI-søkeboter, blokker AI-treningscrawlere, forhåndsvisning.',
    fi: 'Luo robots.txt-säännöt GPTBotille, ClaudeBotille, Google-Extendedille ja muille. Salli tekoälyhakubotit ja estä koulutuscrawlerit.',
    zh: '为 GPTBot、ClaudeBot、Google-Extended 等创建 robots.txt 规则，允许 AI 搜索爬虫、阻止 AI 训练爬虫，实时预览，一键复制或下载，全部在浏览器本地完成。',
  },
};

function normalizeDescription(value, language, toolId) {
  const override = DESCRIPTION_OVERRIDES[toolId]?.[language];
  let description = clean(override || value);
  const suffix = DESCRIPTION_SUFFIXES[language] || DESCRIPTION_SUFFIXES.en;
  if (description.length < MIN_DESCRIPTION_LENGTH) description = `${description}${suffix}`;
  return trimAtWord(description, MAX_DESCRIPTION_LENGTH);
}

function normalizeTitle(value, language, toolId) {
  const override = TITLE_OVERRIDES[toolId]?.[language];
  const suffix = ' | Pratix.io';
  const limit = 60 - suffix.length;
  let base = clean(override || value);
  if (base.length > limit) {
    const clipped = base.slice(0, limit);
    const boundary = clipped.lastIndexOf(' ');
    base = clipped.slice(0, boundary >= limit - 10 ? boundary : limit).replace(/[,:;–—-]+$/, '').trim();
  }
  return `${base}${suffix}`;
}

function getSeoCopy({ language, toolId = null, name, description }) {
  return {
    title: normalizeTitle(name, language, toolId),
    description: normalizeDescription(description, language, toolId),
  };
}

module.exports = { getSeoCopy, MIN_DESCRIPTION_LENGTH, MAX_DESCRIPTION_LENGTH };

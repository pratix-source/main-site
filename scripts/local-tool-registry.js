// Registry for the multilingual, browser-only tools that live in tools/local-tools.
// Each entry drives the generator, the verifier and the homepage catalogue patch.
const TOOLS = [
  {
    id: 'ad-budget-calculator',
    category: 'marketing',
    icon: 'target',
    appCategory: 'BusinessApplication',
    slugs: { en: 'ad-budget-calculator', tr: 'reklam-butcesi-hesaplayici', de: 'werbebudget-rechner', fr: 'calculateur-budget-publicitaire', es: 'calculadora-presupuesto-anuncios', it: 'calcolatore-budget-annunci', nl: 'advertentiebudget-calculator', sv: 'annonsbudget-kalkylator', da: 'annoncebudget-beregner', no: 'annonsebudsjett-kalkulator', fi: 'mainosbudjettilaskuri', zh: 'guanggao-yusuan-jisuanqi', pt: 'calculadora-orcamento-anuncios' },
  },
  {
    id: 'vat-calculator',
    category: 'finance',
    icon: 'receipt',
    appCategory: 'FinanceApplication',
    slugs: { en: 'vat-calculator', tr: 'kdv-hesaplama', de: 'mwst-rechner', fr: 'calculateur-tva', es: 'calculadora-iva', it: 'calcolatore-iva', nl: 'btw-calculator', sv: 'moms-kalkylator', da: 'momsberegner', no: 'mva-kalkulator', fi: 'alv-laskuri', zh: 'zengzhi-shui-jisuanqi', pt: 'calculadora-iva' },
  },
  {
    id: 'retirement-savings-calculator',
    category: 'finance',
    icon: 'piggy-bank',
    appCategory: 'FinanceApplication',
    slugs: { en: 'retirement-savings-calculator', tr: 'emeklilik-tasarrufu-hesaplayici', de: 'altersvorsorge-rechner', fr: 'calculateur-epargne-retraite', es: 'calculadora-ahorro-jubilacion', it: 'calcolatore-risparmio-pensione', nl: 'pensioenspaar-calculator', sv: 'pensionsspar-kalkylator', da: 'pensionsopsparing-beregner', no: 'pensjonssparing-kalkulator', fi: 'elakesaastolaskuri', zh: 'tuixiu-chuxu-jisuanqi', pt: 'calculadora-poupanca-reforma' },
  },
  {
    id: 'auto-loan-calculator',
    category: 'finance',
    icon: 'car',
    appCategory: 'FinanceApplication',
    slugs: { en: 'auto-loan-calculator', tr: 'arac-kredisi-hesaplayici', de: 'autokredit-rechner', fr: 'calculateur-pret-auto', es: 'calculadora-prestamo-auto', it: 'calcolatore-prestito-auto', nl: 'autolening-calculator', sv: 'billanskalkylator', da: 'billaansberegner', no: 'billanskalkulator', fi: 'autolainalaskuri', zh: 'qiche-daikuan-jisuanqi', pt: 'calculadora-credito-auto' },
  },
  {
    id: 'utm-link-auditor',
    category: 'marketing',
    icon: 'list-checks',
    appCategory: 'BusinessApplication',
    slugs: {
      en: 'utm-link-auditor', tr: 'utm-link-denetleyici', de: 'utm-link-pruefer', fr: 'audit-liens-utm',
      es: 'auditor-enlaces-utm', it: 'verifica-link-utm', nl: 'utm-link-auditor', sv: 'utm-lankgranskare',
      da: 'utm-link-revisor', no: 'utm-lenk-kontroll', fi: 'utm-linkki-tarkistin', zh: 'utm-lianjie-shencha',
      pt: 'auditor-links-utm',
    },
  },
  {
    id: 'social-preview-checker',
    category: 'seo',
    icon: 'eye',
    appCategory: 'BusinessApplication',
    slugs: {
      en: 'social-link-preview-checker', tr: 'sosyal-link-onizleme-kontrolu', de: 'social-link-vorschau-pruefer',
      fr: 'verificateur-apercu-liens-sociaux', es: 'comprobador-vista-previa-enlaces-sociales',
      it: 'verifica-anteprima-link-social', nl: 'social-link-voorbeeld-checker', sv: 'social-lankforhandsvisning-kontroll',
      da: 'social-link-forhaandsvisning-kontrol', no: 'sosial-lenk-forhandsvisning-kontroll',
      fi: 'sosiaalinen-linkin-esikatselu-tarkistin', zh: 'shejiao-lianjie-yulan-jiancha',
      pt: 'verificador-previa-links-sociais',
    },
  },
  {
    id: 'social-post-counter',
    category: 'marketing',
    icon: 'message-square-text',
    appCategory: 'BusinessApplication',
    slugs: {
      en: 'social-post-character-counter', tr: 'sosyal-medya-karakter-sayaci', de: 'social-post-zeichenzaehler',
      fr: 'compteur-caracteres-publications', es: 'contador-caracteres-publicaciones', it: 'contatore-caratteri-post',
      nl: 'social-post-karakterteller', sv: 'teckenraknare-sociala-inlagg', da: 'tegentaeller-sociale-opslag',
      no: 'tegnteller-sosiale-innlegg', fi: 'merkkilaskuri-julkaisuille', zh: 'shejiao-tie-wenzi-jishuqi',
      pt: 'contador-caracteres-publicacoes',
    },
  },
  {
    id: 'marketplace-fee-calculator',
    category: 'finance',
    icon: 'percent',
    appCategory: 'BusinessApplication',
    slugs: {
      en: 'marketplace-fee-calculator', tr: 'pazaryeri-komisyon-hesaplayici', de: 'marketinggebuehren-rechner',
      fr: 'calculateur-commissions-plateformes', es: 'calculadora-comisiones-marketplaces',
      it: 'calcolatore-commissioni-marketplace', nl: 'marktplaats-kosten-calculator',
      sv: 'marknadsplatsavgift-kalkylator', da: 'markedsplads-gebyr-beregner', no: 'markedsplass-gebyr-kalkulator',
      fi: 'markkinapaikka-maksulaskuri', zh: 'pingtai-yongjin-jisuanqi', pt: 'calculadora-comissoes-marketplaces',
    },
  },
  {
    id: 'email-signature-generator',
    category: 'productivity',
    icon: 'mail',
    appCategory: 'BusinessApplication',
    slugs: {
      en: 'email-signature-generator', tr: 'e-posta-imza-olusturucu', de: 'email-signatur-generator',
      fr: 'generateur-signature-email', es: 'generador-firma-correo', it: 'generatore-firma-email',
      nl: 'e-mailhandtekening-generator', sv: 'e-postsignatur-generator', da: 'email-signatur-generator',
      no: 'e-postsignatur-generator', fi: 'sahkopostiallekirjoitus', zh: 'youxiang-qianming-shengchengqi',
      pt: 'gerador-assinatura-email',
    },
  },
];

module.exports = { TOOLS };

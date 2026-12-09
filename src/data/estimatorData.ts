import { type LanguageCode } from './translationTypes';

export type EstimatorIntegrationId =
  | 'ai-copy'
  | 'ecommerce'
  | 'custom-domain'
  | 'multilingual'
  | 'crm-whatsapp'
  | 'cms-export';

export type WebsiteTypeId =
  | 'corporate'
  | 'ecommerce'
  | 'booking'
  | 'portfolio'
  | 'saas'
  | 'ngo-school';

export type BusinessTypeId =
  | 'retail'
  | 'restaurant'
  | 'agency'
  | 'healthcare'
  | 'real-estate'
  | 'logistics'
  | 'tech'
  | 'beauty';

export interface EstimatorIntegrationMeta {
  id: EstimatorIntegrationId;
  icon: string;
  costUsd: number;
  hours: number;
}

export interface WebsiteTypeMeta {
  id: WebsiteTypeId;
  icon: string;
  baseCostUsd: number;
  baseHours: number;
  recommendedPages: number;
  coreIntegrations: EstimatorIntegrationId[];
}

export interface BusinessTypeMeta {
  id: BusinessTypeId;
  icon: string;
  costMultiplier: number;
  extraHours: number;
  priorityIntegration: EstimatorIntegrationId;
}

export const ESTIMATOR_INTEGRATIONS: EstimatorIntegrationMeta[] = [
  { id: 'ai-copy', icon: 'auto_awesome', costUsd: 220, hours: 8 },
  { id: 'ecommerce', icon: 'storefront', costUsd: 320, hours: 14 },
  { id: 'custom-domain', icon: 'language', costUsd: 120, hours: 4 },
  { id: 'multilingual', icon: 'translate', costUsd: 200, hours: 8 },
  { id: 'crm-whatsapp', icon: 'chat', costUsd: 140, hours: 6 },
  { id: 'cms-export', icon: 'code', costUsd: 240, hours: 10 },
];

export const WEBSITE_TYPES: WebsiteTypeMeta[] = [
  {
    id: 'corporate',
    icon: 'corporate_fare',
    baseCostUsd: 280,
    baseHours: 8,
    recommendedPages: 5,
    coreIntegrations: ['custom-domain', 'crm-whatsapp'],
  },
  {
    id: 'ecommerce',
    icon: 'shopping_bag',
    baseCostUsd: 450,
    baseHours: 16,
    recommendedPages: 8,
    coreIntegrations: ['ecommerce', 'crm-whatsapp', 'custom-domain'],
  },
  {
    id: 'booking',
    icon: 'calendar_month',
    baseCostUsd: 380,
    baseHours: 12,
    recommendedPages: 6,
    coreIntegrations: ['crm-whatsapp', 'custom-domain', 'ai-copy'],
  },
  {
    id: 'portfolio',
    icon: 'palette',
    baseCostUsd: 220,
    baseHours: 6,
    recommendedPages: 4,
    coreIntegrations: ['ai-copy', 'custom-domain'],
  },
  {
    id: 'saas',
    icon: 'rocket_launch',
    baseCostUsd: 360,
    baseHours: 12,
    recommendedPages: 6,
    coreIntegrations: ['ai-copy', 'custom-domain', 'cms-export'],
  },
  {
    id: 'ngo-school',
    icon: 'school',
    baseCostUsd: 320,
    baseHours: 10,
    recommendedPages: 7,
    coreIntegrations: ['multilingual', 'custom-domain', 'cms-export'],
  },
];

export const BUSINESS_TYPES: BusinessTypeMeta[] = [
  { id: 'retail', icon: 'store', costMultiplier: 1.05, extraHours: 2, priorityIntegration: 'ecommerce' },
  { id: 'restaurant', icon: 'restaurant', costMultiplier: 1.05, extraHours: 2, priorityIntegration: 'crm-whatsapp' },
  { id: 'agency', icon: 'business_center', costMultiplier: 1.0, extraHours: 0, priorityIntegration: 'ai-copy' },
  { id: 'healthcare', icon: 'local_hospital', costMultiplier: 1.12, extraHours: 4, priorityIntegration: 'crm-whatsapp' },
  { id: 'real-estate', icon: 'apartment', costMultiplier: 1.12, extraHours: 4, priorityIntegration: 'cms-export' },
  { id: 'logistics', icon: 'local_shipping', costMultiplier: 1.08, extraHours: 3, priorityIntegration: 'multilingual' },
  { id: 'tech', icon: 'terminal', costMultiplier: 1.1, extraHours: 3, priorityIntegration: 'ai-copy' },
  { id: 'beauty', icon: 'spa', costMultiplier: 1.0, extraHours: 0, priorityIntegration: 'crm-whatsapp' },
];

export interface EstimatorCopy {
  kicker: string;
  title: string;
  subtitle: string;
  pagesLabel: string;
  pagesUnitSingular: string;
  pagesUnitPlural: string;
  integrationsLabel: string;
  estimatedTimeLabel: string;
  estimatedBudgetLabel: string;
  scopeSummaryPrefix: string;
  noIntegrationsSelected: string;
  bookEstimateBtn: string;
  resetBtn: string;
  noteText: string;
  timeUnits: {
    fast: string;
    short: string;
    medium: string;
    extended: string;
    enterprise: string;
  };
  tierChart: {
    heading: string;
    recommendedLabel: string;
    yourEstimateLabel: string;
    tierNames: {
      mvp: string;
      growth: string;
      enterprise: string;
    };
    tierDescriptions: {
      mvp: string;
      growth: string;
      enterprise: string;
    };
  };
  integrations: Record<EstimatorIntegrationId, { label: string; hint: string }>;
}

export interface SmartEstimatorCopy {
  clientNameLabel: string;
  clientNamePlaceholder: string;
  websiteNameLabel: string;
  websiteNamePlaceholder: string;
  websiteTypeLabel: string;
  businessTypeLabel: string;
  desiredNotesLabel: string;
  desiredNotesPlaceholder: string;
  analyzeBtn: string;
  analyzingLabel: string;
  questionsTitle: string;
  questionsSubtitle: string;
  yesKeepLabel: string;
  noAdjustLabel: string;
  q1Prompt: string;
  q2Prompt: string;
  q3Prompt: string;
  recommendationsTitle: string;
  addTitle: string;
  trimTitle: string;
  applyAddBtn: string;
  appliedBadge: string;
  applyTrimBtn: string;
  noAddNeeded: string;
  noTrimNeeded: string;
  whatsappBtn: string;
  whatsappValidationHint: string;
  savedNotificationBadge: string;
  saveOnlyBtn: string;
  websiteTypes: Record<WebsiteTypeId, { label: string; hint: string }>;
  businessTypes: Record<BusinessTypeId, string>;
  recMessages: {
    addEcommerceForRetail: string;
    addWhatsappCapture: string;
    addCustomDomain: string;
    addMultilingual: string;
    addAiCopy: string;
    addCmsExport: string;
    trimExcessPages: string;
    trimUnusedEcommerce: string;
    trimHeavyCms: string;
  };
}

export const ESTIMATOR_COPY: Record<LanguageCode, EstimatorCopy> = {
  en: {
    kicker: 'Smart Project Architect',
    title: 'Website Generation Calculator & Advisor',
    subtitle: 'Tell us your website type, business sector, and desired features. Our system processes your setup, confirms how you want it to work, and recommends what to add or trim.',
    pagesLabel: 'Number of Pages',
    pagesUnitSingular: 'page',
    pagesUnitPlural: 'pages',
    integrationsLabel: 'Integrations Needed',
    estimatedTimeLabel: 'Est. Generation Time',
    estimatedBudgetLabel: 'Est. Budget Range',
    scopeSummaryPrefix: 'Configured Scope',
    noIntegrationsSelected: 'Core static pages only',
    bookEstimateBtn: 'Schedule Strategy Call',
    resetBtn: 'Reset',
    noteText: 'Includes responsive mobile layout, SEO metadata, and fast edge hosting.',
    timeUnits: {
      fast: '12–24 hours',
      short: '2–3 days',
      medium: '3–5 days',
      extended: '5–8 days',
      enterprise: '1–2 weeks',
    },
    tierChart: {
      heading: 'Project Tier Benchmark',
      recommendedLabel: 'Mapped Tier',
      yourEstimateLabel: 'Your Build',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Fast launch: 1–5 pages with core responsive setup',
        growth: 'Multi-page generator + AI copy, domain & storefront',
        enterprise: 'Full multi-tenant builder, CMS export & global scale',
      },
    },
    integrations: {
      'ai-copy': { label: 'AI Copy & Layout Gen', hint: '+$220' },
      ecommerce: { label: 'Store & M-Pesa Checkout', hint: '+$320' },
      'custom-domain': { label: 'Custom Domain & SSL', hint: '+$120' },
      multilingual: { label: 'Multi-Language (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp & Lead Forms', hint: '+$140' },
      'cms-export': { label: 'Live CMS & Code Export', hint: '+$240' },
    },
  },
  sw: {
    kicker: 'Mshauri Mahiri wa Website',
    title: 'Kikadiriaji cha Website Kulingana na Biashara Yako',
    subtitle: 'Chagua aina ya website na biashara unayotaka. Mfumo utachakata mahitaji yako, kukuuliza maswali ya uthibitisho, na kukushauri nini uongeze au upunguze.',
    pagesLabel: 'Idadi ya Kurasa',
    pagesUnitSingular: 'ukurasa',
    pagesUnitPlural: 'kurasa',
    integrationsLabel: 'Miunganisho Inayohitajika',
    estimatedTimeLabel: 'Muda wa Uzalishaji',
    estimatedBudgetLabel: 'Kiasi / Bajeti ya Mfumo',
    scopeSummaryPrefix: 'Muhtasari wa Mfumo',
    noIntegrationsSelected: 'Kurasa za msingi pekee',
    bookEstimateBtn: 'Panga Simu ya Ushauri',
    resetBtn: 'Weka Upya',
    noteText: 'Inajumuisha muonekano wa simu, SEO, na kasi ya kufunguka haraka.',
    timeUnits: {
      fast: 'Saa 12–24',
      short: 'Siku 2–3',
      medium: 'Siku 3–5',
      extended: 'Siku 5–8',
      enterprise: 'Wiki 1–2',
    },
    tierChart: {
      heading: 'Ulinganisho wa Daraja la Mradi',
      recommendedLabel: 'Daraja Linalofaa',
      yourEstimateLabel: 'Makadirio Yako',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Mwanzo wa haraka: kurasa 1–5 na muundo wa msingi',
        growth: 'Kurasa nyingi + AI, kikoa maalum na duka mtandaoni',
        enterprise: 'Jukwaa kamili la multi-tenant, CMS & lugha nyingi',
      },
    },
    integrations: {
      'ai-copy': { label: 'AI ya Maandishi & Muundo', hint: '+$220' },
      ecommerce: { label: 'Duka & Malipo ya Simu', hint: '+$320' },
      'custom-domain': { label: 'Kikoa Maalum & SSL', hint: '+$120' },
      multilingual: { label: 'Lugha Nyingi (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp & Fomu za Wateja', hint: '+$140' },
      'cms-export': { label: 'CMS & Kodi Safi', hint: '+$240' },
    },
  },
  fr: {
    kicker: 'Architecte Web Intelligent',
    title: 'Calculateur & Conseiller de Création Web',
    subtitle: 'Indiquez votre type de site et votre secteur d’activité. Le système analyse vos besoins, confirme vos choix et vous conseille quoi ajouter ou réduire.',
    pagesLabel: 'Nombre de Pages',
    pagesUnitSingular: 'page',
    pagesUnitPlural: 'pages',
    integrationsLabel: 'Intégrations Requises',
    estimatedTimeLabel: 'Délai Estimé',
    estimatedBudgetLabel: 'Budget Estimé',
    scopeSummaryPrefix: 'Périmètre Configuré',
    noIntegrationsSelected: 'Pages statiques de base',
    bookEstimateBtn: 'Planifier un Appel',
    resetBtn: 'Réinitialiser',
    noteText: 'Inclut design responsive, métadonnées SEO et optimisation mobile.',
    timeUnits: {
      fast: '12–24 heures',
      short: '2–3 jours',
      medium: '3–5 jours',
      extended: '5–8 jours',
      enterprise: '1–2 semaines',
    },
    tierChart: {
      heading: 'Comparatif par Niveau de Projet',
      recommendedLabel: 'Niveau Conseillé',
      yourEstimateLabel: 'Votre Projet',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Lancement rapide : 1–5 pages responsives',
        growth: 'Multi-pages + IA, domaine propre & boutique',
        enterprise: 'Plateforme multi-tenant, CMS & échelle globale',
      },
    },
    integrations: {
      'ai-copy': { label: 'Contenu & Layout IA', hint: '+$220' },
      ecommerce: { label: 'Boutique & Mobile Money', hint: '+$320' },
      'custom-domain': { label: 'Domaine & SSL Auto', hint: '+$120' },
      multilingual: { label: 'Multilingue (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp & Formulaires', hint: '+$140' },
      'cms-export': { label: 'CMS Live & Export Code', hint: '+$240' },
    },
  },
  es: {
    kicker: 'Arquitecto Web Inteligente',
    title: 'Calculadora y Asesor de Sitios Web',
    subtitle: 'Elige tu tipo de web y sector de negocio. El sistema analiza tus requisitos, confirma cómo lo quieres y recomienda qué añadir o reducir.',
    pagesLabel: 'Número de Páginas',
    pagesUnitSingular: 'página',
    pagesUnitPlural: 'páginas',
    integrationsLabel: 'Integraciones Necesarias',
    estimatedTimeLabel: 'Tiempo Estimado',
    estimatedBudgetLabel: 'Presupuesto Estimado',
    scopeSummaryPrefix: 'Alcance Configurado',
    noIntegrationsSelected: 'Solo páginas base',
    bookEstimateBtn: 'Agendar Llamada',
    resetBtn: 'Restablecer',
    noteText: 'Incluye diseño responsivo, metadatos SEO y optimización móvil.',
    timeUnits: {
      fast: '12–24 horas',
      short: '2–3 días',
      medium: '3–5 días',
      extended: '5–8 días',
      enterprise: '1–2 semanas',
    },
    tierChart: {
      heading: 'Comparativa por Nivel de Proyecto',
      recommendedLabel: 'Nivel Sugerido',
      yourEstimateLabel: 'Tu Proyecto',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Lanzamiento ágil: 1–5 páginas responsivas',
        growth: 'Multipágina + IA, dominio propio y tienda online',
        enterprise: 'Plataforma multi-tenant, CMS y alcance global',
      },
    },
    integrations: {
      'ai-copy': { label: 'Textos y Diseño IA', hint: '+$220' },
      ecommerce: { label: 'Tienda y Pago Móvil', hint: '+$320' },
      'custom-domain': { label: 'Dominio Propio y SSL', hint: '+$120' },
      multilingual: { label: 'Multilenguaje (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp y Formularios', hint: '+$140' },
      'cms-export': { label: 'CMS en Vivo y Código', hint: '+$240' },
    },
  },
  ar: {
    kicker: 'مخطط المواقع الذكي',
    title: 'حاسبة ومستشار إنشاء المواقع',
    subtitle: 'اختر نوع الموقع ونوع نشاطك التجاري. سيقوم النظام بمعالجة طلبك وتأكيد رغباتك واقتراح ما تضيفه أو تقلله.',
    pagesLabel: 'عدد الصفحات',
    pagesUnitSingular: 'صفحة',
    pagesUnitPlural: 'صفحات',
    integrationsLabel: 'التكاملات المطلوبة',
    estimatedTimeLabel: 'الوقت المتوقع',
    estimatedBudgetLabel: 'نطاق الميزانية',
    scopeSummaryPrefix: 'النطاق المحدد',
    noIntegrationsSelected: 'صفحات أساسية فقط',
    bookEstimateBtn: 'حجز مكالمة',
    resetBtn: 'إعادة ضبط',
    noteText: 'يشمل تصميماً متجاوباً وتحسين محركات البحث وأداء الجوال.',
    timeUnits: {
      fast: '12–24 ساعة',
      short: '2–3 أيام',
      medium: '3–5 أيام',
      extended: '5–8 أيام',
      enterprise: '1–2 أسبوع',
    },
    tierChart: {
      heading: 'مقارنة مستويات المشروع',
      recommendedLabel: 'المستوى المقترح',
      yourEstimateLabel: 'مشروعك',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'إطلاق سريع: 1–5 صفحات بتصميم متجاوب',
        growth: 'صفحات متعددة + ذكاء اصطناعي ونطاق ومتجر',
        enterprise: 'منصة متعددة العملاء مع CMS وتوسع عالمي',
      },
    },
    integrations: {
      'ai-copy': { label: 'توليد النصوص والتخطيط AI', hint: '+$220' },
      ecommerce: { label: 'متجر إلكتروني ودفع', hint: '+$320' },
      'custom-domain': { label: 'نطاق مخصص و SSL', hint: '+$120' },
      multilingual: { label: 'تعدد اللغات', hint: '+$200' },
      'crm-whatsapp': { label: 'واتساب ونماذج العملاء', hint: '+$140' },
      'cms-export': { label: 'محرر CMS وتصدير شيفرة', hint: '+$240' },
    },
  },
  zh: {
    kicker: '智能建站顾问',
    title: '按行业与网站类型智能评估',
    subtitle: '输入网站名称与行业类型，系统自动分析您的业务场景、确认关键功能并建议可增减的模块。',
    pagesLabel: '页面数量',
    pagesUnitSingular: '页',
    pagesUnitPlural: '页',
    integrationsLabel: '所需集成功能',
    estimatedTimeLabel: '预计生成时间',
    estimatedBudgetLabel: '预计预算范围',
    scopeSummaryPrefix: '已选配置',
    noIntegrationsSelected: '仅基础静态页面',
    bookEstimateBtn: '预约沟通',
    resetBtn: '重置',
    noteText: '包含响应式布局、SEO 元数据与移动端性能优化。',
    timeUnits: {
      fast: '12–24 小时',
      short: '2–3 天',
      medium: '3–5 天',
      extended: '5–8 天',
      enterprise: '1–2 周',
    },
    tierChart: {
      heading: '项目档位预算对比',
      recommendedLabel: '匹配档位',
      yourEstimateLabel: '当前估算',
      tierNames: { mvp: 'MVP 起步版', growth: 'Growth 成长版', enterprise: 'Enterprise 企业版' },
      tierDescriptions: {
        mvp: '快速上线：1–5 页响应式基础站点',
        growth: '多页面生成器 + AI 文案、域名与商城',
        enterprise: '多租户架构、CMS 导出与全球化扩展',
      },
    },
    integrations: {
      'ai-copy': { label: 'AI 文案与布局生成', hint: '+$220' },
      ecommerce: { label: '电商与移动支付', hint: '+$320' },
      'custom-domain': { label: '自定义域名与 SSL', hint: '+$120' },
      multilingual: { label: '多语言本地化', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp 与获客表单', hint: '+$140' },
      'cms-export': { label: '在线 CMS 与源码导出', hint: '+$240' },
    },
  },
  pt: {
    kicker: 'Arquiteto Web Inteligente',
    title: 'Calculadora e Consultor de Sites',
    subtitle: 'Informe o tipo de site e seu segmento de negócio. O sistema analisa o escopo e recomenda o que adicionar ou reduzir.',
    pagesLabel: 'Número de Páginas',
    pagesUnitSingular: 'página',
    pagesUnitPlural: 'páginas',
    integrationsLabel: 'Integrações Necessárias',
    estimatedTimeLabel: 'Tempo Estimado',
    estimatedBudgetLabel: 'Faixa de Orçamento',
    scopeSummaryPrefix: 'Escopo Configurado',
    noIntegrationsSelected: 'Apenas páginas base',
    bookEstimateBtn: 'Agendar Chamada',
    resetBtn: 'Redefinir',
    noteText: 'Inclui layout responsivo, metadados SEO e otimização móvel.',
    timeUnits: {
      fast: '12–24 horas',
      short: '2–3 dias',
      medium: '3–5 dias',
      extended: '5–8 dias',
      enterprise: '1–2 semanas',
    },
    tierChart: {
      heading: 'Comparativo de Níveis do Projeto',
      recommendedLabel: 'Nível Indicado',
      yourEstimateLabel: 'Seu Projeto',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Início rápido: 1–5 páginas responsivas',
        growth: 'Multipáginas + IA, domínio próprio e loja',
        enterprise: 'Plataforma multi-tenant, CMS e escala global',
      },
    },
    integrations: {
      'ai-copy': { label: 'Texto e Layout com IA', hint: '+$220' },
      ecommerce: { label: 'Loja e Pagamento Móvel', hint: '+$320' },
      'custom-domain': { label: 'Domínio Próprio e SSL', hint: '+$120' },
      multilingual: { label: 'Multilíngue (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp e Formulários', hint: '+$140' },
      'cms-export': { label: 'CMS ao Vivo e Código', hint: '+$240' },
    },
  },
  de: {
    kicker: 'Smarter Website-Berater',
    title: 'Website-Kalkulator & Empfehlungs-Tool',
    subtitle: 'Wählen Sie Website-Typ und Branche. Das System prüft Ihren Bedarf und empfiehlt sinnvolle Ergänzungen oder Einsparungen.',
    pagesLabel: 'Seitenanzahl',
    pagesUnitSingular: 'Seite',
    pagesUnitPlural: 'Seiten',
    integrationsLabel: 'Benötigte Integrationen',
    estimatedTimeLabel: 'Geschätzte Lieferzeit',
    estimatedBudgetLabel: 'Geschätztes Budget',
    scopeSummaryPrefix: 'Konfigurierter Umfang',
    noIntegrationsSelected: 'Nur Basisseiten',
    bookEstimateBtn: 'Gespräch Buchen',
    resetBtn: 'Zurücksetzen',
    noteText: 'Inklusive Responsive Design, SEO-Metadaten und Mobile-Optimierung.',
    timeUnits: {
      fast: '12–24 Stunden',
      short: '2–3 Tage',
      medium: '3–5 Tage',
      extended: '5–8 Tage',
      enterprise: '1–2 Wochen',
    },
    tierChart: {
      heading: 'Projekt-Tier-Vergleich',
      recommendedLabel: 'Passendes Tier',
      yourEstimateLabel: 'Ihre Schätzung',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'Schnellstart: 1–5 responsive Seiten',
        growth: 'Multi-Page + KI-Text, Domain & Shop',
        enterprise: 'Multi-Tenant-Plattform, CMS & globale Skalierung',
      },
    },
    integrations: {
      'ai-copy': { label: 'KI-Text & Layout', hint: '+$220' },
      ecommerce: { label: 'Shop & Mobile Payment', hint: '+$320' },
      'custom-domain': { label: 'Custom Domain & SSL', hint: '+$120' },
      multilingual: { label: 'Mehrsprachigkeit', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp & Lead-Forms', hint: '+$140' },
      'cms-export': { label: 'Live-CMS & Code-Export', hint: '+$240' },
    },
  },
  ja: {
    kicker: 'スマート見積もりアドバイザー',
    title: '業種別サイト生成計算＆最適化診断',
    subtitle: 'サイト種別と業種を選ぶと、要件を確認する質問とともに追加・削減の提案を行います。',
    pagesLabel: 'ページ数',
    pagesUnitSingular: 'ページ',
    pagesUnitPlural: 'ページ',
    integrationsLabel: '必要な連携機能',
    estimatedTimeLabel: '想定生成期間',
    estimatedBudgetLabel: '概算予算レンジ',
    scopeSummaryPrefix: '選択構成',
    noIntegrationsSelected: '基本静的ページのみ',
    bookEstimateBtn: '相談を予約',
    resetBtn: 'リセット',
    noteText: 'レスポンシブ設計、SEO設定、モバイル最適化を含みます。',
    timeUnits: {
      fast: '12〜24時間',
      short: '2〜3日',
      medium: '3〜5日',
      extended: '5〜8日',
      enterprise: '1〜2週間',
    },
    tierChart: {
      heading: 'プロジェクトティア比較',
      recommendedLabel: '推奨ティア',
      yourEstimateLabel: '今回の試算',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: '最速公開：1〜5ページの基本レスポンシブ構成',
        growth: '複数ページ＋AI・独自ドメイン・EC機能',
        enterprise: 'マルチテナント・CMS出力・多言語拡張',
      },
    },
    integrations: {
      'ai-copy': { label: 'AIコピー・構成生成', hint: '+$220' },
      ecommerce: { label: 'EC・モバイル決済', hint: '+$320' },
      'custom-domain': { label: '独自ドメイン・SSL', hint: '+$120' },
      multilingual: { label: '多言語対応', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp・問い合わせ', hint: '+$140' },
      'cms-export': { label: 'CMS・コード出力', hint: '+$240' },
    },
  },
  hi: {
    kicker: 'स्मार्ट वेबसाइट सलाहकार',
    title: 'व्यवसाय और वेबसाइट प्रकार कैलकुलेटर',
    subtitle: 'अपनी वेबसाइट का प्रकार और व्यवसाय चुनें। सिस्टम आपकी ज़रूरत समझकर पुष्टि प्रश्न और जोड़ने/कम करने की सलाह देगा।',
    pagesLabel: 'पेजों की संख्या',
    pagesUnitSingular: 'पेज',
    pagesUnitPlural: 'पेज',
    integrationsLabel: 'आवश्यक इंटीग्रेशन',
    estimatedTimeLabel: 'अनुमानित निर्माण समय',
    estimatedBudgetLabel: 'अनुमानित बजट सीमा',
    scopeSummaryPrefix: 'चयनित विवरण',
    noIntegrationsSelected: 'केवल बेसिक पेज',
    bookEstimateBtn: 'कॉल शेड्यूल करें',
    resetBtn: 'रीसेट',
    noteText: 'रेस्पॉन्सिव डिज़ाइन, SEO मेटाडेटा और मोबाइल ऑप्टिमाइज़ेशन शामिल है।',
    timeUnits: {
      fast: '12–24 घंटे',
      short: '2–3 दिन',
      medium: '3–5 दिन',
      extended: '5–8 दिन',
      enterprise: '1–2 सप्ताह',
    },
    tierChart: {
      heading: 'प्रोजेक्ट टियर बजट तुलना',
      recommendedLabel: 'अनुशंसित टियर',
      yourEstimateLabel: 'आपका अनुमान',
      tierNames: { mvp: 'MVP', growth: 'Growth', enterprise: 'Enterprise' },
      tierDescriptions: {
        mvp: 'तेज़ लॉन्च: 1–5 रेस्पॉन्सिव बेसिक पेज',
        growth: 'मल्टी-पेज + AI कॉपी, डोमेन और ऑनलाइन स्टोर',
        enterprise: 'पूर्ण मल्टी-टेनेंट बिल्डर, CMS व ग्लोबल स्केल',
      },
    },
    integrations: {
      'ai-copy': { label: 'AI कॉपी और लेआउट', hint: '+$220' },
      ecommerce: { label: 'स्टोर और मोबाइल पेमेंट', hint: '+$320' },
      'custom-domain': { label: 'कस्टम डोमेन और SSL', hint: '+$120' },
      multilingual: { label: 'बहुभाषी (EN/SW+)', hint: '+$200' },
      'crm-whatsapp': { label: 'WhatsApp और लीड फ़ॉर्म', hint: '+$140' },
      'cms-export': { label: 'लाइव CMS और कोड एक्सपोर्ट', hint: '+$240' },
    },
  },
};

export const SMART_ESTIMATOR_COPY: Record<LanguageCode, SmartEstimatorCopy> = {
  en: {
    clientNameLabel: 'Your Full Name',
    clientNamePlaceholder: 'e.g. Amina Juma',
    websiteNameLabel: 'Website / Brand Name',
    websiteNamePlaceholder: 'e.g. Kilimanjaro Crafts Store',
    websiteTypeLabel: '1. Select Website Type',
    businessTypeLabel: '2. Select Business Sector',
    desiredNotesLabel: 'How do you want your website to work? (Optional)',
    desiredNotesPlaceholder: 'e.g. Customers browse products, pay via M-Pesa, and receive WhatsApp confirmation...',
    analyzeBtn: 'Process & Analyze Website Plan',
    analyzingLabel: 'Processing website & business logic...',
    questionsTitle: 'System Confirmation Questions',
    questionsSubtitle: 'Confirm if you want your website built this way, or adjust before sending:',
    yesKeepLabel: 'Yes, build it like this',
    noAdjustLabel: 'Simplify / Not needed',
    q1Prompt: 'Include instant customer conversion flow (direct checkout, booking, or catalog inquiry) tailored for',
    q2Prompt: 'Automatically route customer inquiries and order alerts directly to your business WhatsApp?',
    q3Prompt: 'Provide easy content updates and SEO structure ready for local & international visitors?',
    recommendationsTitle: 'Smart Advisor: What to Add & What to Trim',
    addTitle: 'Recommended to Add',
    trimTitle: 'Recommended to Trim & Save',
    applyAddBtn: '+ Add',
    appliedBadge: 'Applied',
    applyTrimBtn: 'Trim & Save',
    noAddNeeded: 'Your core features already cover all essentials for this business.',
    noTrimNeeded: 'Your current configuration is lean with zero unnecessary bloat.',
    whatsappBtn: 'Send Calculation via WhatsApp',
    whatsappValidationHint: 'Enter your Name and Website Name above to unlock direct WhatsApp dispatch.',
    savedNotificationBadge: 'Saved! Owen has received your request notification.',
    saveOnlyBtn: 'Save Request First',
    websiteTypes: {
      corporate: { label: 'Business / Corporate', hint: 'Company profile & leads' },
      ecommerce: { label: 'Online Store / Shop', hint: 'Catalog, cart & checkout' },
      booking: { label: 'Booking & Appointments', hint: 'Calendar, slots & alerts' },
      portfolio: { label: 'Portfolio / Creator', hint: 'Showcase & client trust' },
      saas: { label: 'SaaS / Product Launch', hint: 'Pricing, demos & signup' },
      'ngo-school': { label: 'NGO / School / Portal', hint: 'Programs, news & forms' },
    },
    businessTypes: {
      retail: 'Retail & Wholesale',
      restaurant: 'Restaurant & Food',
      agency: 'Agency & Consulting',
      healthcare: 'Clinic & Healthcare',
      'real-estate': 'Real Estate',
      logistics: 'Tours & Logistics',
      tech: 'Tech & Startup',
      beauty: 'Fashion & Beauty',
    },
    recMessages: {
      addEcommerceForRetail: 'Add Store & M-Pesa Checkout so shoppers can order directly.',
      addWhatsappCapture: 'Add WhatsApp & Lead Forms so visitors convert in one tap.',
      addCustomDomain: 'Add Custom Domain & SSL for brand credibility and Google ranking.',
      addMultilingual: 'Add Swahili + English support to serve East African and global clients.',
      addAiCopy: 'Add AI Copy & Layout Gen to launch faster with persuasive headlines.',
      addCmsExport: 'Add Live CMS so your team can update listings and announcements.',
      trimExcessPages: 'Trim pages to the optimal count to reduce cost and launch days sooner.',
      trimUnusedEcommerce: 'Remove full Store Checkout if you only need catalog display & WhatsApp orders.',
      trimHeavyCms: 'Remove Live CMS Export to save $240 if updates are infrequent.',
    },
  },
  sw: {
    clientNameLabel: 'Jina Lako Kamili',
    clientNamePlaceholder: 'Mfano: Amina Juma',
    websiteNameLabel: 'Jina la Website / Biashara Yako',
    websiteNamePlaceholder: 'Mfano: Zuri Fashion Store',
    websiteTypeLabel: '1. Chagua Aina ya Website Unayotaka',
    businessTypeLabel: '2. Chagua Aina ya Biashara Yako',
    desiredNotesLabel: 'Unahitaji website yako ifanyeje kazi? (Hiari)',
    desiredNotesPlaceholder: 'Mfano: Wateja wachague bidhaa, walipe kwa simu, kisha nipokee oda WhatsApp...',
    analyzeBtn: 'Chakata & Pata Mapendekezo ya Mfumo',
    analyzingLabel: 'Mfumo unachakata aina ya website na biashara yako...',
    questionsTitle: 'Maswali ya Uthibitisho wa Mfumo',
    questionsSubtitle: 'Thibitisha kama ndivyo unavyohitaji website yako iwe, au badilisha hapa:',
    yesKeepLabel: 'Ndiyo, iwe hivyo',
    noAdjustLabel: 'Punguza / Sihitaji',
    q1Prompt: 'Je, ungependa wateja waweze kuchukua hatua papo hapo (kuagiza, kuweka miadi au kuomba huduma) kwa biashara ya',
    q2Prompt: 'Je, ungependa maombi yote ya wateja na taarifa za oda ziingie moja kwa moja kwenye WhatsApp yako?',
    q3Prompt: 'Je, ungependa mfumo uwe na mpangilio rahisi wa kubadili taarifa na kuonekana haraka Google?',
    recommendationsTitle: 'Mapendekezo ya Mfumo: Nini Uongeze & Nini Upunguze',
    addTitle: 'Nini Uongeze (Kuongeza Matokeo)',
    trimTitle: 'Nini Upunguze (Kuokoa Gharama)',
    applyAddBtn: '+ Ongeza',
    appliedBadge: 'Imeongezwa',
    applyTrimBtn: 'Punguza & Okoa',
    noAddNeeded: 'Uchaguzi wako tayari una kila kitu muhimu kwa biashara hii.',
    noTrimNeeded: 'Mpangilio wako uko sawa kabisa bila gharama za ziada zisizo za lazima.',
    whatsappBtn: 'Tuma Maelezo & Kiasi Kwenye WhatsApp',
    whatsappValidationHint: 'Jaza Jina Lako na Jina la Website hapo juu ili kufungua kitufe cha WhatsApp.',
    savedNotificationBadge: 'Imehifadhiwa! Mmiliki amepokea taarifa yako papo hapo.',
    saveOnlyBtn: 'Hifadhi Maombi Kwanza',
    websiteTypes: {
      corporate: { label: 'Website ya Kampuni', hint: 'Wasifu, huduma & wateja' },
      ecommerce: { label: 'Duka Mtandaoni (Shop)', hint: 'Bidhaa, kikapu & malipo' },
      booking: { label: 'Mfumo wa Booking / Miadi', hint: 'Ratiba, vyumba & huduma' },
      portfolio: { label: 'Portfolio / Mbunifu', hint: 'Kazi zako & uaminifu' },
      saas: { label: 'Mfumo / Bidhaa ya Tech', hint: 'SaaS, bei & usajili' },
      'ngo-school': { label: 'Taasisi / Shule / NGO', hint: 'Taarifa, fomu & miradi' },
    },
    businessTypes: {
      retail: 'Biashara / Duka',
      restaurant: 'Mgahawa & Chakula',
      agency: 'Ushauri & Wakala',
      healthcare: 'Kliniki & Afya',
      'real-estate': 'Nyumba & Viwanja',
      logistics: 'Usafiri & Utalii',
      tech: 'Teknolojia & Startup',
      beauty: 'Mitindo & Urembo',
    },
    recMessages: {
      addEcommerceForRetail: 'Ongeza Duka & Malipo ya Simu (M-Pesa/TigoPesa) ili wateja walipe moja kwa moja.',
      addWhatsappCapture: 'Ongeza WhatsApp & Fomu za Wateja ili kila mtembeleaji aweze kuwasiliana haraka.',
      addCustomDomain: 'Ongeza Kikoa Maalum (.co.tz / .com) & SSL kwa uaminifu wa biashara.',
      addMultilingual: 'Ongeza Lugha ya Kiswahili + Kiingereza ili kuvutia wateja wa ndani na nje.',
      addAiCopy: 'Ongeza AI ya Maandishi & Muundo ili website ikamilike haraka kwa ujumbe wenye nguvu.',
      addCmsExport: 'Ongeza CMS ili uweze kupakia bidhaa au matangazo mapya mwenyewe.',
      trimExcessPages: 'Punguza idadi ya kurasa kufikia kiwango kinachotosha ili kuokoa bajeti na muda.',
      trimUnusedEcommerce: 'Ondoa mfumo mzima wa kikapu cha malipo kama unataka kuonyesha bidhaa na kupokea oda WhatsApp tu.',
      trimHeavyCms: 'Ondoa CMS ya ziada kuokoa $240 kama hutakuwa unabadili kurasa kila siku.',
    },
  },
  fr: {
    clientNameLabel: 'Votre Nom Complet',
    clientNamePlaceholder: 'ex. Jean Bosco',
    websiteNameLabel: 'Nom du Site / Marque',
    websiteNamePlaceholder: 'ex. Kivu Fresh Market',
    websiteTypeLabel: '1. Type de Site Web',
    businessTypeLabel: '2. Secteur d’Activité',
    desiredNotesLabel: 'Comment souhaitez-vous que le site fonctionne ? (Optionnel)',
    desiredNotesPlaceholder: 'ex. Catalogue, paiement mobile et alerte WhatsApp...',
    analyzeBtn: 'Analyser & Confirmer le Plan',
    analyzingLabel: 'Analyse de votre activité en cours...',
    questionsTitle: 'Questions de Confirmation',
    questionsSubtitle: 'Confirmez ces choix ou ajustez selon votre besoin :',
    yesKeepLabel: 'Oui, garder ainsi',
    noAdjustLabel: 'Simplifier',
    q1Prompt: 'Activer un parcours client direct (commande, réservation ou devis) adapté à',
    q2Prompt: 'Envoyer automatiquement les demandes et commandes vers votre WhatsApp ?',
    q3Prompt: 'Inclure une structure SEO et une gestion simple des contenus ?',
    recommendationsTitle: 'Recommandations : Quoi Ajouter & Quoi Réduire',
    addTitle: 'À Ajouter',
    trimTitle: 'À Réduire pour Économiser',
    applyAddBtn: '+ Ajouter',
    appliedBadge: 'Ajouté',
    applyTrimBtn: 'Réduire',
    noAddNeeded: 'Votre configuration couvre déjà les fonctionnalités clés.',
    noTrimNeeded: 'Votre configuration est optimisée sans superflu.',
    whatsappBtn: 'Envoyer le Calcul sur WhatsApp',
    whatsappValidationHint: 'Renseignez votre nom et le nom du site pour envoyer via WhatsApp.',
    savedNotificationBadge: 'Enregistré ! Owen a reçu votre notification.',
    saveOnlyBtn: 'Enregistrer la demande',
    websiteTypes: {
      corporate: { label: 'Site Entreprise', hint: 'Présentation & leads' },
      ecommerce: { label: 'Boutique en Ligne', hint: 'Panier & Mobile Money' },
      booking: { label: 'Réservations / RDV', hint: 'Calendrier & créneaux' },
      portfolio: { label: 'Portfolio / Créateur', hint: 'Projets & vitrine' },
      saas: { label: 'SaaS / Produit Tech', hint: 'Tarifs & démo' },
      'ngo-school': { label: 'ONG / École / Portail', hint: 'Programmes & formulaires' },
    },
    businessTypes: {
      retail: 'Commerce & Détail',
      restaurant: 'Restaurant & Food',
      agency: 'Agence & Conseil',
      healthcare: 'Clinique & Santé',
      'real-estate': 'Immobilier',
      logistics: 'Transport & Tourisme',
      tech: 'Tech & Startup',
      beauty: 'Mode & Beauté',
    },
    recMessages: {
      addEcommerceForRetail: 'Ajoutez la Boutique & Paiement Mobile pour vendre directement.',
      addWhatsappCapture: 'Ajoutez WhatsApp & Formulaires pour convertir vos visiteurs.',
      addCustomDomain: 'Ajoutez Domaine & SSL pour renforcer la confiance.',
      addMultilingual: 'Ajoutez le support multilingue pour toucher plus de clients.',
      addAiCopy: 'Ajoutez le contenu IA pour lancer plus vite.',
      addCmsExport: 'Ajoutez le CMS Live pour modifier vos pages facilement.',
      trimExcessPages: 'Réduisez le nombre de pages pour diminuer coût et délai.',
      trimUnusedEcommerce: 'Retirez le module E-commerce si vous prenez les commandes via WhatsApp.',
      trimHeavyCms: 'Retirez le CMS avancé pour économiser $240.',
    },
  },
  es: {
    clientNameLabel: 'Tu Nombre Completo',
    clientNamePlaceholder: 'ej. Carlos Mendoza',
    websiteNameLabel: 'Nombre de la Web / Marca',
    websiteNamePlaceholder: 'ej. Tienda Serengeti',
    websiteTypeLabel: '1. Tipo de Sitio Web',
    businessTypeLabel: '2. Sector de Negocio',
    desiredNotesLabel: '¿Cómo quieres que funcione tu web? (Opcional)',
    desiredNotesPlaceholder: 'ej. Catálogo, pagos móviles y pedidos por WhatsApp...',
    analyzeBtn: 'Procesar y Analizar Plan',
    analyzingLabel: 'Procesando tipo de web y negocio...',
    questionsTitle: 'Preguntas de Confirmación',
    questionsSubtitle: 'Confirma si deseas tu web así o simplifica:',
    yesKeepLabel: 'Sí, mantener así',
    noAdjustLabel: 'Simplificar',
    q1Prompt: 'Incluir flujo directo de conversión (compra, reserva o contacto) para',
    q2Prompt: '¿Enviar automáticamente consultas y pedidos a tu WhatsApp?',
    q3Prompt: '¿Incluir estructura SEO y actualización sencilla de contenido?',
    recommendationsTitle: 'Recomendaciones: Qué Añadir y Qué Reducir',
    addTitle: 'Recomendado Añadir',
    trimTitle: 'Recomendado Reducir',
    applyAddBtn: '+ Añadir',
    appliedBadge: 'Añadido',
    applyTrimBtn: 'Reducir',
    noAddNeeded: 'Tu selección ya incluye lo esencial.',
    noTrimNeeded: 'Tu configuración actual no tiene excesos.',
    whatsappBtn: 'Enviar Cálculo por WhatsApp',
    whatsappValidationHint: 'Completa tu nombre y nombre de la web para enviar por WhatsApp.',
    savedNotificationBadge: '¡Guardado! Owen recibió la notificación.',
    saveOnlyBtn: 'Guardar solicitud',
    websiteTypes: {
      corporate: { label: 'Web Corporativa', hint: 'Empresa y clientes' },
      ecommerce: { label: 'Tienda Online', hint: 'Carrito y pagos' },
      booking: { label: 'Reservas / Citas', hint: 'Agenda y turnos' },
      portfolio: { label: 'Portafolio', hint: 'Muestra profesional' },
      saas: { label: 'SaaS / Lanzamiento', hint: 'Planes y registro' },
      'ngo-school': { label: 'ONG / Escuela', hint: 'Programas y formularios' },
    },
    businessTypes: {
      retail: 'Comercio / Tienda',
      restaurant: 'Restaurante',
      agency: 'Agencia y Consultoría',
      healthcare: 'Clínica y Salud',
      'real-estate': 'Bienes Raíces',
      logistics: 'Turismo y Logística',
      tech: 'Tech y Startup',
      beauty: 'Moda y Belleza',
    },
    recMessages: {
      addEcommerceForRetail: 'Añade Tienda y Pago Móvil para vender directamente.',
      addWhatsappCapture: 'Añade WhatsApp y Formularios para captar clientes al instante.',
      addCustomDomain: 'Añade Dominio Propio y SSL para mayor confianza.',
      addMultilingual: 'Añade soporte multilingüe para ampliar alcance.',
      addAiCopy: 'Añade Textos IA para acelerar el lanzamiento.',
      addCmsExport: 'Añade CMS en Vivo para editar contenido fácilmente.',
      trimExcessPages: 'Reduce páginas para bajar presupuesto y tiempo.',
      trimUnusedEcommerce: 'Quita la tienda completa si solo tomas pedidos por WhatsApp.',
      trimHeavyCms: 'Quita el CMS avanzado para ahorrar $240.',
    },
  },
  ar: {
    clientNameLabel: 'الاسم الكامل',
    clientNamePlaceholder: 'مثال: سالم علي',
    websiteNameLabel: 'اسم الموقع / العلامة',
    websiteNamePlaceholder: 'مثال: متجر زنجبار',
    websiteTypeLabel: '1. اختر نوع الموقع',
    businessTypeLabel: '2. اختر نوع النشاط',
    desiredNotesLabel: 'كيف تريد أن يعمل موقعك؟ (اختياري)',
    desiredNotesPlaceholder: 'مثال: عرض المنتجات والدفع واستلام الطلبات عبر واتساب...',
    analyzeBtn: 'تحليل الخطة وتأكيدها',
    analyzingLabel: 'جارٍ تحليل نوع الموقع والنشاط...',
    questionsTitle: 'أسئلة التأكيد',
    questionsSubtitle: 'أكد رغبتك في هذه الميزات أو قم بالتبسيط:',
    yesKeepLabel: 'نعم، أريده هكذا',
    noAdjustLabel: 'تبسيط',
    q1Prompt: 'هل تريد مسار تحويل مباشر (طلب، حجز، أو تواصل) مخصص لنشاط',
    q2Prompt: 'هل تريد إرسال استفسارات العملاء وطلباتهم مباشرة إلى واتساب؟',
    q3Prompt: 'هل تريد بنية SEO وتحديثاً سهلاً للمحتوى؟',
    recommendationsTitle: 'التوصيات الذكية: ما تضيفه وما تقلله',
    addTitle: 'يُنصح بإضافته',
    trimTitle: 'يُنصح بتقليله للتوفير',
    applyAddBtn: '+ إضافة',
    appliedBadge: 'تمت الإضافة',
    applyTrimBtn: 'تقليل وتوفير',
    noAddNeeded: 'اختيارك الحالي يغطي جميع الأساسيات.',
    noTrimNeeded: 'الإعدادات الحالية متوازنة دون تكاليف زائدة.',
    whatsappBtn: 'إرسال الحساب عبر واتساب',
    whatsappValidationHint: 'أدخل اسمك واسم الموقع لتفعيل زر واتساب.',
    savedNotificationBadge: 'تم الحفظ! وصل الإشعار إلى أوين.',
    saveOnlyBtn: 'حفظ الطلب',
    websiteTypes: {
      corporate: { label: 'موقع شركة', hint: 'تعريف وخدمات' },
      ecommerce: { label: 'متجر إلكتروني', hint: 'سلة ودفع إلكتروني' },
      booking: { label: 'حجوزات ومواعيد', hint: 'تقويم وجدولة' },
      portfolio: { label: 'معرض أعمال', hint: 'عرض المشاريع' },
      saas: { label: 'منصة SaaS', hint: 'أسعار وتسجيل' },
      'ngo-school': { label: 'مؤسسة / مدرسة', hint: 'برامج ونماذج' },
    },
    businessTypes: {
      retail: 'تجارة وتجزئة',
      restaurant: 'مطاعم وأغذية',
      agency: 'استشارات ووكالات',
      healthcare: 'عيادات وصحة',
      'real-estate': 'عقارات',
      logistics: 'نقل وسياحة',
      tech: 'تقنية وشركات ناشئة',
      beauty: 'أزياء وتجميل',
    },
    recMessages: {
      addEcommerceForRetail: 'أضف المتجر والدفع المباشر لزيادة المبيعات.',
      addWhatsappCapture: 'أضف تكامل واتساب لسرعة التواصل مع العملاء.',
      addCustomDomain: 'أضف النطاق المخصص وشهادة SSL للموثوقية.',
      addMultilingual: 'أضف تعدد اللغات للوصول لجمهور أوسع.',
      addAiCopy: 'أضف توليد النصوص بالذكاء الاصطناعي لتسريع الإطلاق.',
      addCmsExport: 'أضف محرر CMS لتعديل الصفحات بسهولة.',
      trimExcessPages: 'قلل عدد الصفحات لتقليل التكلفة ومدة التنفيذ.',
      trimUnusedEcommerce: 'أزل نظام المتجر الكامل إذا كنت تكتفي بالطلبات عبر واتساب.',
      trimHeavyCms: 'أزل نظام CMS المتقدم لتوفير 240 دولاراً.',
    },
  },
  zh: {
    clientNameLabel: '您的姓名',
    clientNamePlaceholder: '例如：张明',
    websiteNameLabel: '网站/品牌名称',
    websiteNamePlaceholder: '例如：丝路优选商城',
    websiteTypeLabel: '1. 选择网站类型',
    businessTypeLabel: '2. 选择所属行业',
    desiredNotesLabel: '希望网站如何运作？（可选）',
    desiredNotesPlaceholder: '例如：客户浏览商品并下单，结果直接发到 WhatsApp...',
    analyzeBtn: '智能分析与确认方案',
    analyzingLabel: '正在分析您的网站类型与业务场景...',
    questionsTitle: '系统确认问题',
    questionsSubtitle: '请确认是否按以下方式构建，或精简调整：',
    yesKeepLabel: '是的，按此构建',
    noAdjustLabel: '精简此项',
    q1Prompt: '是否为以下业务配置即时转化流程（直接下单、预约或咨询）：',
    q2Prompt: '是否将客户咨询与订单提醒自动发送至您的 WhatsApp？',
    q3Prompt: '是否需要清晰的 SEO 结构与便捷的内容维护方式？',
    recommendationsTitle: '智能建议：可增加与可精简项',
    addTitle: '建议增加',
    trimTitle: '建议精简以节省预算',
    applyAddBtn: '+ 添加',
    appliedBadge: '已添加',
    applyTrimBtn: '精简并节省',
    noAddNeeded: '当前配置已涵盖该行业的核心需求。',
    noTrimNeeded: '当前配置精炼合理，无多余成本。',
    whatsappBtn: '保存并通过 WhatsApp 发送报价',
    whatsappValidationHint: '填写姓名与网站名称即可解锁 WhatsApp 一键发送。',
    savedNotificationBadge: '已保存！Owen 已收到您的需求通知。',
    saveOnlyBtn: '仅保存需求',
    websiteTypes: {
      corporate: { label: '企业官网', hint: '品牌展示与获客' },
      ecommerce: { label: '在线商城', hint: '商品购物车与支付' },
      booking: { label: '预约系统', hint: '日程与时段预订' },
      portfolio: { label: '作品集官网', hint: '案例展示与信任背书' },
      saas: { label: 'SaaS 产品页', hint: '定价与注册引导' },
      'ngo-school': { label: '机构 / 学校官网', hint: '项目发布与表单' },
    },
    businessTypes: {
      retail: '零售与批发',
      restaurant: '餐饮美食',
      agency: '咨询与代理',
      healthcare: '诊所与医疗',
      'real-estate': '房地产',
      logistics: '物流与旅游',
      tech: '科技与初创',
      beauty: '时尚与美业',
    },
    recMessages: {
      addEcommerceForRetail: '建议添加在线商城与移动支付，直接完成交易。',
      addWhatsappCapture: '建议添加 WhatsApp 表单对接，提升客户转化率。',
      addCustomDomain: '建议绑定自定义域名与 SSL，增强品牌可信度。',
      addMultilingual: '建议添加多语言支持，覆盖本地与国际访客。',
      addAiCopy: '建议启用 AI 文案与布局生成，加快上线速度。',
      addCmsExport: '建议启用在线 CMS，方便随时更新内容。',
      trimExcessPages: '可适当减少页面数量，缩短工期并降低预算。',
      trimUnusedEcommerce: '如仅展示目录并通过 WhatsApp 接单，可移除完整商城模块。',
      trimHeavyCms: '如不常修改页面，可移除高阶 CMS 节省 $240。',
    },
  },
  pt: {
    clientNameLabel: 'Seu Nome Completo',
    clientNamePlaceholder: 'ex. Ana Silva',
    websiteNameLabel: 'Nome do Site / Marca',
    websiteNamePlaceholder: 'ex. Loja Savana',
    websiteTypeLabel: '1. Tipo de Site',
    businessTypeLabel: '2. Setor do Negócio',
    desiredNotesLabel: 'Como você quer que o site funcione? (Opcional)',
    desiredNotesPlaceholder: 'ex. Catálogo, pagamento móvel e pedidos no WhatsApp...',
    analyzeBtn: 'Analisar & Confirmar Plano',
    analyzingLabel: 'Processando tipo de site e negócio...',
    questionsTitle: 'Perguntas de Confirmação',
    questionsSubtitle: 'Confirme se deseja seu site assim ou simplifique:',
    yesKeepLabel: 'Sim, manter assim',
    noAdjustLabel: 'Simplificar',
    q1Prompt: 'Incluir fluxo direto de conversão (compra, agendamento ou contato) para',
    q2Prompt: 'Enviar automaticamente leads e pedidos para o seu WhatsApp?',
    q3Prompt: 'Incluir estrutura SEO e gestão simples de conteúdo?',
    recommendationsTitle: 'Recomendações: O que Adicionar e Reduzir',
    addTitle: 'Recomendado Adicionar',
    trimTitle: 'Recomendado Reduzir',
    applyAddBtn: '+ Adicionar',
    appliedBadge: 'Adicionado',
    applyTrimBtn: 'Reduzir',
    noAddNeeded: 'Sua seleção já cobre o essencial.',
    noTrimNeeded: 'Configuração enxuta sem custos extras.',
    whatsappBtn: 'Enviar Cálculo no WhatsApp',
    whatsappValidationHint: 'Preencha seu nome e o nome do site para enviar pelo WhatsApp.',
    savedNotificationBadge: 'Salvo! Owen recebeu sua notificação.',
    saveOnlyBtn: 'Salvar pedido',
    websiteTypes: {
      corporate: { label: 'Site Corporativo', hint: 'Empresa & leads' },
      ecommerce: { label: 'Loja Online', hint: 'Carrinho & pagamento' },
      booking: { label: 'Agendamentos', hint: 'Horários & reservas' },
      portfolio: { label: 'Portfólio', hint: 'Projetos & marca' },
      saas: { label: 'SaaS / Produto', hint: 'Planos & cadastro' },
      'ngo-school': { label: 'ONG / Escola', hint: 'Programas & formulários' },
    },
    businessTypes: {
      retail: 'Varejo & Loja',
      restaurant: 'Restaurante',
      agency: 'Agência & Consultoria',
      healthcare: 'Clínica & Saúde',
      'real-estate': 'Imobiliária',
      logistics: 'Turismo & Logística',
      tech: 'Tech & Startup',
      beauty: 'Moda & Beleza',
    },
    recMessages: {
      addEcommerceForRetail: 'Adicione Loja & Pagamento Móvel para vender direto.',
      addWhatsappCapture: 'Adicione WhatsApp & Formulários para converter visitantes.',
      addCustomDomain: 'Adicione Domínio Próprio & SSL para credibilidade.',
      addMultilingual: 'Adicione suporte multilíngue para ampliar alcance.',
      addAiCopy: 'Adicione Texto & Layout com IA para lançar mais rápido.',
      addCmsExport: 'Adicione CMS ao Vivo para editar páginas facilmente.',
      trimExcessPages: 'Reduza páginas para economizar prazo e orçamento.',
      trimUnusedEcommerce: 'Remova a loja completa se usar apenas pedidos via WhatsApp.',
      trimHeavyCms: 'Remova o CMS avançado para economizar $240.',
    },
  },
  de: {
    clientNameLabel: 'Ihr vollständiger Name',
    clientNamePlaceholder: 'z. B. Lukas Weber',
    websiteNameLabel: 'Website- / Markenname',
    websiteNamePlaceholder: 'z. B. Safari Gear Shop',
    websiteTypeLabel: '1. Website-Typ wählen',
    businessTypeLabel: '2. Branche wählen',
    desiredNotesLabel: 'Wie soll Ihre Website funktionieren? (Optional)',
    desiredNotesPlaceholder: 'z. B. Produktkatalog, Mobile Payment und WhatsApp-Anfragen...',
    analyzeBtn: 'Plan Prüfen & Analysieren',
    analyzingLabel: 'Website- und Branchenlogik wird geprüft...',
    questionsTitle: 'Bestätigungsfragen',
    questionsSubtitle: 'Bestätigen Sie die gewünschte Umsetzung oder vereinfachen Sie:',
    yesKeepLabel: 'Ja, genau so',
    noAdjustLabel: 'Vereinfachen',
    q1Prompt: 'Direkten Conversion-Flow (Bestellung, Buchung oder Anfrage) integrieren für',
    q2Prompt: 'Anfragen und Bestellungen automatisch an Ihr WhatsApp senden?',
    q3Prompt: 'Saubere SEO-Struktur und einfache Inhaltsverwaltung einrichten?',
    recommendationsTitle: 'Empfehlungen: Hinzufügen & Einsparen',
    addTitle: 'Empfohlen hinzuzufügen',
    trimTitle: 'Empfohlen zu reduzieren',
    applyAddBtn: '+ Hinzufügen',
    appliedBadge: 'Aktiv',
    applyTrimBtn: 'Reduzieren',
    noAddNeeded: 'Ihre Auswahl deckt bereits alles Wichtige ab.',
    noTrimNeeded: 'Ihre Konfiguration ist schlank und effizient.',
    whatsappBtn: 'Kalkulation per WhatsApp senden',
    whatsappValidationHint: 'Bitte Namen und Website-Namen eingeben, um WhatsApp freizuschalten.',
    savedNotificationBadge: 'Gespeichert! Owen wurde benachrichtigt.',
    saveOnlyBtn: 'Anfrage speichern',
    websiteTypes: {
      corporate: { label: 'Unternehmenswebsite', hint: 'Profil & Leads' },
      ecommerce: { label: 'Online-Shop', hint: 'Warenkorb & Zahlung' },
      booking: { label: 'Buchungsportal', hint: 'Termine & Kalender' },
      portfolio: { label: 'Portfolio', hint: 'Referenzen & Marke' },
      saas: { label: 'SaaS / Produkt', hint: 'Preise & Demo' },
      'ngo-school': { label: 'NGO / Schule', hint: 'Programme & Formulare' },
    },
    businessTypes: {
      retail: 'Einzelhandel & Shop',
      restaurant: 'Gastronomie',
      agency: 'Agentur & Beratung',
      healthcare: 'Klinik & Gesundheit',
      'real-estate': 'Immobilien',
      logistics: 'Logistik & Reisen',
      tech: 'Tech & Startup',
      beauty: 'Mode & Beauty',
    },
    recMessages: {
      addEcommerceForRetail: 'Shop & Mobile Payment für Direktverkäufe hinzufügen.',
      addWhatsappCapture: 'WhatsApp & Lead-Forms für schnelle Anfragen ergänzen.',
      addCustomDomain: 'Custom Domain & SSL für Vertrauen und SEO aktivieren.',
      addMultilingual: 'Mehrsprachigkeit für größere Reichweite ergänzen.',
      addAiCopy: 'KI-Text & Layout für schnelleren Launch aktivieren.',
      addCmsExport: 'Live-CMS für einfache eigene Updates hinzufügen.',
      trimExcessPages: 'Seitenanzahl optimieren, um Budget und Zeit zu sparen.',
      trimUnusedEcommerce: 'Shop-Checkout entfernen, wenn Bestellungen nur per WhatsApp laufen.',
      trimHeavyCms: 'Live-CMS entfernen und $240 sparen.',
    },
  },
  ja: {
    clientNameLabel: 'お名前',
    clientNamePlaceholder: '例：田中 太郎',
    websiteNameLabel: 'サイト名 / ブランド名',
    websiteNamePlaceholder: '例：サバンナクラフト',
    websiteTypeLabel: '1. サイト種別を選択',
    businessTypeLabel: '2. 業種を選択',
    desiredNotesLabel: 'サイトに求める動作（任意）',
    desiredNotesPlaceholder: '例：商品一覧、決済、WhatsApp通知連携など...',
    analyzeBtn: 'プランを解析して確認',
    analyzingLabel: 'サイト種別と業種を解析しています...',
    questionsTitle: '確認質問',
    questionsSubtitle: 'この仕様で進めるかご確認ください：',
    yesKeepLabel: 'はい、この仕様で進める',
    noAdjustLabel: 'シンプルにする',
    q1Prompt: '次の業種向けにコンバージョン導線（注文・予約・問い合わせ）を組み込みますか：',
    q2Prompt: '問い合わせや注文通知を自動でWhatsAppへ送信しますか？',
    q3Prompt: 'SEO設計と簡単なコンテンツ更新機能を含めますか？',
    recommendationsTitle: '最適化アドバイス：追加・削減の提案',
    addTitle: '追加をおすすめ',
    trimTitle: '削減・節約をおすすめ',
    applyAddBtn: '+ 追加',
    appliedBadge: '追加済み',
    applyTrimBtn: '削減して節約',
    noAddNeeded: '必要な機能がすでに揃っています。',
    noTrimNeeded: '無駄のない最適な構成です。',
    whatsappBtn: '計算結果をWhatsAppで送信',
    whatsappValidationHint: 'お名前とサイト名を入力するとWhatsApp送信が有効になります。',
    savedNotificationBadge: '保存完了！Owenに通知されました。',
    saveOnlyBtn: '先に保存する',
    websiteTypes: {
      corporate: { label: '企業サイト', hint: '会社案内・リード獲得' },
      ecommerce: { label: 'ECショップ', hint: 'カート・決済連携' },
      booking: { label: '予約サイト', hint: 'カレンダー予約' },
      portfolio: { label: 'ポートフォリオ', hint: '実績紹介' },
      saas: { label: 'SaaS・サービス', hint: '料金・登録導線' },
      'ngo-school': { label: '学校・団体', hint: '案内・フォーム' },
    },
    businessTypes: {
      retail: '小売・卸売',
      restaurant: '飲食・レストラン',
      agency: 'コンサル・制作',
      healthcare: '医療・クリニック',
      'real-estate': '不動産',
      logistics: '物流・観光',
      tech: 'IT・スタートアップ',
      beauty: '美容・ファッション',
    },
    recMessages: {
      addEcommerceForRetail: '直接販売向けにEC・決済機能を追加することをおすすめします。',
      addWhatsappCapture: '離脱防止のためWhatsApp・問い合わせ連携を追加しましょう。',
      addCustomDomain: '信頼性向上のため独自ドメイン＆SSLを追加しましょう。',
      addMultilingual: '幅広い顧客向けに多言語対応を追加しましょう。',
      addAiCopy: '公開を早めるためAIコピー生成を追加しましょう。',
      addCmsExport: '自社更新のためライブCMSを追加しましょう。',
      trimExcessPages: 'ページ数を適正化して費用と納期を短縮できます。',
      trimUnusedEcommerce: 'WhatsApp注文のみならEC決済を外して節約できます。',
      trimHeavyCms: '更新頻度が少なければCMSを外して$240節約できます。',
    },
  },
  hi: {
    clientNameLabel: 'आपका पूरा नाम',
    clientNamePlaceholder: 'उदा. रोहित शर्मा',
    websiteNameLabel: 'वेबसाइट / ब्रांड का नाम',
    websiteNamePlaceholder: 'उदा. सफारी मार्ट',
    websiteTypeLabel: '1. वेबसाइट का प्रकार चुनें',
    businessTypeLabel: '2. व्यवसाय का क्षेत्र चुनें',
    desiredNotesLabel: 'आप वेबसाइट से क्या काम चाहते हैं? (वैकल्पिक)',
    desiredNotesPlaceholder: 'उदा. उत्पाद कैटलॉग, पेमेंट और WhatsApp पर ऑर्डर...',
    analyzeBtn: 'प्लान प्रोसेस और विश्लेषण करें',
    analyzingLabel: 'वेबसाइट और व्यवसाय का विश्लेषण हो रहा है...',
    questionsTitle: 'पुष्टि प्रश्न',
    questionsSubtitle: 'पुष्टि करें कि क्या आप अपनी वेबसाइट ऐसी चाहते हैं:',
    yesKeepLabel: 'हाँ, ऐसा ही रखें',
    noAdjustLabel: 'सरल करें',
    q1Prompt: 'क्या इस व्यवसाय के लिए डायरेक्ट कन्वर्ज़न फ़्लो (ऑर्डर, बुकिंग या लीड) शामिल करें:',
    q2Prompt: 'क्या ग्राहकों के संदेश और ऑर्डर सीधे आपके WhatsApp पर जाएँ?',
    q3Prompt: 'क्या SEO और आसान कंटेंट अपडेट शामिल करें?',
    recommendationsTitle: 'सिस्टम सलाह: क्या जोड़ें और क्या कम करें',
    addTitle: 'जोड़ने की सलाह',
    trimTitle: 'बचत के लिए कम करें',
    applyAddBtn: '+ जोड़ें',
    appliedBadge: 'जुड़ा हुआ',
    applyTrimBtn: 'कम करें',
    noAddNeeded: 'आपकी पसंद में सभी मुख्य सुविधाएँ पहले से हैं।',
    noTrimNeeded: 'आपका सेटअप बिल्कुल संतुलित है।',
    whatsappBtn: 'WhatsApp पर अनुमान भेजें',
    whatsappValidationHint: 'WhatsApp बटन खोलने के लिए ऊपर नाम और वेबसाइट का नाम भरें।',
    savedNotificationBadge: 'सहेजा गया! ओवेन को सूचना मिल गई है।',
    saveOnlyBtn: 'पहले अनुरोध सहेजें',
    websiteTypes: {
      corporate: { label: 'बिज़नेस / कॉर्पोरेट', hint: 'कंपनी और लीड' },
      ecommerce: { label: 'ऑनलाइन स्टोर', hint: 'कार्ट और पेमेंट' },
      booking: { label: 'बुकिंग और अपॉइंटमेंट', hint: 'कैलेंडर और स्लॉट' },
      portfolio: { label: 'पोर्टफोलियो', hint: 'काम और पहचान' },
      saas: { label: 'SaaS / प्रोडक्ट', hint: 'प्राइसिंग और डेमो' },
      'ngo-school': { label: 'NGO / स्कूल', hint: 'कार्यक्रम और फ़ॉर्म' },
    },
    businessTypes: {
      retail: 'रिटेल और दुकान',
      restaurant: 'रेस्तरां और फ़ूड',
      agency: 'एजेंसी और सलाह',
      healthcare: 'क्लिनिक और स्वास्थ्य',
      'real-estate': 'रियल एस्टेट',
      logistics: 'लॉजिस्टिक्स और ट्रैवल',
      tech: 'टेक और स्टार्टअप',
      beauty: 'फ़ैशन और ब्यूटी',
    },
    recMessages: {
      addEcommerceForRetail: 'सीधी बिक्री के लिए स्टोर और पेमेंट जोड़ें।',
      addWhatsappCapture: 'तेज़ लीड्स के लिए WhatsApp और फ़ॉर्म जोड़ें।',
      addCustomDomain: 'विश्वसनीयता के लिए कस्टम डोमेन और SSL जोड़ें।',
      addMultilingual: 'अधिक ग्राहकों के लिए बहुभाषी सपोर्ट जोड़ें।',
      addAiCopy: 'तेज़ लॉन्च के लिए AI कॉपी और लेआउट जोड़ें।',
      addCmsExport: 'आसान बदलाव के लिए लाइव CMS जोड़ें।',
      trimExcessPages: 'लागत और समय बचाने के लिए पेज संख्या सीमित करें।',
      trimUnusedEcommerce: 'केवल WhatsApp ऑर्डर के लिए पूरा स्टोर चेकआउट हटा सकते हैं।',
      trimHeavyCms: 'यदि बदलाव कम हैं तो CMS हटाकर $240 बचाएँ।',
    },
  },
};

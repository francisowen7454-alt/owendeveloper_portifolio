import { FULL_TRANSLATIONS } from './translations';
import {
  type ExpertiseMetric,
  type FullPortfolioCopy,
  type HeroStat,
  type LanguageCode,
  type ProjectCaseStudy,
  type ProjectCategory,
  type ProjectWorkType,
  type ServiceItem,
  type TechItem,
  type TestimonialItem,
} from './translationTypes';
import {
  buildWebsiteGenProjects,
  buildWebsiteGenTestimonials,
  WEB_GEN_COPY,
  WORK_TYPE_LABELS,
  type WorkTypeLabels,
} from './websiteGenerationData';

export type {
  ExpertiseMetric,
  FullPortfolioCopy,
  HeroStat,
  LanguageCode,
  ProjectCaseStudy,
  ProjectCategory,
  ProjectWorkType,
  ServiceItem,
  TechItem,
  TestimonialItem,
  WorkTypeLabels,
};

export const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English (EN)' },
  { code: 'sw', label: 'Kiswahili (SW)' },
  { code: 'fr', label: 'Français (FR)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'ar', label: 'العربية (AR)' },
  { code: 'zh', label: '中文 (ZH)' },
  { code: 'pt', label: 'Português (PT)' },
  { code: 'de', label: 'Deutsch (DE)' },
  { code: 'ja', label: '日本語 (JA)' },
  { code: 'hi', label: 'हिन्दी (HI)' },
];

const BASE_HERO_STATS = [
  { icon: 'auto_fix_high', value: '38+' },
  { icon: 'web', value: '15k+' },
  { icon: 'speed', value: '99/100' },
  { icon: 'bolt', value: '< 15s' },
];

const BASE_TECH_STACK = [
  { id: 'nextjs' as const, name: 'Next.js Engine', icon: 'bolt' },
  { id: 'ast' as const, name: 'Visual AST', icon: 'account_tree' },
  { id: 'ai_prompt' as const, name: 'Prompt-to-Site', icon: 'auto_awesome' },
  { id: 'tokens' as const, name: 'Theme Compiler', icon: 'palette' },
  { id: 'domains' as const, name: 'Edge Domains', icon: 'language' },
  { id: 'cms' as const, name: 'Code & CMS', icon: 'code' },
];

const BASE_EXPERTISE_PERCENTS = [98, 96, 94, 97];

const BASE_SERVICES = [
  { id: 'ai-builder' as const, icon: 'auto_awesome' },
  { id: 'template-engine' as const, icon: 'dashboard_customize' },
  { id: 'store-gen' as const, icon: 'storefront' },
  { id: 'multi-tenant' as const, icon: 'language' },
];

export interface ExtraUiCopy {
  backToTop: string;
  skipIntro: string;
  introKicker: string;
  introHeadline: string;
  introSubline: string;
  chooseDestination: string;
  enterFullPlatform: string;
  backToWelcome: string;
  platformPagesLabel: string;
  platformServicesLabel: string;
  heroTypedRoles: [string, string, string, string];
}

const NAV_CHROME_LABELS: Record<
  LanguageCode,
  {
    backToTop: string;
    skipIntro: string;
    backToWelcome: string;
    platformPagesLabel: string;
    platformServicesLabel: string;
  }
> = {
  en: {
    backToTop: 'Back to top',
    skipIntro: 'Skip Intro',
    backToWelcome: 'Welcome Screen',
    platformPagesLabel: 'Portfolio Sections',
    platformServicesLabel: 'Website Generation Services',
  },
  sw: {
    backToTop: 'Rudi juu',
    skipIntro: 'Ruka Utangulizi',
    backToWelcome: 'Skrini ya Mwanzo',
    platformPagesLabel: 'Sehemu za Portfolio',
    platformServicesLabel: 'Huduma za Website Generation',
  },
  fr: {
    backToTop: 'Haut de page',
    skipIntro: 'Passer l’intro',
    backToWelcome: 'Écran d’Accueil',
    platformPagesLabel: 'Sections du Portfolio',
    platformServicesLabel: 'Services de Génération Web',
  },
  es: {
    backToTop: 'Volver arriba',
    skipIntro: 'Saltar intro',
    backToWelcome: 'Pantalla Inicial',
    platformPagesLabel: 'Secciones del Portafolio',
    platformServicesLabel: 'Servicios de Generación Web',
  },
  ar: {
    backToTop: 'العودة للأعلى',
    skipIntro: 'تخطي المقدمة',
    backToWelcome: 'شاشة الترحيب',
    platformPagesLabel: 'أقسام المعرض',
    platformServicesLabel: 'خدمات توليد المواقع',
  },
  zh: {
    backToTop: '返回顶部',
    skipIntro: '跳过开场',
    backToWelcome: '返回欢迎页',
    platformPagesLabel: '作品集板块',
    platformServicesLabel: '网站生成服务',
  },
  pt: {
    backToTop: 'Voltar ao topo',
    skipIntro: 'Pular intro',
    backToWelcome: 'Tela Inicial',
    platformPagesLabel: 'Seções do Portfólio',
    platformServicesLabel: 'Serviços de Geração Web',
  },
  de: {
    backToTop: 'Nach oben',
    skipIntro: 'Intro überspringen',
    backToWelcome: 'Startbildschirm',
    platformPagesLabel: 'Portfolio-Bereiche',
    platformServicesLabel: 'Website-Generierungs-Services',
  },
  ja: {
    backToTop: 'トップへ戻る',
    skipIntro: 'スキップ',
    backToWelcome: 'ウェルカム画面',
    platformPagesLabel: 'ポートフォリオ構成',
    platformServicesLabel: 'Webサイト生成サービス',
  },
  hi: {
    backToTop: 'ऊपर जाएं',
    skipIntro: 'इंट्रो छोड़ें',
    backToWelcome: 'स्वागत स्क्रीन',
    platformPagesLabel: 'पोर्टफोलियो सेक्शन',
    platformServicesLabel: 'वेबसाइट जनरेशन सेवाएं',
  },
};

export interface LocalizedPortfolioBundle {
  copy: FullPortfolioCopy;
  extra: ExtraUiCopy;
  workTypeLabels: WorkTypeLabels;
  heroStats: HeroStat[];
  techStack: TechItem[];
  expertiseRadar: ExpertiseMetric[];
  projects: ProjectCaseStudy[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
}

export function getLocalizedPortfolio(lang: LanguageCode): LocalizedPortfolioBundle {
  const baseCopy = FULL_TRANSLATIONS[lang] ?? FULL_TRANSLATIONS.en;
  const webGen = WEB_GEN_COPY[lang] ?? WEB_GEN_COPY.en;
  const navChrome = NAV_CHROME_LABELS[lang] ?? NAV_CHROME_LABELS.en;
  const workTypeLabels = WORK_TYPE_LABELS[lang] ?? WORK_TYPE_LABELS.en;

  const copy: FullPortfolioCopy = {
    ...baseCopy,
    brandSubtitle: webGen.brandSubtitle,
    announcementText: webGen.announcementText,
    announcementLink: webGen.announcementLink,
    heroBadge: webGen.heroBadge,
    heroHeadlinePrefix: webGen.heroHeadlinePrefix,
    heroHeadlineHighlight: webGen.heroHeadlineHighlight,
    heroSubtitle: webGen.heroSubtitle,
    heroStatsLabels: webGen.heroStatsLabels,
    techEcosystemTitle: webGen.techEcosystemTitle,
    interactiveStackLabel: webGen.interactiveStackLabel,
    expertiseRadarTitle: webGen.expertiseRadarTitle,
    expertiseLabels: webGen.expertiseLabels,
    projectsKicker: webGen.projectsKicker,
    projectsTitle: webGen.projectsTitle,
    projectsSubtitle: webGen.projectsSubtitle,
    filterAll: webGen.filterAll,
    servicesKicker: webGen.servicesKicker,
    servicesTitle: webGen.servicesTitle,
    servicesSubtitle: webGen.servicesSubtitle,
    testimonialsKicker: webGen.testimonialsKicker,
    testimonialsTitle: webGen.testimonialsTitle,
    subjectPlaceholder: webGen.subjectPlaceholder,
    messagePlaceholder: webGen.messagePlaceholder,
    ctaBannerTitle: webGen.ctaBannerTitle,
    ctaBannerSubtitle: webGen.ctaBannerSubtitle,
    footerTagline: webGen.footerTagline,
    exp1Role: webGen.exp1Role,
    exp1Org: webGen.exp1Org,
    exp2Role: webGen.exp2Role,
    exp2Org: webGen.exp2Org,
  };

  const extra: ExtraUiCopy = {
    ...navChrome,
    introKicker: webGen.introKicker,
    introHeadline: webGen.introHeadline,
    introSubline: webGen.introSubline,
    chooseDestination: webGen.chooseDestination,
    enterFullPlatform: webGen.enterFullPlatform,
    heroTypedRoles: webGen.heroTypedRoles,
  };

  const heroStats: HeroStat[] = BASE_HERO_STATS.map((stat, idx) => ({
    ...stat,
    label: webGen.heroStatsLabels[idx],
  }));

  const techStack: TechItem[] = BASE_TECH_STACK.map((tech) => {
    const localized = webGen.techItems[tech.id];
    return {
      ...tech,
      badge: localized.badge,
      description: localized.description,
    };
  });

  const expertiseRadar: ExpertiseMetric[] = BASE_EXPERTISE_PERCENTS.map((percent, idx) => ({
    label: webGen.expertiseLabels[idx],
    percent,
  }));

  const projects = buildWebsiteGenProjects(lang);

  const services: ServiceItem[] = BASE_SERVICES.map((srv) => {
    const localized = webGen.servicesContent[srv.id];
    return {
      id: srv.id,
      icon: srv.icon,
      title: localized.title,
      description: localized.description,
      bullets: localized.bullets,
    };
  });

  const testimonials = buildWebsiteGenTestimonials(lang);

  return {
    copy,
    extra,
    workTypeLabels,
    heroStats,
    techStack,
    expertiseRadar,
    projects,
    services,
    testimonials,
  };
}

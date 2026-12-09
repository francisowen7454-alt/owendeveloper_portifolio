export type LanguageCode = 'en' | 'sw' | 'fr' | 'es' | 'ar' | 'zh' | 'pt' | 'de' | 'ja' | 'hi';

export type ProjectCategory = 'ai' | 'fullstack' | 'security';

export type ProjectWorkType = 'ai-builder' | 'web-gen' | 'mobile-gen' | 'multi-tenant';

export interface TechItem {
  id: string;
  name: string;
  icon: string;
  badge: string;
  description: string;
}

export interface ExpertiseMetric {
  label: string;
  percent: number;
}

export interface HeroStat {
  icon: string;
  value: string;
  label: string;
}

export interface ProjectCaseStudy {
  id: string;
  shortName: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  workType: ProjectWorkType;
  workTypeLabel: string;
  summary: string;
  caseSummary: string;
  stars: number;
  views: string;
  tags: string[];
  statusText: string;
  liveUrl?: string;
  badge: string;
  role: string;
  timeline: string;
  metrics: Array<{ value: string; label: string }>;
  challenge: string;
  architecture: string[];
  outcomes: string;
  caseStack: string[];
}

export interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  bullets: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  initials: string;
  name: string;
  role: string;
  avatarTone: 'primary' | 'secondary' | 'tertiary';
}

export interface FullPortfolioCopy {
  code: LanguageCode;
  dir: 'ltr' | 'rtl';
  announcementText: string;
  announcementLink: string;
  brandSubtitle: string;
  navHome: string;
  navProjects: string;
  navServices: string;
  navTestimonials: string;
  navContact: string;
  resumeBtn: string;
  bookCall: string;
  heroBadge: string;
  heroHeadlinePrefix: string;
  heroHeadlineHighlight: string;
  heroSubtitle: string;
  exploreProjects: string;
  scheduleConsultation: string;
  heroStatsLabels: [string, string, string, string];
  techEcosystemTitle: string;
  interactiveStackLabel: string;
  expertiseRadarTitle: string;
  verifiedLabel: string;
  expertiseLabels: [string, string, string, string];
  techItems: Record<string, { badge: string; description: string }>;
  projectsKicker: string;
  projectsTitle: string;
  projectsSubtitle: string;
  filterAll: string;
  filterAi: string;
  filterFullstack: string;
  filterSecurity: string;
  viewCaseStudy: string;
  categoryLabels: Record<ProjectCategory, string>;
  projectsContent: Record<
    string,
    {
      shortName: string;
      title: string;
      summary: string;
      caseSummary: string;
      badge: string;
      statusText?: string;
      role: string;
      timeline: string;
      metrics: [string, string, string];
      challenge: string;
      architecture: [string, string, string];
      outcomes: string;
    }
  >;
  servicesKicker: string;
  servicesTitle: string;
  servicesSubtitle: string;
  discussScope: string;
  servicesContent: Record<string, { title: string; description: string; bullets: [string, string] }>;
  testimonialsKicker: string;
  testimonialsTitle: string;
  testimonialsContent: Record<string, { quote: string; role: string }>;
  contactKicker: string;
  contactTitle: string;
  contactSubtitle: string;
  whatsappLabel: string;
  emailLabel: string;
  fullNameLabel: string;
  emailAddressLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  sendMessageBtn: string;
  messageDispatchedTitle: string;
  messageDispatchedBody: string;
  sendAnotherBtn: string;
  ctaBannerTitle: string;
  ctaBannerSubtitle: string;
  viewResumeBtn: string;
  footerTagline: string;
  footerCopyright: string;
  backToPortfolio: string;
  caseStudyPrefix: string;
  discussSimilarProject: string;
  livePrefix: string;
  tabChallenge: string;
  tabArchitecture: string;
  tabOutcomes: string;
  challengeTitle: string;
  architectureTitle: string;
  outcomesTitle: string;
  projectDetailsTitle: string;
  roleLabel: string;
  timelineLabel: string;
  directContactLabel: string;
  techStackLabel: string;
  consultModalTitle: string;
  topicPrefix: string;
  yourNameLabel: string;
  workEmailLabel: string;
  preferredSlotLabel: string;
  slots: [string, string, string];
  confirmCallBtn: string;
  consultConfirmedPrefix: string;
  consultConfirmedSuffix: string;
  doneBtn: string;
  resumeModalTitle: string;
  experienceHeading: string;
  exp1Role: string;
  exp1Org: string;
  exp2Role: string;
  exp2Org: string;
  coreStackHeading: string;
  directContactHeading: string;
  doneReadingBtn: string;
}

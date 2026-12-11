import { type User } from 'firebase/auth';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatedIntroScreen, type FocusedDestination } from './components/AnimatedIntroScreen';
import { BottomCtaBanner } from './components/BottomCtaBanner';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingBackToTop } from './components/FloatingBackToTop';
import { FocusedPageLayout } from './components/FocusedPageLayout';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { getLocalizedPortfolio, type LanguageCode } from './data/portfolioData';
import { type ClientRequestRecord } from './lib/firebase';

const CaseStudyView = lazy(() =>
  import('./components/CaseStudyView').then((m) => ({ default: m.CaseStudyView })),
);
const ClientPortalView = lazy(() =>
  import('./components/ClientPortalView').then((m) => ({ default: m.ClientPortalView })),
);
const ConsultationModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ConsultationModal })),
);
const ResumeModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ResumeModal })),
);

type AppView =
  | 'welcome'
  | 'full'
  | 'projects'
  | 'services'
  | 'testimonials'
  | 'contact'
  | 'clients'
  | 'case-study';

function ViewLoaderFallback() {
  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex items-center justify-center p-gutter-lg">
      <div className="flex items-center gap-3 font-mono text-[13px] text-on-surface-variant">
        <span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span>Loading view...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('welcome');
  const [returnView, setReturnView] = useState<'full' | 'projects'>('full');
  const [highlightedServiceId, setHighlightedServiceId] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = window.localStorage.getItem('owen-language');
    return saved && ['en', 'sw', 'fr', 'es', 'ar', 'zh', 'pt', 'de', 'ja', 'hi'].includes(saved)
      ? (saved as LanguageCode)
      : 'en';
  });
  const [isDark, setIsDark] = useState(() =>
    window.localStorage.getItem('owen-theme') === 'dark',
  );
  const [activeCaseStudyId, setActiveCaseStudyId] = useState<string>('promptsite');
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultTopic, setConsultTopic] = useState('');
  const [resumeOpen, setResumeOpen] = useState(false);

  // Firebase Auth & Live Owner Notifications (lazy-initialized without blocking transitions)
  const [ownerUser, setOwnerUser] = useState<User | null>(null);
  const [clientRequests, setClientRequests] = useState<ClientRequestRecord[]>([]);
  const [portalError, setPortalError] = useState<Error | null>(null);
  const [subscriptionNonce, setSubscriptionNonce] = useState(0);
  const [ownerVerified, setOwnerVerified] = useState(false);

  const {
    copy: t,
    extra,
    workTypeLabels,
    heroStats,
    techStack,
    expertiseRadar,
    projects,
    services,
    testimonials,
  } = getLocalizedPortfolio(lang);

  useEffect(() => {
    if (activeView === 'welcome') {
      return;
    }

    let active = true;
    let unsubscribeAuth: (() => void) | undefined;

    const timer = window.setTimeout(() => {
      void import('./lib/firebase').then(({ subscribeOwnerAuth, isVerifiedOwner }) => {
        if (!active) return;
        unsubscribeAuth = subscribeOwnerAuth((user) => {
          setOwnerUser(user);
          const verified = isVerifiedOwner(user);
          setOwnerVerified(verified);
          setPortalError(null);
          if (!verified) {
            setClientRequests([]);
          }
        });
      });
    }, activeView === 'clients' ? 0 : 1800);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, [activeView]);

  useEffect(() => {
    if (!ownerVerified || !ownerUser) {
      return;
    }
    let active = true;
    let unsubscribeRequests: (() => void) | undefined;

    void import('./lib/firebase').then(({ subscribeClientRequests }) => {
      if (!active) return;
      unsubscribeRequests = subscribeClientRequests(
        (records) => {
          setClientRequests(records);
          setPortalError(null);
        },
        (err) => {
          setPortalError(err);
        },
      );
    });

    return () => {
      active = false;
      if (unsubscribeRequests) unsubscribeRequests();
    };
  }, [ownerVerified, ownerUser, subscriptionNonce]);

  const unreadCount = ownerVerified
    ? clientRequests.filter((req) => !req.isRead).length
    : 0;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem('owen-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
    window.localStorage.setItem('owen-language', lang);
  }, [lang, t.dir]);

  useEffect(() => {
    const updateScrollState = () => {
      if (activeView === 'welcome') {
        setShowBackToTop(false);
        return;
      }
      if (activeView === 'full') {
        const heroEl = document.getElementById('home');
        if (heroEl) {
          const rect = heroEl.getBoundingClientRect();
          setShowBackToTop(rect.bottom <= 64);
        } else {
          setShowBackToTop(window.scrollY > 400);
        }
        return;
      }
      setShowBackToTop(window.scrollY > 360);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activeView]);

  const handleSelectDestination = (dest: FocusedDestination, serviceId?: string) => {
    setHighlightedServiceId(serviceId ?? null);
    setActiveView(dest);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenClients = () => {
    setHighlightedServiceId(null);
    setActiveView('clients');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenConsult = (topic?: string) => {
    setConsultTopic(topic ?? t.scheduleConsultation);
    setConsultOpen(true);
  };

  const handleSelectCaseStudy = (projectId: string) => {
    setReturnView(activeView === 'projects' ? 'projects' : 'full');
    setActiveCaseStudyId(projectId);
    setActiveView('case-study');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackFromCaseStudy = () => {
    setActiveView(returnView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleDiscussFromCaseStudy = () => {
    setActiveView('contact');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderPageContent = () => {
    if (activeView === 'welcome') {
      return (
        <AnimatedIntroScreen
          t={t}
          copy={extra}
          services={services}
          lang={lang}
          onLangChange={setLang}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onSelectDestination={handleSelectDestination}
          onOpenConsult={handleOpenConsult}
          onOpenResume={() => setResumeOpen(true)}
          unreadCount={unreadCount}
        />
      );
    }

    if (activeView === 'case-study') {
      return (
        <Suspense fallback={<ViewLoaderFallback />}>
          <CaseStudyView
            t={t}
            projects={projects}
            lang={lang}
            onLangChange={setLang}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            activeProjectId={activeCaseStudyId}
            onSelectProject={(id) => setActiveCaseStudyId(id)}
            onBack={handleBackFromCaseStudy}
            onDiscussProject={handleDiscussFromCaseStudy}
          />
        </Suspense>
      );
    }

    if (
      activeView === 'projects' ||
      activeView === 'services' ||
      activeView === 'testimonials' ||
      activeView === 'contact' ||
      activeView === 'clients'
    ) {
      const pageTitles: Record<
        'projects' | 'services' | 'testimonials' | 'contact' | 'clients',
        string
      > = {
        projects: t.projectsTitle,
        services: t.servicesTitle,
        testimonials: t.testimonialsTitle,
        contact: t.contactTitle,
        clients: lang === 'sw' ? 'Wateja & Notifications' : 'Clients & Notifications',
      };

      return (
        <FocusedPageLayout
          pageTitle={pageTitles[activeView]}
          extra={extra}
          lang={lang}
          onLangChange={setLang}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onBackToWelcome={() => {
            setHighlightedServiceId(null);
            setActiveView('welcome');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onEnterFullPlatform={() => {
            setHighlightedServiceId(null);
            setActiveView('full');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onOpenClients={handleOpenClients}
          unreadCount={unreadCount}
        >
          {activeView === 'projects' && (
            <ProjectsSection
              t={t}
              lang={lang}
              workTypeLabels={workTypeLabels}
              projects={projects}
              onSelectCaseStudy={handleSelectCaseStudy}
              onOpenConsult={handleOpenConsult}
            />
          )}
          {activeView === 'services' && (
            <ServicesSection
              t={t}
              services={services}
              highlightedServiceId={highlightedServiceId}
              onOpenConsult={handleOpenConsult}
            />
          )}
          {activeView === 'testimonials' && (
            <TestimonialsSection t={t} testimonials={testimonials} />
          )}
          {activeView === 'contact' && <ContactSection t={t} />}
          {activeView === 'clients' && (
            <ErrorBoundary>
              <Suspense fallback={<ViewLoaderFallback />}>
                <ClientPortalView
                  lang={lang}
                  user={ownerUser}
                  requests={clientRequests}
                  portalError={portalError}
                  onRetrySubscription={() => {
                    setPortalError(null);
                    setSubscriptionNonce((n) => n + 1);
                  }}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </FocusedPageLayout>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-surface text-on-surface transition-colors duration-150">
        <Header
          t={t}
          lang={lang}
          onLangChange={setLang}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onOpenResume={() => setResumeOpen(true)}
          onOpenConsult={handleOpenConsult}
          onOpenClients={handleOpenClients}
          unreadCount={unreadCount}
        />

        <main className="flex-1">
          <HeroSection
            t={t}
            extra={extra}
            heroStats={heroStats}
            techStack={techStack}
            expertiseRadar={expertiseRadar}
            onOpenConsult={handleOpenConsult}
          />
          <ProjectsSection
            t={t}
            lang={lang}
            workTypeLabels={workTypeLabels}
            projects={projects}
            onSelectCaseStudy={handleSelectCaseStudy}
            onOpenConsult={handleOpenConsult}
          />
          <ServicesSection
            t={t}
            services={services}
            onOpenConsult={handleOpenConsult}
          />
          <TestimonialsSection t={t} testimonials={testimonials} />
          <ContactSection t={t} />
          <BottomCtaBanner
            t={t}
            onOpenConsult={handleOpenConsult}
            onOpenResume={() => setResumeOpen(true)}
          />
        </main>

        <Footer t={t} />
      </div>
    );
  };

  return (
    <ErrorBoundary>
      {renderPageContent()}
      <OfflineIndicator />
      <FloatingBackToTop visible={showBackToTop} label={extra.backToTop} />
      {consultOpen && (
        <Suspense fallback={null}>
          <ConsultationModal
            t={t}
            open={consultOpen}
            topic={consultTopic}
            onClose={() => setConsultOpen(false)}
          />
        </Suspense>
      )}
      {resumeOpen && (
        <Suspense fallback={null}>
          <ResumeModal t={t} open={resumeOpen} onClose={() => setResumeOpen(false)} />
        </Suspense>
      )}
    </ErrorBoundary>
  );
}

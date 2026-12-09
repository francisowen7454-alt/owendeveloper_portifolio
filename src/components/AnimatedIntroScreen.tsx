import { useEffect, useState } from 'react';
import {
  type ExtraUiCopy,
  type FullPortfolioCopy,
  type LanguageCode,
  type ServiceItem,
} from '../data/portfolioData';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

export type FocusedDestination = 'full' | 'projects' | 'services' | 'testimonials' | 'contact' | 'clients';

interface AnimatedIntroScreenProps {
  t: FullPortfolioCopy;
  copy: ExtraUiCopy;
  services: ServiceItem[];
  lang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectDestination: (dest: FocusedDestination, serviceId?: string) => void;
  onOpenConsult: (topic?: string) => void;
  onOpenResume: () => void;
  unreadCount: number;
}

const CODING_BG_PATH = '/src/assets/images/developer_coding_backdrop_1796365083630.jpg';

export function AnimatedIntroScreen({
  t,
  copy,
  services,
  lang,
  onLangChange,
  isDark,
  onToggleTheme,
  onSelectDestination,
  onOpenConsult,
  onOpenResume,
  unreadCount,
}: AnimatedIntroScreenProps) {
  const [typedSubline, setTypedSubline] = useState(copy.introSubline);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setTypedSubline(copy.introSubline);
      return;
    }

    let cancelled = false;
    const sublineChars = Array.from(copy.introSubline);
    setTypedSubline('');
    let sIndex = 0;

    const subTimer = window.setInterval(() => {
      if (cancelled) return;
      sIndex += 2;
      setTypedSubline(sublineChars.slice(0, sIndex).join(''));
      if (sIndex >= sublineChars.length) {
        window.clearInterval(subTimer);
      }
    }, 18);

    return () => {
      cancelled = true;
      window.clearInterval(subTimer);
    };
  }, [copy.introSubline]);

  const clientsButtonLabel =
    lang === 'sw' ? 'Wateja & Notifications' : 'Clients & Notifications';

  const pageButtons: Array<{ id: FocusedDestination; label: string; icon: string; badge?: number }> = [
    { id: 'projects', label: t.navProjects, icon: 'folder_code' },
    { id: 'services', label: t.navServices, icon: 'deployed_code' },
    { id: 'testimonials', label: t.navTestimonials, icon: 'format_quote' },
    { id: 'contact', label: t.navContact, icon: 'mail' },
    {
      id: 'clients',
      label: clientsButtonLabel,
      icon: unreadCount > 0 ? 'notifications_active' : 'notifications',
      badge: unreadCount,
    },
  ];

  return (
    <div
      className="relative min-h-screen w-full overflow-y-auto overflow-x-hidden bg-[#0E0D16] text-[#F3EFFC] flex flex-col justify-between"
      role="region"
      aria-label="Owen Developer Welcome Screen"
    >
      {/* Optimized Developer Backdrop (Zero costly blur-3xl repaints) */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#0E0D16] via-[#1B1B24] to-[#1D00A5]/35 pointer-events-none">
        {!imgError && (
          <img
            src={CODING_BG_PATH}
            alt="Software engineer typing code on computer monitors"
            referrerPolicy="no-referrer"
            decoding="async"
            fetchPriority="high"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center opacity-45"
          />
        )}
        {/* Architectural Dot Grid + Lightweight Pure CSS Radial Depth */}
        <div
          className="absolute inset-0 bg-architectural-grid opacity-25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 85% 15%, rgba(79,70,229,0.22) 0%, transparent 45%), radial-gradient(circle at 12% 85%, rgba(53,37,205,0.18) 0%, transparent 45%)',
          }}
          aria-hidden="true"
        />
        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0E0D16]/80 via-[#13121B]/72 to-[#0E0D16]/94"
          aria-hidden="true"
        />
      </div>

      {/* Top Bar */}
      <header className="relative z-30 w-full max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md animate-fade-up">
        <div className="flex items-center gap-gutter-sm">
          <img
            src="/pwa-192x192.png"
            alt="Owen Developer iconic logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-lg object-cover border border-white/20 shadow-xs shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-headline text-[16px] leading-[20px] font-semibold text-white whitespace-nowrap">
              Owen Developer
            </span>
            <span className="font-mono text-[12px] leading-[16px] text-[#C3C0FF] whitespace-nowrap">
              {copy.introKicker}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
          <LanguageSwitcher lang={lang} onChange={onLangChange} />
          <PWAInstallButton lang={lang} variant="intro" />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-white/15 text-white border border-white/20 hover:border-[#C3C0FF] transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content: Instant Headline + Interactive Destination & Service Buttons */}
      <main className="relative z-10 w-full max-w-[1100px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex-1 flex flex-col justify-center gap-gutter-xl">
        {/* Headline Appears Immediately + Fast Subline Typewriter */}
        <div className="flex flex-col gap-gutter-sm max-w-3xl animate-fade-up-1">
          <h1 className="font-display text-[32px] leading-[40px] sm:text-[48px] sm:leading-[56px] md:text-[56px] md:leading-[64px] tracking-[-1px] font-bold text-white text-balance">
            {copy.introHeadline}
          </h1>

          <p className="font-mono text-[14px] leading-[22px] sm:text-[16px] sm:leading-[24px] text-[#C3C0FF] min-h-[26px]">
            <span>{typedSubline}</span>
            <span
              className="inline-block w-[2px] h-[1em] bg-[#C3C0FF] ms-1 align-middle animate-pulse"
              aria-hidden="true"
            />
          </p>
        </div>

        {/* User Choice Area: Buttons Only */}
        <div className="p-gutter-lg rounded-2xl bg-[#13121B]/92 border border-white/15 shadow-xl flex flex-col gap-gutter-lg animate-fade-up-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <p className="font-body text-[15px] leading-[22px] text-[#E4E1EE]">
              {copy.chooseDestination}
            </p>

            {/* Primary Action: Enter Full Platform */}
            <button
              type="button"
              onClick={() => onSelectDestination('full')}
              className="group inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-[#4F46E5] text-white font-label text-[14px] leading-[20px] font-medium hover:bg-[#3525CD] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C3C0FF] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{copy.enterFullPlatform}</span>
              <span className="material-symbols-outlined text-[18px] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          {/* Platform Section Buttons (Open Only That Page) */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-[12px] leading-[16px] text-[#C3C0FF]">
              {copy.platformPagesLabel}
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {pageButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onSelectDestination(btn.id)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:border-[#C3C0FF] hover:-translate-y-0.5 font-label text-[14px] leading-[20px] font-medium transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#C3C0FF]" aria-hidden="true">
                    {btn.icon}
                  </span>
                  <span>{btn.label}</span>
                  {btn.badge !== undefined && btn.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#4F46E5] text-white font-mono text-[11px] leading-none font-bold tabular-nums">
                      {btn.badge}
                    </span>
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:border-[#C3C0FF] hover:-translate-y-0.5 font-label text-[14px] leading-[20px] font-medium transition-all duration-150 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-[#C3C0FF]" aria-hidden="true">
                  description
                </span>
                <span>{t.resumeBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenConsult(t.scheduleConsultation)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:border-[#C3C0FF] hover:-translate-y-0.5 font-label text-[14px] leading-[20px] font-medium transition-all duration-150 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-[#C3C0FF]" aria-hidden="true">
                  calendar_month
                </span>
                <span>{t.bookCall}</span>
              </button>
            </div>
          </div>

          {/* All Platform Services Buttons */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-white/10">
            <span className="font-mono text-[12px] leading-[16px] text-[#C3C0FF]">
              {copy.platformServicesLabel}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
              {services.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => onSelectDestination('services', srv.id)}
                  className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg bg-[#1F1F28]/90 text-white border border-white/15 hover:border-[#C3C0FF] hover:bg-[#2A2933] hover:-translate-y-0.5 font-label text-[13px] leading-[18px] font-medium text-start transition-all duration-150 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#C3C0FF] shrink-0" aria-hidden="true">
                    {srv.icon}
                  </span>
                  <span className="truncate">{srv.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Architectural Discipline Marquee + Bottom Footer Note */}
      <div className="relative z-10 w-full border-t border-white/10 bg-[#0E0D16]/60 backdrop-blur-sm overflow-hidden py-2.5 animate-fade-up-3" aria-hidden="true">
        <div className="animate-marquee font-mono text-[11px] leading-[16px] tracking-wider text-[#C3C0FF]/80 whitespace-nowrap">
          <span className="px-6">Custom Website Generators · AI Site Builders · Multi-Tenant Storefronts · Real-Time Cloud Sync · Live GitHub Engineering · Responsive PWA Systems ·</span>
          <span className="px-6">Custom Website Generators · AI Site Builders · Multi-Tenant Storefronts · Real-Time Cloud Sync · Live GitHub Engineering · Responsive PWA Systems ·</span>
        </div>
      </div>

      <footer className="relative z-10 w-full max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] font-mono text-white/70">
        <span>{t.footerTagline}</span>
        <span>{t.footerCopyright}</span>
      </footer>
    </div>
  );
}

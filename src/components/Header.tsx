import { useState } from 'react';
import { type FullPortfolioCopy, type LanguageCode } from '../data/portfolioData';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  t: FullPortfolioCopy;
  lang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onOpenConsult: (topic?: string) => void;
  onOpenClients: () => void;
  unreadCount: number;
}

const CLIENTS_BTN_LABEL: Record<LanguageCode, string> = {
  en: 'Clients',
  sw: 'Wateja',
  fr: 'Clients',
  es: 'Clientes',
  ar: 'العملاء',
  zh: '客户',
  pt: 'Clientes',
  de: 'Kunden',
  ja: '顧客',
  hi: 'क्लाइंट',
};

export function Header({
  t,
  lang,
  onLangChange,
  isDark,
  onToggleTheme,
  onOpenResume,
  onOpenConsult,
  onOpenClients,
  unreadCount,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#home', label: t.navHome, active: true },
    { href: '#projects', label: t.navProjects, active: false },
    { href: '#services', label: t.navServices, active: false },
    { href: '#testimonials', label: t.navTestimonials, active: false },
    { href: '#contact', label: t.navContact, active: false },
  ];

  const clientsLabel = CLIENTS_BTN_LABEL[lang] ?? CLIENTS_BTN_LABEL.en;

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-primary text-on-primary py-2 px-gutter-md md:px-gutter-lg">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center gap-gutter-sm text-center">
          <span className="material-symbols-outlined text-[14px] hidden sm:inline-block" aria-hidden="true">
            auto_awesome
          </span>
          <p className="font-label text-[12px] leading-[16px] font-medium">
            {t.announcementText}
          </p>
          <a
            href="#projects"
            className="hidden sm:inline font-label text-[12px] leading-[16px] font-medium underline underline-offset-4 hover:opacity-90 ml-gutter-xs whitespace-nowrap"
          >
            {t.announcementLink}
          </a>
        </div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-14 md:h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          {/* Brand */}
          <a href="#home" className="flex items-center gap-gutter-sm group shrink-0">
            <img
              src="/pwa-192x192.png"
              alt="Owen Developer iconic logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 md:w-9 md:h-9 rounded-lg object-cover border border-outline-variant/50 shadow-xs shrink-0 transition-transform duration-150 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-headline text-[16px] leading-[22px] font-medium text-on-surface whitespace-nowrap">
                Owen Developer
              </span>
              <span className="hidden lg:inline font-mono text-[12px] leading-[16px] text-on-surface-variant whitespace-nowrap">
                {t.brandSubtitle}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-gutter-md lg:gap-gutter-lg" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`font-label text-[14px] leading-[20px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  item.active
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Global Actions */}
          <div className="flex items-center gap-gutter-xs shrink-0">
            <LanguageSwitcher lang={lang} onChange={onLangChange} />

            <button
              type="button"
              onClick={onOpenClients}
              aria-label={`${clientsLabel} & Notifications`}
              className="relative inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary font-label text-[12px] leading-[16px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px] text-primary" aria-hidden="true">
                {unreadCount > 0 ? 'notifications_active' : 'notifications'}
              </span>
              <span className="hidden xl:inline">{clientsLabel}</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-primary text-on-primary font-mono text-[10px] leading-none font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <PWAInstallButton lang={lang} />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="hidden lg:inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-1.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[12px] leading-[20px] font-medium hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                description
              </span>
              <span>{t.resumeBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenConsult(t.scheduleConsultation)}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-[13px] leading-[18px] font-medium hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.bookCall}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 rounded bg-surface-container-low text-on-surface flex items-center justify-center border border-outline-variant cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden px-gutter-md py-gutter-md border-t border-outline-variant bg-surface-container-lowest flex flex-col gap-gutter-sm"
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`font-label text-[14px] leading-[20px] font-medium py-1 ${
                  item.active ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenClients();
              }}
              className="w-full inline-flex items-center justify-between px-gutter-md py-2 rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-[13px] font-medium cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                  notifications
                </span>
                <span>{clientsLabel}</span>
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenResume();
              }}
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[13px] font-medium cursor-pointer"
            >
              <span>{t.resumeBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConsult(t.scheduleConsultation);
              }}
              className="mt-1 w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium cursor-pointer"
            >
              <span>{t.bookCall}</span>
            </button>
          </nav>
        )}
      </header>
    </>
  );
}

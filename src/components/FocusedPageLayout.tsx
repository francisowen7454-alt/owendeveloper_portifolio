import { type ReactNode } from 'react';
import { type ExtraUiCopy, type LanguageCode } from '../data/portfolioData';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface FocusedPageLayoutProps {
  pageTitle: string;
  extra: ExtraUiCopy;
  lang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToWelcome: () => void;
  onEnterFullPlatform: () => void;
  onOpenClients: () => void;
  unreadCount: number;
  children: ReactNode;
}

export function FocusedPageLayout({
  pageTitle,
  extra,
  lang,
  onLangChange,
  isDark,
  onToggleTheme,
  onBackToWelcome,
  onEnterFullPlatform,
  onOpenClients,
  unreadCount,
  children,
}: FocusedPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface transition-colors duration-150">
      <header className="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={onBackToWelcome}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-[13px] sm:text-[14px] leading-[20px] font-medium hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>{extra.backToWelcome}</span>
            </button>
            <span className="hidden sm:inline font-mono text-[12px] leading-[16px] text-on-surface-variant truncate">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-gutter-xs shrink-0">
            <LanguageSwitcher lang={lang} onChange={onLangChange} />

            <button
              type="button"
              onClick={onOpenClients}
              aria-label="Clients and Notifications"
              className="relative inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[17px] text-primary" aria-hidden="true">
                {unreadCount > 0 ? 'notifications_active' : 'notifications'}
              </span>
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
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={onEnterFullPlatform}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm sm:px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-[12px] sm:text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{extra.enterFullPlatform}</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_full
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { LANGUAGES, type LanguageCode } from '../data/portfolioData';

interface LanguageSwitcherProps {
  lang: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

export function LanguageSwitcher({ lang, onChange }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const currentLang = LANGUAGES.find((item) => item.code === lang) ?? LANGUAGES[0];

  return (
    <div className="relative z-50" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Switch language (${currentLang.label})`}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[12px] leading-[16px] font-medium hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
          translate
        </span>
        <span className="font-mono text-[12px] leading-[16px]">{lang.toUpperCase()}</span>
        <span
          className={`material-symbols-outlined text-[14px] text-on-surface-variant transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute end-0 mt-2 w-52 max-h-72 overflow-y-auto rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl py-1 z-[60]"
        >
          {LANGUAGES.map((item) => {
            const isSelected = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(item.code);
                  setOpen(false);
                }}
                className={`w-full text-start px-gutter-md py-2 font-body text-[14px] leading-[20px] flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-surface-container-low text-primary font-medium'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span>{item.label}</span>
                {isSelected && (
                  <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { type FullPortfolioCopy } from '../data/portfolioData';

interface BottomCtaBannerProps {
  t: FullPortfolioCopy;
  onOpenConsult: (topic: string) => void;
  onOpenResume: () => void;
}

export function BottomCtaBanner({ t, onOpenConsult, onOpenResume }: BottomCtaBannerProps) {
  return (
    <section className="py-section-sm md:py-section-lg bg-surface border-t border-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg">
        <div className="p-gutter-lg md:p-gutter-xl rounded-2xl bg-primary text-on-primary flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <h2 className="font-headline text-[24px] leading-[30px] md:text-[32px] md:leading-[38px] font-bold text-on-primary">
              {t.ctaBannerTitle}
            </h2>
            <p className="font-body text-[15px] md:text-[16px] leading-[24px] text-on-primary-container">
              {t.ctaBannerSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => onOpenConsult(t.scheduleConsultation)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded bg-surface-container-lowest text-primary font-label text-[14px] leading-[20px] font-medium hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                calendar_month
              </span>
              <span>{t.scheduleConsultation}</span>
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded bg-primary-container text-on-primary border border-on-primary-container font-label text-[14px] leading-[20px] font-medium hover:opacity-90 transition-opacity duration-150 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                download
              </span>
              <span>{t.viewResumeBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

import { type FullPortfolioCopy, type ServiceItem } from '../data/portfolioData';

interface ServicesSectionProps {
  t: FullPortfolioCopy;
  services: ServiceItem[];
  highlightedServiceId?: string | null;
  onOpenConsult: (topic: string) => void;
}

export function ServicesSection({
  t,
  services,
  highlightedServiceId,
  onOpenConsult,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="py-section-sm md:py-section-lg bg-surface-container-low border-y border-outline-variant flex-1"
    >
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
            {t.servicesKicker}
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] md:tracking-[-0.8px] font-bold text-on-surface">
            {t.servicesTitle}
          </h2>
          <p className="font-body text-[15px] md:text-[16px] leading-[24px] text-on-surface-variant max-w-prose">
            {t.servicesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {services.map((service) => {
            const isHighlighted = highlightedServiceId === service.id;
            return (
              <article
                key={service.id}
                className={`h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl bg-surface-container-lowest border shadow-sm transition-colors ${
                  isHighlighted
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="w-11 h-11 rounded-xl bg-surface-container-low text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {service.icon}
                    </span>
                  </div>
                  <header>
                    <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                      {service.title}
                    </h3>
                  </header>
                  <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                    {service.description}
                  </p>
                  <ul className="flex flex-col gap-gutter-xs font-body text-[14px] leading-[20px] text-on-surface-variant">
                    {service.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-gutter-xs">
                        <span
                          className="material-symbols-outlined text-[16px] text-primary shrink-0"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenConsult(service.title)}
                  className="inline-flex items-center gap-1 font-label text-[14px] leading-[20px] font-medium text-primary hover:underline pt-gutter-sm self-start cursor-pointer"
                >
                  <span>{t.discussScope}</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

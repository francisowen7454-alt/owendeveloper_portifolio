import { type FullPortfolioCopy, type TestimonialItem } from '../data/portfolioData';

interface TestimonialsSectionProps {
  t: FullPortfolioCopy;
  testimonials: TestimonialItem[];
}

export function TestimonialsSection({ t, testimonials }: TestimonialsSectionProps) {
  const toneClasses = {
    primary: 'bg-primary text-on-primary',
    secondary: 'bg-secondary text-on-secondary',
    tertiary: 'bg-tertiary text-on-tertiary',
  };

  return (
    <section id="testimonials" className="py-section-sm md:py-section-lg bg-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
            {t.testimonialsKicker}
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] md:tracking-[-0.8px] font-bold text-on-surface">
            {t.testimonialsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm"
            >
              <p className="font-body text-[16px] leading-[24px] text-on-surface text-pretty">
                {item.quote}
              </p>
              <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-[14px] leading-[20px] font-bold shrink-0 ${toneClasses[item.avatarTone]}`}
                >
                  {item.initials}
                </div>
                <div>
                  <div className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface">
                    {item.name}
                  </div>
                  <div className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    {item.role}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

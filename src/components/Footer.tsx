import { type FullPortfolioCopy } from '../data/portfolioData';

interface FooterProps {
  t: FullPortfolioCopy;
}

export function Footer({ t }: FooterProps) {
  return (
    <footer className="bg-inverse-surface text-inverse-on-surface py-gutter-xl">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col sm:flex-row items-center sm:items-center justify-between gap-gutter-md text-center sm:text-left">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-[18px] leading-[24px] font-semibold">
            Owen Developer
          </span>
          <span className="font-body text-[14px] leading-[20px] opacity-80">
            {t.footerTagline}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-gutter-lg font-label text-[12px] leading-[16px] font-medium">
          <a href="#home" className="hover:underline">
            {t.navHome}
          </a>
          <a href="#projects" className="hover:underline">
            {t.navProjects}
          </a>
          <a href="#services" className="hover:underline">
            {t.navServices}
          </a>
          <a href="#testimonials" className="hover:underline">
            {t.navTestimonials}
          </a>
          <a href="#contact" className="hover:underline">
            {t.navContact}
          </a>
          <a
            href="https://github.com/francisowen7454-alt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
            </svg>
            <span>GitHub</span>
          </a>
        </div>

        <span className="font-mono text-[12px] leading-[16px] opacity-80">
          {t.footerCopyright}
        </span>
      </div>
    </footer>
  );
}

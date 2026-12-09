import { useEffect, useState } from 'react';
import {
  type ExpertiseMetric,
  type ExtraUiCopy,
  type FullPortfolioCopy,
  type HeroStat,
  type TechItem,
} from '../data/portfolioData';

interface HeroSectionProps {
  t: FullPortfolioCopy;
  extra: ExtraUiCopy;
  heroStats: HeroStat[];
  techStack: TechItem[];
  expertiseRadar: ExpertiseMetric[];
  onOpenConsult: (topic?: string) => void;
}

export function HeroSection({
  t,
  extra,
  heroStats,
  techStack,
  expertiseRadar,
  onOpenConsult,
}: HeroSectionProps) {
  const [selectedTechId, setSelectedTechId] = useState<string>(techStack[0].id);

  const fullHeadline = `${t.heroHeadlinePrefix} ${t.heroHeadlineHighlight}`;
  const [roleIndex, setRoleIndex] = useState<number>(0);
  const [roleText, setRoleText] = useState<string>(extra.heroTypedRoles[0]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const roles = extra.heroTypedRoles;
    if (prefersReducedMotion) {
      setRoleText(roles[0]);
      return;
    }

    let currentRoleIdx = 0;
    let currentChars = Array.from(roles[0]);
    let charPos = 0;
    let isDeleting = false;
    let timeoutId: number;

    setRoleIndex(0);
    setRoleText('');

    const tick = () => {
      currentChars = Array.from(roles[currentRoleIdx]);

      if (!isDeleting) {
        charPos += 1;
        setRoleText(currentChars.slice(0, charPos).join(''));
        if (charPos >= currentChars.length) {
          isDeleting = true;
          timeoutId = window.setTimeout(tick, 1400);
          return;
        }
        timeoutId = window.setTimeout(tick, 45);
      } else {
        charPos -= 1;
        setRoleText(currentChars.slice(0, Math.max(0, charPos)).join(''));
        if (charPos <= 0) {
          isDeleting = false;
          currentRoleIdx = (currentRoleIdx + 1) % roles.length;
          setRoleIndex(currentRoleIdx);
          timeoutId = window.setTimeout(tick, 240);
          return;
        }
        timeoutId = window.setTimeout(tick, 25);
      }
    };

    timeoutId = window.setTimeout(tick, 180);
    return () => window.clearTimeout(timeoutId);
  }, [extra.heroTypedRoles]);

  const selectedTech =
    techStack.find((item) => item.id === selectedTechId) ?? techStack[0];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-surface via-surface-container-low to-surface-variant border-b border-outline-variant"
    >
      {/* Lightweight Architectural Dot Grid & Radial Depth (Zero GPU blur filters) */}
      <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 88% 12%, color-mix(in srgb, var(--color-primary) 12%, transparent) 0%, transparent 42%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg pt-section-sm pb-gutter-xl md:pt-section-lg md:pb-section-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
        {/* Left Column: Copy, CTAs, Metrics */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="animate-fade-up inline-flex items-center gap-2 text-primary font-label text-[13px] leading-[18px] font-medium">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                verified
              </span>
              <span>{t.heroBadge}</span>
            </div>

            {/* Instant Hero Headline */}
            <h1
              className="animate-fade-up-1 font-display text-[32px] leading-[38px] tracking-[-0.6px] md:text-[56px] md:leading-[62px] md:tracking-[-1.2px] font-bold text-on-surface text-balance"
              aria-label={fullHeadline}
            >
              <span>{t.heroHeadlinePrefix} </span>
              <span className="text-primary">{t.heroHeadlineHighlight}</span>
            </h1>

            {/* Cycling Developer Sub-Headline Typing Effect */}
            <div
              className="animate-fade-up-1 flex items-center gap-2 font-mono text-[15px] leading-[22px] md:text-[18px] md:leading-[26px] text-primary min-h-[26px]"
              aria-label={extra.heroTypedRoles[roleIndex]}
            >
              <span className="text-on-surface-variant select-none" aria-hidden="true">
                &gt;
              </span>
              <span>{roleText}</span>
              <span
                className="inline-block w-[2px] h-[1.1em] bg-primary align-middle animate-pulse"
                aria-hidden="true"
              />
            </div>

            <p className="animate-fade-up-2 font-body text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-on-surface-variant max-w-prose text-pretty">
              {t.heroSubtitle}
            </p>
          </div>

          {/* CTA Row */}
          <div className="animate-fade-up-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md">
            <a
              href="#projects"
              className="group inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-150 whitespace-nowrap"
            >
              <span>{t.exploreProjects}</span>
              <span className="material-symbols-outlined text-[16px] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">
                arrow_forward
              </span>
            </a>

            <button
              type="button"
              onClick={() => onOpenConsult(t.scheduleConsultation)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[14px] leading-[20px] font-medium hover:border-primary hover:bg-surface-container-low hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-150 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                calendar_month
              </span>
              <span>{t.scheduleConsultation}</span>
            </button>

            <a
              href="https://github.com/francisowen7454-alt"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile francisowen7454-alt"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-3 rounded-lg bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[14px] leading-[20px] font-medium hover:border-primary hover:bg-surface-container-low hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-150 whitespace-nowrap"
            >
              <svg
                className="w-4 h-4 text-primary shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
              </svg>
              <span>GitHub</span>
            </a>
          </div>

          {/* 4 Key Stats Grid */}
          <div className="animate-fade-up-3 grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
            {heroStats.map((stat) => (
              <div
                key={stat.icon}
                className="p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary hover:-translate-y-0.5 transition-all duration-150 flex flex-col gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                  {stat.icon}
                </span>
                <span className="font-headline text-[20px] leading-[26px] md:text-[24px] md:leading-[30px] font-semibold text-on-surface tabular-nums">
                  {stat.value}
                </span>
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive Technology Ecosystem & Expertise Radar */}
        <div className="lg:col-span-5 animate-fade-up-2 flex flex-col">
          <div className="h-full p-gutter-md sm:p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                {t.techEcosystemTitle}
              </h2>
              <span className="font-mono text-[12px] leading-[16px] text-primary whitespace-nowrap">
                {t.interactiveStackLabel}
              </span>
            </div>

            {/* Tech Tiles Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-gutter-sm">
              {techStack.map((tech) => {
                const isActive = tech.id === selectedTech.id;
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => setSelectedTechId(tech.id)}
                    aria-pressed={isActive}
                    className={`flex items-center gap-gutter-sm p-gutter-sm rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-surface-container-low border-primary shadow-xs -translate-y-0.5'
                        : 'bg-surface-container-lowest border-outline-variant hover:border-primary hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="material-symbols-outlined text-primary shrink-0 text-[18px]" aria-hidden="true">
                      {tech.icon}
                    </span>
                    <span className="font-headline text-[14px] leading-[20px] font-medium text-on-surface whitespace-nowrap truncate">
                      {tech.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Tech Detail Box with Smooth Switch Animation */}
            <div
              key={selectedTech.id}
              className="animate-fade-up p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-headline text-[16px] leading-[22px] font-medium text-on-surface">
                  {selectedTech.name}
                </span>
                <span className="font-mono text-[12px] leading-[16px] text-primary whitespace-nowrap">
                  {selectedTech.badge}
                </span>
              </div>
              <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                {selectedTech.description}
              </p>
            </div>

            {/* Expertise Radar Bars */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-headline text-[14px] leading-[20px] font-medium text-on-surface">
                  {t.expertiseRadarTitle}
                </span>
                <span className="font-mono text-[12px] leading-[16px] text-on-surface-variant">
                  {t.verifiedLabel}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {expertiseRadar.map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-1">
                    <div className="flex justify-between font-label text-[12px] leading-[16px] font-medium text-on-surface">
                      <span>{metric.label}</span>
                      <span className="font-mono tabular-nums">{metric.percent}%</span>
                    </div>
                    <div
                      className="h-2 rounded-full bg-surface-container-high overflow-hidden"
                      role="progressbar"
                      aria-valuenow={metric.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={metric.label}
                    >
                      <div
                        className="h-full bg-primary rounded-full animate-bar-reveal"
                        style={{ width: `${metric.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Editorial Marquee Ribbon Divider */}
      <div
        className="relative z-10 w-full border-t border-outline-variant/60 bg-surface-container-lowest/70 py-2.5 overflow-hidden"
        aria-hidden="true"
      >
        <div className="animate-marquee font-mono text-[12px] leading-[16px] text-on-surface-variant whitespace-nowrap">
          <span className="px-6">
            Selected Works · Live GitHub Repositories · Website Cost Estimator · Prompt-to-Site Architecture · Edge Deployments ·
          </span>
          <span className="px-6">
            Selected Works · Live GitHub Repositories · Website Cost Estimator · Prompt-to-Site Architecture · Edge Deployments ·
          </span>
        </div>
      </div>
    </section>
  );
}

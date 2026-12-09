import { useState } from 'react';
import {
  type FullPortfolioCopy,
  type LanguageCode,
  type ProjectCaseStudy,
} from '../data/portfolioData';
import { LanguageSwitcher } from './LanguageSwitcher';

interface CaseStudyViewProps {
  t: FullPortfolioCopy;
  projects: ProjectCaseStudy[];
  lang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
  onBack: () => void;
  onDiscussProject: () => void;
}

type CaseStudyTab = 'challenge' | 'architecture' | 'outcomes';

export function CaseStudyView({
  t,
  projects,
  lang,
  onLangChange,
  isDark,
  onToggleTheme,
  activeProjectId,
  onSelectProject,
  onBack,
  onDiscussProject,
}: CaseStudyViewProps) {
  const [activeTab, setActiveTab] = useState<CaseStudyTab>('challenge');

  const activeIndex = projects.findIndex((p) => p.id === activeProjectId);
  const project = activeIndex >= 0 ? projects[activeIndex] : projects[0];
  const caseNumber = String(activeIndex >= 0 ? activeIndex + 1 : 1).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Contextual Header */}
      <header className="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-[13px] sm:text-[14px] leading-[20px] font-medium hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>{t.backToPortfolio}</span>
            </button>
            <span className="hidden sm:inline font-mono text-[12px] leading-[16px] text-on-surface-variant whitespace-nowrap">
              {t.caseStudyPrefix} / {caseNumber}
            </span>
          </div>

          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
            <LanguageSwitcher lang={lang} onChange={onLangChange} />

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
              onClick={onDiscussProject}
              className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.discussSimilarProject}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-section-sm">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
          {/* Project Selector Strip */}
          <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Select project case study">
            {projects.map((item) => {
              const isSelected = item.id === project.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectProject(item.id);
                    setActiveTab('challenge');
                  }}
                  className={`px-gutter-md py-1.5 rounded-full font-label text-[12px] leading-[16px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:border-primary'
                  }`}
                >
                  {item.shortName}
                </button>
              );
            })}
          </div>

          {/* Case Study Hero */}
          <section className="p-gutter-lg md:p-gutter-xl rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="px-gutter-md py-1 rounded-full bg-surface-container-low text-primary font-mono text-[12px] leading-[16px]">
                {project.badge}
              </span>
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[12px] leading-[16px] text-primary hover:underline"
                >
                  {t.livePrefix} · {project.statusText}
                </a>
              ) : (
                <span className="font-mono text-[12px] leading-[16px] text-primary">
                  {project.statusText}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h1 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] md:tracking-[-0.8px] font-bold text-on-surface text-balance">
                {project.title}
              </h1>
              <p className="font-body text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-on-surface-variant max-w-prose">
                {project.caseSummary}
              </p>
            </div>

            {/* 3 Impact Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-sm">
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant"
                >
                  <div className="font-headline text-[24px] leading-[30px] font-semibold text-primary tabular-nums">
                    {metric.value}
                  </div>
                  <div className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Main Case Study Grid: Details + Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 8 Cols: Tabbed Case Study Content */}
            <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
              <div
                className="flex flex-wrap gap-gutter-sm border-b border-outline-variant pb-gutter-sm"
                role="tablist"
                aria-label="Case study sections"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'challenge'}
                  onClick={() => setActiveTab('challenge')}
                  className={`px-gutter-md py-2 rounded font-label text-[14px] leading-[20px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'challenge'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.tabChallenge}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'architecture'}
                  onClick={() => setActiveTab('architecture')}
                  className={`px-gutter-md py-2 rounded font-label text-[14px] leading-[20px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'architecture'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.tabArchitecture}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'outcomes'}
                  onClick={() => setActiveTab('outcomes')}
                  className={`px-gutter-md py-2 rounded font-label text-[14px] leading-[20px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'outcomes'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.tabOutcomes}
                </button>
              </div>

              {activeTab === 'challenge' && (
                <div className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
                    {t.challengeTitle}
                  </h2>
                  <p className="font-body text-[16px] leading-[26px] text-on-surface-variant text-pretty">
                    {project.challenge}
                  </p>
                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
                    {t.architectureTitle}
                  </h2>
                  <ul className="flex flex-col gap-gutter-sm font-body text-[16px] leading-[24px] text-on-surface-variant">
                    {project.architecture.map((point) => (
                      <li key={point} className="flex items-start gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-primary text-[20px] mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'outcomes' && (
                <div className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
                    {t.outcomesTitle}
                  </h2>
                  <p className="font-body text-[16px] leading-[26px] text-on-surface-variant text-pretty">
                    {project.outcomes}
                  </p>
                </div>
              )}
            </div>

            {/* Right 4 Cols: Metadata Sidebar */}
            <aside className="lg:col-span-4 p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-md">
              <h3 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface">
                {t.projectDetailsTitle}
              </h3>

              <div className="flex flex-col gap-gutter-sm text-[14px] leading-[20px]">
                <div className="flex justify-between gap-2 py-2 border-b border-outline-variant">
                  <span className="text-on-surface-variant">{t.roleLabel}</span>
                  <span className="font-medium text-on-surface text-right">{project.role}</span>
                </div>
                <div className="flex justify-between gap-2 py-2 border-b border-outline-variant">
                  <span className="text-on-surface-variant">{t.timelineLabel}</span>
                  <span className="font-mono text-[12px] leading-[16px] text-on-surface">
                    {project.timeline}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-2 border-b border-outline-variant">
                  <span className="text-on-surface-variant">{t.directContactLabel}</span>
                  <a
                    href="https://wa.me/255759237454"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[12px] leading-[16px] text-primary hover:underline tabular-nums"
                  >
                    +255759237454
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  {t.techStackLabel}
                </span>
                <div className="flex flex-wrap gap-gutter-xs">
                  {project.caseStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-1 rounded bg-surface-container font-mono text-[12px] leading-[16px] text-on-surface"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onDiscussProject}
                className="sm:hidden w-full mt-2 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium cursor-pointer"
              >
                <span>{t.discussSimilarProject}</span>
              </button>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

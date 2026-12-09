import { lazy, Suspense, useState } from 'react';
import {
  type FullPortfolioCopy,
  type LanguageCode,
  type ProjectCaseStudy,
  type ProjectWorkType,
  type WorkTypeLabels,
} from '../data/portfolioData';

const GitHubActivitySection = lazy(() =>
  import('./GitHubActivitySection').then((m) => ({ default: m.GitHubActivitySection })),
);
const WebsiteEstimatorCard = lazy(() =>
  import('./WebsiteEstimatorCard').then((m) => ({ default: m.WebsiteEstimatorCard })),
);

interface ProjectsSectionProps {
  t: FullPortfolioCopy;
  lang: LanguageCode;
  workTypeLabels: WorkTypeLabels;
  projects: ProjectCaseStudy[];
  onSelectCaseStudy: (projectId: string) => void;
  onOpenConsult: (topic?: string) => void;
}

type FilterValue = 'all' | ProjectWorkType;

export function ProjectsSection({
  t,
  lang,
  workTypeLabels,
  projects,
  onSelectCaseStudy,
  onOpenConsult,
}: ProjectsSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const countByType = projects.reduce<Record<ProjectWorkType, number>>(
    (acc, project) => {
      acc[project.workType] += 1;
      return acc;
    },
    { 'ai-builder': 0, 'web-gen': 0, 'mobile-gen': 0, 'multi-tenant': 0 },
  );

  const filters: Array<{ value: FilterValue; label: string; count: number }> = [
    { value: 'all', label: t.filterAll, count: projects.length },
    { value: 'ai-builder', label: workTypeLabels.aiBuilder, count: countByType['ai-builder'] },
    { value: 'web-gen', label: workTypeLabels.webGen, count: countByType['web-gen'] },
    { value: 'mobile-gen', label: workTypeLabels.mobileGen, count: countByType['mobile-gen'] },
    { value: 'multi-tenant', label: workTypeLabels.multiTenant, count: countByType['multi-tenant'] },
  ];

  const visibleProjects =
    filter === 'all'
      ? projects
      : projects.filter((project) => project.workType === filter);

  return (
    <section id="projects" className="py-section-sm md:py-section-lg bg-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
              {t.projectsKicker}
            </span>
            <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] md:tracking-[-0.8px] font-bold text-on-surface">
              {t.projectsTitle}
            </h2>
            <p className="font-body text-[15px] md:text-[16px] leading-[24px] text-on-surface-variant max-w-prose">
              {t.projectsSubtitle}
            </p>
          </div>

          {/* Filter Chips */}
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Filter projects by category"
          >
            {filters.map((item) => {
              const isActive = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(item.value)}
                  className={`inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:border-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-[11px] leading-[14px] tabular-nums ${
                      isActive ? 'text-on-primary/80' : 'text-on-surface-variant/75'
                    }`}
                  >
                    ({item.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm hover:border-primary hover:-translate-y-0.5 transition-all duration-150"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-gutter-sm py-1 rounded-full bg-surface-container-low text-primary font-mono text-[12px] leading-[16px]">
                    {project.workTypeLabel}
                  </span>
                  <div className="flex items-center gap-gutter-sm font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
                        star
                      </span>
                      {project.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        visibility
                      </span>
                      {project.views}
                    </span>
                  </div>
                </div>

                <header className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-[20px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface">
                    {project.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                    {project.summary}
                  </p>
                </header>

                <div className="flex flex-wrap gap-gutter-xs">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-mono text-[12px] leading-[16px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <footer className="flex items-center justify-between gap-2 pt-gutter-md border-t border-outline-variant">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[12px] leading-[16px] text-primary hover:underline truncate"
                  >
                    {project.statusText}
                  </a>
                ) : (
                  <span className="font-mono text-[12px] leading-[16px] text-primary">
                    {project.statusText}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onSelectCaseStudy(project.id)}
                  className="inline-flex items-center gap-1 font-label text-[14px] leading-[20px] font-medium text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.viewCaseStudy}</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </footer>
            </article>
          ))}
        </div>

        {/* Live GitHub Contribution Statistics & Recent Activity */}
        <Suspense
          fallback={
            <div className="h-64 rounded-2xl bg-surface-container-lowest border border-outline-variant animate-pulse" />
          }
        >
          <GitHubActivitySection lang={lang} />
        </Suspense>

        {/* Interactive Website Generation Estimator */}
        <Suspense
          fallback={
            <div className="h-72 rounded-2xl bg-surface-container-lowest border border-outline-variant animate-pulse" />
          }
        >
          <WebsiteEstimatorCard lang={lang} onBookEstimate={onOpenConsult} />
        </Suspense>
      </div>
    </section>
  );
}

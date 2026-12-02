import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileText,
  Github,
  Maximize2,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectEntry } from '../../data/projectsData';
import { ProjectVisualPreview } from './ProjectVisualPreview';

interface ProjectDetailPageProps {
  project: ProjectEntry;
  onBackToPortfolio: () => void;
  onSelectProject: (projectId: string) => void;
  onLaunchPosDashboard: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  onBackToPortfolio,
  onSelectProject,
  onLaunchPosDashboard,
}) => {
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Reset selected screenshot whenever project changes
  useEffect(() => {
    setActiveShotIdx(0);
    setLightboxOpen(false);
  }, [project.id]);

  // Close lightbox on ESC, navigate with arrow keys
  useEffect(() => {
    if (!lightboxOpen) return;
    const shots = project.screenshots ?? [];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight' && shots.length > 1) {
        setActiveShotIdx((prev) => (prev + 1) % shots.length);
      } else if (e.key === 'ArrowLeft' && shots.length > 1) {
        setActiveShotIdx((prev) => (prev - 1 + shots.length) % shots.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, project.screenshots]);

  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = currentIdx > 0 ? PROJECTS[currentIdx - 1] : null;
  const nextProject = currentIdx < PROJECTS.length - 1 ? PROJECTS[currentIdx + 1] : null;

  const screenshots = project.screenshots ?? [];
  const activeShot = screenshots[activeShotIdx] ?? null;

  return (
    <div className="min-h-screen bg-[#06131D] text-[#E6F1F5]">
      {/* Sticky Top Breadcrumb Header (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-[#142F40] bg-[#06131D]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#9BB7C7] transition-colors hover:text-[#2DD4BF] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Portfolio</span>
          </button>

          <p className="hidden truncate text-xs font-medium text-[#7E9EB0] md:block">
            Project {project.indexLabel} · {project.title}
          </p>

          <div className="flex items-center gap-3 shrink-0">
            {project.interactiveDashboard ? (
              <button
                type="button"
                onClick={onLaunchPosDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Launch Live Dashboard</span>
              </button>
            ) : project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub Repo</span>
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10 lg:py-12">
        {/* Project Hero Header */}
        <section className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#2DD4BF]">
            <span className="font-mono font-semibold">Project {project.indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#9BB7C7]">{project.subtitle}</span>
          </div>

          <h1
            className="mt-3 font-display font-extrabold tracking-tight text-white"
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.25rem)',
              lineHeight: 1.1,
              textWrap: 'balance',
            }}
          >
            {project.title}
          </h1>

          <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-[#B8D0DD]">
            {project.shortSummary}
          </p>

          {/* Clean unboxed tech stack */}
          <p className="mt-4 font-mono text-xs text-[#7E9EB0]">
            {project.techTags.join(' · ')}
          </p>

          {/* Action Row */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {project.interactiveDashboard && (
              <button
                type="button"
                onClick={onLaunchPosDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-5 py-2.5 text-sm font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Launch Live Interactive Dashboard</span>
              </button>
            )}
            {project.reportPdfUrl && (
              <a
                href={project.reportPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#22506B] bg-[#0B2333] px-4 py-2.5 text-sm font-medium text-[#E6F1F5] transition-colors hover:border-[#2DD4BF] whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4 text-[#2DD4BF]" />
                <span>View Report PDF</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#22506B] bg-[#0B2333] px-4 py-2.5 text-sm font-medium text-[#E6F1F5] transition-colors hover:border-[#2DD4BF] whitespace-nowrap shrink-0"
              >
                <Github className="h-4 w-4 text-[#2DD4BF]" />
                <span>GitHub Repository</span>
                <ArrowUpRight className="h-4 w-4 text-[#8BAAB9]" />
              </a>
            )}
          </div>
        </section>

        {/* Key Metrics Strip */}
        <section
          aria-label="Project key metrics"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {project.keyMetrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-[#18384D] bg-[#091E2C] px-5 py-4"
            >
              <p className="text-xs font-medium text-[#8BAAB9]">{m.label}</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">
                {m.value}
              </p>
              {m.note && <p className="mt-1 text-xs text-[#9BB7C7]">{m.note}</p>}
            </div>
          ))}
        </section>

        {/* Interactive Screenshot Gallery (or Schematic Preview if no screenshots uploaded) */}
        <section className="mt-10">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {screenshots.length > 0 ? 'Dashboard Walkthrough & Screenshots' : 'Analytical Overview'}
              </h2>
              <p className="mt-0.5 text-xs text-[#8BAAB9]">
                {screenshots.length > 0
                  ? 'Select any report page below or click the preview to inspect full screen.'
                  : 'Visual breakdown of multi-dimensional contact center quality monitoring.'}
              </p>
            </div>
            {activeShot && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#1E4760] bg-[#0B2333] px-3 py-1.5 text-xs font-medium text-[#2DD4BF] transition-colors hover:border-[#2DD4BF] sm:self-auto whitespace-nowrap shrink-0"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Expand Fullscreen</span>
              </button>
            )}
          </div>

          {screenshots.length > 0 && activeShot ? (
            <div className="space-y-4">
              {/* Page selector tabs */}
              {screenshots.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Dashboard pages"
                  className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#16364A] bg-[#081A27] p-1.5"
                >
                  {screenshots.map((shot, idx) => (
                    <button
                      key={shot.title}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeShotIdx}
                      onClick={() => setActiveShotIdx(idx)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        idx === activeShotIdx
                          ? 'bg-[#2DD4BF] text-[#051822] font-semibold'
                          : 'text-[#9BB7C7] hover:bg-[#0E293B] hover:text-white'
                      }`}
                    >
                      {shot.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Active Screenshot Stage — full uncropped chart framing */}
              <div className="overflow-hidden rounded-2xl border border-[#1B4258] bg-[#091E2C]">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="group relative flex w-full items-center justify-center overflow-hidden bg-[#061520] p-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#2DD4BF] sm:p-4"
                >
                  <img
                    src={activeShot.src}
                    alt={`${project.title} — ${activeShot.title}`}
                    referrerPolicy="no-referrer"
                    className="mx-auto max-h-[680px] w-full rounded-md object-contain"
                  />
                </button>
                <div className="flex flex-col justify-between gap-2 border-t border-[#153549] px-5 py-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-white">{activeShot.title}</p>
                    <p className="mt-0.5 text-xs text-[#9BB7C7]">{activeShot.caption}</p>
                  </div>
                  {screenshots.length > 1 && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label="Previous screenshot"
                        onClick={() =>
                          setActiveShotIdx(
                            (prev) => (prev - 1 + screenshots.length) % screenshots.length
                          )
                        }
                        className="rounded-md border border-[#1E4760] bg-[#0B2536] p-1.5 text-[#C2DAE6] hover:border-[#2DD4BF] hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="font-mono text-xs text-[#8BAAB9] tabular-nums">
                        {activeShotIdx + 1} / {screenshots.length}
                      </span>
                      <button
                        type="button"
                        aria-label="Next screenshot"
                        onClick={() => setActiveShotIdx((prev) => (prev + 1) % screenshots.length)}
                        className="rounded-md border border-[#1E4760] bg-[#0B2536] p-1.5 text-[#C2DAE6] hover:border-[#2DD4BF] hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* All Screens Thumbnail Strip (uncropped previews of every dashboard page) */}
              {screenshots.length > 1 && (
                <div
                  className={`grid grid-cols-2 gap-3 ${
                    screenshots.length >= 5
                      ? 'sm:grid-cols-3 lg:grid-cols-5'
                      : screenshots.length === 4
                        ? 'sm:grid-cols-2 lg:grid-cols-4'
                        : 'sm:grid-cols-2'
                  }`}
                >
                  {screenshots.map((shot, idx) => {
                    const isActive = idx === activeShotIdx;
                    return (
                      <button
                        key={shot.src}
                        type="button"
                        onClick={() => setActiveShotIdx(idx)}
                        className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
                          isActive
                            ? 'border-[#2DD4BF] bg-[#0B2435]'
                            : 'border-[#16364A] bg-[#081A27] hover:border-[#2DD4BF]/50'
                        }`}
                      >
                        <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#061520] p-1.5">
                          <img
                            src={shot.src}
                            alt={`${project.title} — ${shot.title} thumbnail`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full rounded-sm object-contain"
                          />
                        </div>
                        <div className="border-t border-[#143245] px-3 py-2">
                          <p
                            className={`truncate text-xs font-medium ${
                              isActive ? 'text-[#2DD4BF]' : 'text-[#C2DAE6] group-hover:text-white'
                            }`}
                          >
                            {shot.title}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#1B4258] bg-[#091E2C]">
              <ProjectVisualPreview project={project} />
            </div>
          )}
        </section>

        {/* Project Overview & Objective */}
        <section className="mt-12 grid grid-cols-1 gap-8 border-t border-[#132E3F] pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#2DD4BF]">01. Project Overview</p>
            <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
              Problem context &amp; analytical architecture
            </h2>
            {project.id === 'sales-customer-product-analytics' && (
              <div className="mt-6 rounded-xl border border-[#18384D] bg-[#091E2C] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2DD4BF]">Data-to-insight workflow</p>
                <div className="mt-3 space-y-2">
                  {[
                    { label: 'Online Retail Dataset', detail: 'Dec 2010 – Nov 2011', icon: 'database' },
                    { label: 'PostgreSQL', detail: 'SQL preparation & validation', icon: 'database' },
                    { label: 'Power BI Model', detail: 'Star schema · DAX measures', icon: 'layers' },
                    { label: 'Business Insights', detail: 'Sales · Customers · Products', icon: 'chart' },
                  ].map((step, idx) => (
                    <React.Fragment key={step.label}>
                      <div className="rounded-lg border border-[#1A3F55] bg-[#0B2333] px-3 py-2.5">
                        <p className="text-xs font-semibold text-[#E6F1F5]">{step.label}</p>
                        <p className="mt-0.5 text-[11px] text-[#8BAAB9]">{step.detail}</p>
                      </div>
                      {idx < 3 && <div className="flex justify-center text-sm leading-none text-[#2DD4BF]">↓</div>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center space-y-4 text-[15px] leading-[1.7] text-[#B8D0DD] lg:col-span-8">
            {project.overviewParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            {project.objective && (
              <div className="mt-5 rounded-xl border border-[#1A3F55] bg-[#091E2C] p-5">
                <p className="text-xs font-semibold text-[#2DD4BF]">Portfolio Objective</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#E6F1F5]">{project.objective}</p>
              </div>
            )}
          </div>
        </section>

        {/* Analytical Areas / Modules */}
        <section className="mt-12 border-t border-[#132E3F] pt-10">
          <p className="text-xs font-medium text-[#2DD4BF]">02. Analytical Structure</p>
          <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
            Report pages &amp; analytical scope
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {project.analyticalAreas.map((area, idx) => (
              <div
                key={area.title}
                className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6"
              >
                <p className="font-mono text-xs font-semibold text-[#2DD4BF]">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-base font-bold text-white">{area.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8C4D4]">{area.description}</p>
              </div>
            ))}
          </div>

          {/* Optional Analytical Dimensions Matrix (e.g., Enterprise Contact Center QA) */}
          {project.dimensions && project.dimensions.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
              <h3 className="text-sm font-semibold text-white">
                Audit Dimensions Analyzed ({project.dimensions.length})
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B8D0DD]">
                {project.dimensions.join(' · ')}
              </p>
            </div>
          )}
        </section>

        {/* Key Findings & Business Impact */}
        <section className="mt-12 grid grid-cols-1 gap-8 border-t border-[#132E3F] pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#2DD4BF]">03. Key Findings</p>
            <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
              Actionable operational takeaways
            </h2>
            {project.id === 'sales-customer-product-analytics' && (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-[#18384D] bg-[#091E2C] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#B8D0DD]">Class A revenue share</p>
                    <span className="font-mono text-lg font-bold text-[#2DD4BF]">80.0%</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1C3A4B]">
                    <div className="h-full rounded-full bg-[#2DD4BF]" style={{ width: '80%' }} />
                  </div>
                  <p className="mt-2 text-[11px] text-[#8BAAB9]">Generated by 21.7% of products</p>
                </div>
                <div className="rounded-xl border border-[#18384D] bg-[#091E2C] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#B8D0DD]">Repeat customers</p>
                    <span className="font-mono text-lg font-bold text-[#2DD4BF]">63.9%</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1C3A4B]">
                    <div className="h-full rounded-full bg-[#60A5FA]" style={{ width: '63.9%' }} />
                  </div>
                  <p className="mt-2 text-[11px] text-[#8BAAB9]">Placed two or more orders</p>
                </div>
                <div className="rounded-xl border border-[#18384D] bg-[#091E2C] p-4">
                  <p className="text-xs font-medium text-[#B8D0DD]">Leading price band</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#2DD4BF]">48.9%</p>
                  <p className="text-[11px] text-[#8BAAB9]">Revenue from products priced £1–£3</p>
                </div>
              </div>
            )}
          </div>
          <ul className="flex flex-col justify-center space-y-4 lg:col-span-8 lg:self-center lg:translate-y-[5.25rem]">
            {project.keyFindings.map((finding, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[#18384D] bg-[#091E2C] px-5 py-4 text-sm leading-relaxed text-[#D5E6EE]"
              >
                <span className="mr-2 font-mono text-xs font-semibold text-[#2DD4BF]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                {finding}
              </li>
            ))}
          </ul>
        </section>

        {/* Bottom Prev / Next Project Navigation */}
        <nav
          aria-label="Project pagination"
          className="mt-12 grid grid-cols-1 gap-4 border-t border-[#132E3F] pt-8 sm:grid-cols-2"
        >
          {prevProject ? (
            <button
              type="button"
              onClick={() => onSelectProject(prevProject.id)}
              className="flex flex-col items-start rounded-xl border border-[#18384D] bg-[#091E2C] p-5 text-left transition-colors hover:border-[#2DD4BF]/60"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-[#8BAAB9]">
                <ArrowLeft className="h-3.5 w-3.5 text-[#2DD4BF]" />
                <span>Previous Project</span>
              </span>
              <span className="mt-1.5 font-display text-base font-bold text-white">
                {prevProject.title}
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextProject ? (
            <button
              type="button"
              onClick={() => onSelectProject(nextProject.id)}
              className="flex flex-col items-end rounded-xl border border-[#18384D] bg-[#091E2C] p-5 text-right transition-colors hover:border-[#2DD4BF]/60"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-[#8BAAB9]">
                <span>Next Project</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2DD4BF]" />
              </span>
              <span className="mt-1.5 font-display text-base font-bold text-white">
                {nextProject.title}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="flex flex-col items-end rounded-xl border border-[#18384D] bg-[#091E2C] p-5 text-right transition-colors hover:border-[#2DD4BF]/60"
            >
              <span className="text-xs text-[#8BAAB9]">All Projects</span>
              <span className="mt-1.5 font-display text-base font-bold text-[#2DD4BF]">
                Return to Portfolio Overview
              </span>
            </button>
          )}
        </nav>
      </main>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && activeShot && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#040E16]/95 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} — ${activeShot.title}`}
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 pb-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {project.title} · {activeShot.title}
              </p>
              <p className="truncate text-xs text-[#9BB7C7]">{activeShot.caption}</p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="rounded-lg border border-[#1E4760] bg-[#0B2333] p-2 text-white hover:border-[#2DD4BF]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 items-center justify-center">
            <img
              src={activeShot.src}
              alt={`${project.title} — ${activeShot.title}`}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-lg border border-[#1E4760] object-contain"
            />
          </div>

          {screenshots.length > 1 && (
            <div className="mx-auto flex items-center justify-center gap-4 pt-4">
              <button
                type="button"
                onClick={() =>
                  setActiveShotIdx((prev) => (prev - 1 + screenshots.length) % screenshots.length)
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#1E4760] bg-[#0B2333] px-3.5 py-2 text-xs font-medium text-white hover:border-[#2DD4BF]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="font-mono text-xs text-[#9BB7C7] tabular-nums">
                {activeShotIdx + 1} / {screenshots.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveShotIdx((prev) => (prev + 1) % screenshots.length)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1E4760] bg-[#0B2333] px-3.5 py-2 text-xs font-medium text-white hover:border-[#2DD4BF]"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

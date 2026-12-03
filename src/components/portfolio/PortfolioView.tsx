import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  COMPLIANCE_AUDIT_AREAS,
  CORE_STRENGTHS,
  EDUCATION,
  EXPERIENCE,
  IMPACT_METRICS,
  PROFILE,
  QA_GOVERNANCE_METRICS,
  SKILL_GROUPS,
} from '../../data/portfolioData';
import { PROJECTS, ProjectCategory } from '../../data/projectsData';
import { OrganicPhotoFrame } from './OrganicPhotoFrame';
import { OpportunityMarquee } from './OpportunityMarquee';
import { ProjectVisualPreview } from './ProjectVisualPreview';
import aboutWorkspaceImg from '../../assets/images/about_analytics_workspace_1795276654237.jpg';
import experienceWorkflowImg from '../../assets/images/experience_workflow_visual_1795276650752.jpg';

interface PortfolioViewProps {
  onLaunchPosDashboard: () => void;
  onSelectProject: (projectId: string) => void;
}

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#qa-governance', label: 'QA Governance' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  onLaunchPosDashboard,
  onSelectProject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(PROJECTS.map((p) => p.category)));
    return ['All', ...cats] as Array<'All' | ProjectCategory>;
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#06131D] text-[#E6F1F5]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#142F40] bg-[#06131D]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {PROFILE.shortName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#9BB7C7] md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors duration-150 hover:text-[#2DD4BF] whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={PROFILE.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051822] transition-colors duration-150 hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
            >
              View Resume
            </a>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="rounded-md p-2 text-[#9BB7C7] hover:bg-[#0D2535] hover:text-white md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#142F40] bg-[#081A27] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3 text-sm font-medium text-[#C2DAE6]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="py-1 hover:text-[#2DD4BF]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <OpportunityMarquee />

      <main className="mx-auto max-w-[1200px] px-6">
        {/* ================================================================
            SECTION 1 & 2: HERO SPLIT + ORGANIC BLOB PHOTO FRAME
           ================================================================ */}
        <section className="py-10 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
  <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" />

  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2DD4BF]">
    Quality Assurance · Analytics · AI Automation
  </p>
</div>

              <h1
  className="mt-5 max-w-[750px] font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl"
  style={{
    lineHeight: 1.02,
    textWrap: 'balance',
  }}
>
  {PROFILE.name}
</h1>

              <p className="mt-4 max-w-[650px] font-display text-xl font-semibold leading-snug text-[#5EEAD4] sm:text-2xl">
  {PROFILE.headlineRole}
</p>

              <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-[#9BB7C7] sm:text-base">
                {PROFILE.tagline}
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#7E9EB0]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
                <span>{PROFILE.location}</span>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-5 py-2.5 text-sm font-semibold text-[#051822] transition-colors duration-150 hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
                >
                  <span>Explore Projects</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="min-w-0 px-3 lg:col-span-5">
              <OrganicPhotoFrame
                src={PROFILE.portraitUrl}
                alt={PROFILE.portraitAlt}
                name={PROFILE.name}
              />
            </div>
          </div>

          {/* Full-width Impact Metrics Row below Hero Split (explicit gap-4 prevents any overlap) */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {IMPACT_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="min-w-0 rounded-xl border border-[#16364A] bg-[#091D2B] px-5 py-5"
              >
                <p className="font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white">{metric.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#8AA9BA]">{metric.context}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION 3: ABOUT & BACKGROUND
           ================================================================ */}
        <section id="about" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-4">
              <p className="text-xs font-medium text-[#2DD4BF]">01. About</p>
              <h2
                className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Operational rigor meets modern analytics
              </h2>
              <figure className="mt-6 overflow-hidden rounded-xl border border-[#18384D] bg-[#091E2C]">
                <img
                  src={aboutWorkspaceImg}
                  alt="Analytics workstation displaying quality KPI trends and SQL modeling"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="border-t border-[#153549] px-4 py-2.5 text-xs text-[#8AA9BA]">
                  Power BI, SQL &amp; quality analytics workflow
                </figcaption>
              </figure>
            </div>

            <div className="min-w-0 space-y-6 lg:col-span-8">
              <div className="space-y-4 text-[15px] leading-[1.7] text-[#B8D0DD]">
                {PROFILE.summaryParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="border-t border-[#143143] pt-6">
                <h3 className="text-xs font-semibold tracking-wide text-white">
                  Core Operational Strengths
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9BB7C7]">
                  {CORE_STRENGTHS.join(' · ')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-[#143143] pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-white">Education</h3>
                  <p className="mt-2 text-sm font-medium text-[#E6F1F5]">{EDUCATION.degree}</p>
                  <p className="mt-0.5 text-xs text-[#8AA9BA] tabular-nums">
                    {EDUCATION.institution} · {EDUCATION.year}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-white">Certifications</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#B8D0DD]">
                    {CERTIFICATIONS.map((cert) => (
                      <li key={cert}>{cert}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 4: DYNAMIC PROJECTS & PRODUCTS GRID (CLEAN 2-COL NO OVERLAP)
           ================================================================ */}
        <section id="projects" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#2DD4BF]">02. Projects &amp; Products</p>
              <h2
                className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Analytics case studies &amp; interactive dashboards
              </h2>
              <p className="mt-2 text-sm text-[#8AA9BA]">
                Open any project card for full report screenshots, architecture notes, and findings.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1 self-start rounded-lg border border-[#17394D] bg-[#081A27] p-1 sm:self-auto"
            >
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#2DD4BF] text-[#051822] font-semibold'
                      : 'text-[#9BB7C7] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Uniform 2-column responsive grid — zero overlap at any viewport */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#18384D] bg-[#091E2C] transition-colors duration-200 hover:border-[#2DD4BF]/55"
              >
                {/* Clickable 16:9 visual preview */}
                <button
                  type="button"
                  onClick={() => onSelectProject(project.id)}
                  className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
                >
                  <ProjectVisualPreview project={project} />
                </button>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#7E9EB0]">
                      <span className="font-mono font-semibold text-[#2DD4BF]">
                        Project {project.indexLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                      {project.screenshots && project.screenshots.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {project.screenshots.length} report views
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-display text-xl font-bold tracking-tight text-white">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="text-left transition-colors hover:text-[#2DD4BF]"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-1.5 font-mono text-xs text-[#2DD4BF] tabular-nums">
                      {project.metricHighlight}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#B0C9D7]">
                      {project.shortSummary}
                    </p>

                    <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#7E9EB0]">
                      {project.techTags.join(' · ')}
                    </p>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#143245] pt-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-3.5 py-2 text-xs font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
                      >
                        <span>View Project Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {project.interactiveDashboard && (
                        <button
                          type="button"
                          onClick={onLaunchPosDashboard}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#22506B] bg-[#0C2739] px-3 py-2 text-xs font-medium text-[#E6F1F5] transition-colors hover:border-[#2DD4BF] whitespace-nowrap shrink-0"
                        >
                          <BarChart3 className="h-3.5 w-3.5 text-[#2DD4BF]" />
                          <span>Live Dashboard</span>
                        </button>
                      )}
                    </div>

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BB7C7] transition-colors hover:text-[#2DD4BF] whitespace-nowrap shrink-0"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION 5: WORK EXPERIENCE TIMELINE
           ================================================================ */}
        <section id="experience" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="text-xs font-medium text-[#2DD4BF]">03. Experience</p>
                <h2
                  className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  13+ years across quality, reporting &amp; automation
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA9BA]">
                  Progressive leadership across global ITES operations, client calibration governance,
                  KPI dashboards, and AI workflow discovery.
                </p>
                <figure className="mt-6 overflow-hidden rounded-xl border border-[#18384D] bg-[#091E2C]">
                  <img
                    src={experienceWorkflowImg}
                    alt="Isometric visualization of quality governance, KPI calibration, and workflow automation"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="border-t border-[#153549] px-4 py-2.5 text-xs text-[#8AA9BA]">
                    Quality governance, RCA &amp; workflow automation
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className="min-w-0 divide-y divide-[#143143] lg:col-span-8">
              {EXPERIENCE.map((item) => (
                <article key={item.id} className="py-7 first:pt-0 last:pb-0">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">{item.role}</h3>
                      <p className="mt-0.5 text-sm font-medium text-[#2DD4BF]">
                        {item.company}
                        {item.account && (
                          <span className="font-normal text-[#8AA9BA]"> · {item.account}</span>
                        )}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-[#8AA9BA] tabular-nums whitespace-nowrap">
                      {item.period}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#B8D0DD]">
                    {item.highlights.map((bullet, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#2DD4BF]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 6: QA GOVERNANCE, PERFORMANCE MANAGEMENT & OPERATIONAL EXCELLENCE
           ================================================================ */}
        <section id="qa-governance" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#2DD4BF]">04. QA Governance &amp; Operational Excellence</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              QA Governance, Performance Management &amp; Operational Excellence
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9BB7C7]">
              A consolidated view of quality governance responsibilities across multiple accounts and
              organizations, supported by hands-on audit delivery, functional team coordination,
              performance analysis and stakeholder reporting.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QA_GOVERNANCE_METRICS.map((metric) => (
              <article key={metric.label} className="rounded-xl border border-[#18384D] bg-[#091E2C] p-5">
                <p className="font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">{metric.value}</p>
                <h3 className="mt-2 text-sm font-semibold text-white">{metric.label}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8AA9BA]">{metric.context}</p>
              </article>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
              <h3 className="font-display text-base font-bold text-white">Quality Performance Reporting</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8D0DD]">
                Prepared weekly and monthly QA dashboards covering agent and Team Leader performance,
                lines of business, support channels, quality scores, recurring defects and performance trends.
              </p>
            </article>

            <article className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
              <h3 className="font-display text-base font-bold text-white">Bottom-Quartile Performance Audits</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8D0DD]">
                Conducted focused audits of bottom-quartile agents to identify individual performance gaps,
                recurring defects and improvement areas requiring targeted coaching or follow-up.
              </p>
            </article>

            <article className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
              <h3 className="font-display text-base font-bold text-white">DSAT Analysis &amp; Root Cause Analysis</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8D0DD]">
                Reviewed dissatisfied customer interactions, identified contributing process, knowledge
                and execution issues, and documented root causes behind negative customer outcomes.
              </p>
            </article>

            <article className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
              <h3 className="font-display text-base font-bold text-white">Corrective Actions &amp; Stakeholder Governance</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8D0DD]">
                Shared audit findings, performance trends and recommended corrective actions with Operations,
                Training and QA leadership; consolidated daily findings and supported follow-up on improvement areas.
              </p>
            </article>

            <article className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6 md:col-span-2 lg:col-span-1">
              <h3 className="font-display text-base font-bold text-white">Internal Compliance &amp; Audit Risk</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8D0DD]">
                Identified potential call avoidance, survey manipulation, inaccurate ticket dispositions,
                customer-data exposure and other process-integrity risks for appropriate escalation.
              </p>
            </article>
          </div>

          <div className="mt-6 rounded-xl border border-[#18384D] bg-[#091E2C] p-5">
            <h3 className="text-sm font-semibold text-white">Functional team coordination</h3>
            <ul className="mt-3 grid grid-cols-1 gap-3 text-sm leading-relaxed text-[#B8D0DD] sm:grid-cols-2">
              <li>Coordinated audit allocation across a four-member Quality team, while retaining personal audit responsibilities</li>
              <li>Consolidated daily evaluator findings and communicated trends to Operations and QA leadership</li>
              <li>Supported onboarding and QA training for 1–5 new Quality Analysts</li>
              <li>Tracked compliance observations, escalated risks and supported corrective-action follow-up</li>
            </ul>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#7E9EB0]">
            Volume figures are approximate and reflect experience across multiple accounts and organizations;
            they should not be read as a single concurrent team or account.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSelectProject('enterprise-contact-center-qa')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2.5 text-xs font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4]"
            >
              View Contact Center QA Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectProject('qa-calibration-dashboard')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#22506B] bg-[#0C2739] px-4 py-2.5 text-xs font-medium text-[#E6F1F5] transition-colors hover:border-[#2DD4BF]"
            >
              View QA Calibration Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* ================================================================
            SECTION 7: INTERNAL COMPLIANCE & RISK AUDITING
           ================================================================ */}
        <section id="compliance" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#2DD4BF]">05. Compliance &amp; Risk Auditing</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Internal compliance auditing as part of QA
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9BB7C7]">
              Alongside regular quality assurance responsibilities at Teleperformance, Concentrix and Tech Mahindra,
              performed internal compliance checks to identify process violations, potential metric manipulation,
              customer-data risks and zero-tolerance concerns for escalation.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {COMPLIANCE_AUDIT_AREAS.map((area) => (
              <article key={area.category} className="rounded-xl border border-[#18384D] bg-[#091E2C] p-6">
                <h3 className="font-display text-base font-bold text-white">{area.category}</h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#B8D0DD]">
                  {area.items.map((item, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#2DD4BF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION 8: TECHNICAL SKILLS MATRIX
           ================================================================ */}
        <section id="skills" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#2DD4BF]">06. Technical Skills</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Analytics, SQL, quality systems &amp; workflow tools
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="min-w-0 border-t border-[#193E54] pt-4">
                <h3 className="font-display text-sm font-bold text-white">{group.category}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A3C0CF]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION 9: CONTACT SECTION
           ================================================================ */}
        <section id="contact" className="scroll-mt-20 border-t border-[#132E3F] py-12 lg:py-16">
          <div className="rounded-2xl border border-[#193E54] bg-[#091E2C] p-8 lg:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-6">
                <p className="text-xs font-medium text-[#2DD4BF]">07. Contact</p>
                <h2
                  className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  Open to Senior QA, BI Analytics &amp; Automation roles
                </h2>
                <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[#9BB7C7]">
                  Reach out directly via email, phone, LinkedIn, or explore my SQL and Power BI
                  repositories on GitHub.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PROFILE.contact.email}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-5 py-2.5 text-sm font-semibold text-[#051822] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email Me</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#22506B] bg-[#0C2739] px-4 py-2.5 text-sm font-medium text-[#E6F1F5] transition-colors hover:border-[#2DD4BF] whitespace-nowrap shrink-0"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 text-[#2DD4BF]" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#2DD4BF]" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="min-w-0 divide-y divide-[#153549] lg:col-span-6">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#2DD4BF] first:pt-0"
                >
                  <span className="flex items-center gap-3 text-[#9BB7C7] shrink-0">
                    <Mail className="h-4 w-4 text-[#2DD4BF]" />
                    <span>Email</span>
                  </span>
                  <span className="truncate font-mono text-xs text-white sm:text-sm">
                    {PROFILE.contact.email}
                  </span>
                </a>

                <a
                  href={PROFILE.contact.phoneHref}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#2DD4BF]"
                >
                  <span className="flex items-center gap-3 text-[#9BB7C7] shrink-0">
                    <Phone className="h-4 w-4 text-[#2DD4BF]" />
                    <span>Phone</span>
                  </span>
                  <span className="font-mono text-xs text-white tabular-nums sm:text-sm">
                    {PROFILE.contact.phoneDisplay}
                  </span>
                </a>

                <a
                  href={PROFILE.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#2DD4BF]"
                >
                  <span className="flex items-center gap-3 text-[#9BB7C7] shrink-0">
                    <Linkedin className="h-4 w-4 text-[#2DD4BF]" />
                    <span>LinkedIn</span>
                  </span>
                  <span className="inline-flex items-center gap-1 truncate font-mono text-xs text-white sm:text-sm">
                    <span className="truncate">{PROFILE.contact.linkedinLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
                  </span>
                </a>

                <a
                  href={PROFILE.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#2DD4BF]"
                >
                  <span className="flex items-center gap-3 text-[#9BB7C7] shrink-0">
                    <Github className="h-4 w-4 text-[#2DD4BF]" />
                    <span>GitHub</span>
                  </span>
                  <span className="inline-flex items-center gap-1 truncate font-mono text-xs text-white sm:text-sm">
                    <span className="truncate">{PROFILE.contact.githubLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
                  </span>
                </a>

                <a
                  href={PROFILE.resumePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#2DD4BF] last:pb-0"
                >
                  <span className="flex items-center gap-3 text-[#9BB7C7] shrink-0">
                    <FileText className="h-4 w-4 text-[#2DD4BF]" />
                    <span>Resume PDF</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-white sm:text-sm">
                    <span>Download / View</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#2DD4BF]" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#132E3F] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-6 text-xs text-[#7E9EB0] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </p>
          <div className="flex items-center gap-5">
        
            <a href="#top" className="transition-colors hover:text-[#2DD4BF]">
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

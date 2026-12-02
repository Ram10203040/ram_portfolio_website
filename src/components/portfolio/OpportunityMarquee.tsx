import React from 'react';

const ROLES = [
  'Senior Quality Analyst',
  'QA Lead',
  'Quality Assurance',
  'Process Excellence',
  'Operations Analyst',
  'Business Analyst',
  'MIS & Reporting Analyst',
  'Power BI / Data Analyst',
  'Product Automation Support Specialist',
];

const RoleItems: React.FC = () => (
  <>
    {ROLES.map((role) => (
      <React.Fragment key={role}>
        <span className="whitespace-nowrap">{role}</span>
        <span aria-hidden="true" className="mx-5 text-[#2DD4BF]">✦</span>
      </React.Fragment>
    ))}
  </>
);

export const OpportunityMarquee: React.FC = () => (
  <section
    aria-label="Career opportunities"
    className="opportunity-marquee-wrap border-y border-[#1A4054] bg-[#081B28]"
  >
    <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2DD4BF] opacity-40" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2DD4BF]" />
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5EEAD4]">
          Open to opportunities
        </span>
      </div>

      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="opportunity-marquee-track flex w-max items-center text-sm font-medium text-[#C1D6E0]">
          <div className="flex shrink-0 items-center py-1"><RoleItems /></div>
          <div aria-hidden="true" className="flex shrink-0 items-center py-1"><RoleItems /></div>
        </div>
      </div>
    </div>

    <style>{`
      .opportunity-marquee-track {
        animation: opportunity-marquee-scroll 42s linear infinite;
        will-change: transform;
      }
      .opportunity-marquee-wrap:hover .opportunity-marquee-track,
      .opportunity-marquee-wrap:focus-within .opportunity-marquee-track {
        animation-play-state: paused;
      }
      @keyframes opportunity-marquee-scroll {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
      @media (max-width: 640px) {
        .opportunity-marquee-track { animation-duration: 34s; }
      }
      @media (prefers-reduced-motion: reduce) {
        .opportunity-marquee-track { animation: none; }
      }
    `}</style>
  </section>
);

import React from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  subtext?: string;
  accent?: 'teal' | 'coral' | 'amber' | 'sky';
  onClick?: () => void;
}

const ACCENT_TOP: Record<NonNullable<KpiCardProps['accent']>, string> = {
  teal: 'bg-[#2DD4BF]',
  coral: 'bg-[#F97316]',
  amber: 'bg-[#FBBF24]',
  sky: 'bg-[#38BDF8]',
};

const ACCENT_TEXT: Record<NonNullable<KpiCardProps['accent']>, string> = {
  teal: 'text-[#2DD4BF]',
  coral: 'text-[#FB923C]',
  amber: 'text-[#FCD34D]',
  sky: 'text-[#38BDF8]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtext,
  accent = 'teal',
  onClick,
}) => {
  const interactive = Boolean(onClick);
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg border border-[#1B4258] bg-[#0B2536] px-4 py-3.5 text-center transition-colors duration-150 ${
        interactive
          ? 'cursor-pointer hover:border-[#2DD4BF]/60 hover:bg-[#0E2D41] focus-visible:outline-2 focus-visible:outline-[#2DD4BF]'
          : ''
      }`}
    >
      <div className={`absolute inset-x-0 top-0 h-[3px] ${ACCENT_TOP[accent]}`} />
      <p className="text-xs font-medium tracking-wide text-[#9BB7C7]">{label}</p>
      <p
        className={`mt-1.5 font-mono text-2xl font-bold tracking-tight tabular-nums xl:text-[26px] ${ACCENT_TEXT[accent]}`}
      >
        {value}
      </p>
      {subtext && (
        <p className="mt-1 text-[11px] text-[#7E9EB0] tabular-nums">{subtext}</p>
      )}
    </Tag>
  );
};

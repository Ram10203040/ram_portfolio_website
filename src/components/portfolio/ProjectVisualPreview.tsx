import React, { useState } from 'react';
import { ProjectEntry } from '../../data/projectsData';

interface ProjectVisualPreviewProps {
  project: ProjectEntry;
}

export const ProjectVisualPreview: React.FC<ProjectVisualPreviewProps> = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.image && !imgFailed) {
    return (
      <div className="relative flex aspect-[16/10] w-full shrink-0 items-center justify-center overflow-hidden border-b border-[#16364A] bg-[#061520] p-2.5 sm:p-3">
        <img
          src={project.image}
          alt={`${project.title} full dashboard preview`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-md object-contain transition-transform duration-300 ease-out group-hover:scale-[1.015]"
        />
      </div>
    );
  }

  // Tailored architectural SVG schematic for Enterprise Contact Center QA (and fallback)
  return (
    <div className="relative flex aspect-[16/9] w-full shrink-0 flex-col justify-between overflow-hidden border-b border-[#16364A] bg-gradient-to-br from-[#0B2333] via-[#091D2B] to-[#071621] p-5">
      <div className="flex items-center justify-between font-mono text-[11px] text-[#7E9EB0]">
        <span>ENTERPRISE QA · PARETO &amp; FATAL DRIVERS</span>
        <span className="text-[#FB923C]">POWER BI</span>
      </div>
      <svg viewBox="0 0 360 124" className="my-auto h-32 w-full" aria-hidden="true">
        <line x1="16" y1="104" x2="344" y2="104" stroke="#1A3E54" strokeWidth="1" />
        <line
          x1="16"
          y1="62"
          x2="344"
          y2="62"
          stroke="#133144"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        {[
          { x: 26, h: 78, fill: '#F43F5E', label: 'Fatal' },
          { x: 76, h: 60, fill: '#F97316', label: 'Process' },
          { x: 126, h: 46, fill: '#FBBF24', label: 'Compliance' },
          { x: 176, h: 34, fill: '#38BDF8', label: 'Soft Skills' },
          { x: 226, h: 24, fill: '#2DD4BF', label: 'Docs' },
          { x: 276, h: 16, fill: '#2DD4BF', label: 'Closing' },
        ].map((b, i) => (
          <g key={i}>
            <rect
              x={b.x}
              y={104 - b.h}
              width="34"
              height={b.h}
              rx="3"
              fill={b.fill}
              fillOpacity="0.88"
            />
            <text
              x={b.x + 17}
              y="118"
              textAnchor="middle"
              fill="#8BAAB9"
              fontSize="8.5"
              fontFamily="JetBrains Mono"
            >
              {b.label}
            </text>
          </g>
        ))}
        <path
          d="M 43 56 Q 115 26 193 18 T 293 12"
          fill="none"
          stroke="#E6F1F5"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      </svg>
      <div className="flex items-center justify-between border-t border-[#16374B] pt-2.5 text-[11px] text-[#9BB7C7]">
        <span>LOBs · Team Leaders · Agents · Channels · Auditors</span>
        <span className="font-mono text-white">11 Dimensions</span>
      </div>
    </div>
  );
};

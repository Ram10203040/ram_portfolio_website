/**
 * ============================================================================
 * PORTFOLIO PROFILE & RESUME DATA
 * ============================================================================
 * Edit this file to update your portrait photo, bio, experience, skills,
 * certifications, or contact details without touching layout components.
 */

export const PROFILE = {
  name: 'Ram Surat',
  shortName: 'Ram Surat',
  headlineRole: 'Quality Assurance | Data Analytics | AI Automation',
  specialties: 'Quality Excellence · Business Intelligence · Process Automation',
  tagline:
    'Combining 13+ years of quality and operations experience with data analytics and AI-enabled automation to solve business problems and improve performance.',
  location: 'Ghaziabad, Uttar Pradesh, India',

  // Swap this path with any file inside /public/assets/ to update your hero photo
  portraitUrl: '/assets/aistudio/Photo_ff90432f.jpg',
  portraitAlt: 'Portrait of Ram Surat, Quality Assurance, Data Analytics and AI Automation Professional',

  // Direct link to your resume PDF
  resumePdfUrl: '/assets/aistudio/Ram_Surat_Quality_Analytics_Automation_Resume_26650cca.pdf',

  summaryParagraphs: [
    'Quality and operations professional with 13+ years of experience in the ITES/IT industry, primarily across Quality Assurance, customer support operations, quality governance, performance monitoring, and process improvement.',
    'Experienced in quality audits, internal and external calibrations, performance reporting, root cause analysis, and identifying operational improvement opportunities across voice, chat, and email support. Also brings hands-on project experience with Power BI, DAX, Excel, MySQL, PostgreSQL, and Python fundamentals.',
    'Contributed to 50+ AI-enabled automation and process-improvement initiatives, helping streamline repetitive workflows and achieve reported productivity improvements of approximately 18%.',
  ],

  contact: {
    email: 'ramji955@yahoo.com',
    phoneDisplay: '+91 9116414445',
    phoneHref: 'tel:+919116414445',
    linkedinUrl: 'https://linkedin.com/in/ram-surat',
    linkedinLabel: 'linkedin.com/in/ram-surat',
    githubUrl: 'https://github.com/Ram10203040',
    githubLabel: 'github.com/Ram10203040',
  },
} as const;

export interface ImpactMetric {
  value: string;
  label: string;
  context: string;
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    value: '13+ yrs',
    label: 'Professional Experience',
    context: 'ITES/IT experience, primarily in Quality Assurance & Operations',
  },
  {
    value: '50+',
    label: 'Automation Initiatives',
    context: 'AI-enabled workflow automation & process improvement',
  },
  {
    value: '18%',
    label: 'Productivity Improvement',
    context: 'Reported efficiency gains across targeted workflows',
  },
  {
    value: '4 Projects',
    label: 'Analytics Portfolio',
    context: 'Power BI, SQL, Excel & operational analytics projects',
  },
];

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  account?: string;
  period: string;
  highlights: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'taskus',
    company: 'TaskUs',
    role: 'Product Automation Support Specialist',
    period: 'Jan 2025 – Feb 2026',
    highlights: [
      'Conducted side-by-side workflow assessments with Team Leaders, Quality Analysts, and Agents to identify manual effort, process gaps, and opportunities for AI-enabled automation.',
      'Prepared structured automation proposal decks covering the business problem, current workflow, proposed solution, expected benefits, implementation phases, and stakeholder requirements.',
      'Developed an AI interaction-summary use case to reduce manual After Call Work documentation, where agents spent approximately 1.5–3 minutes recording each interaction in the CRM.',
      'Coordinated with the Digital Transformation team for technical feasibility assessment and aligned with Operations and Client Service stakeholders on proposed next steps, including client approval and solution demonstrations.',
      'Contributed to 50+ process-improvement and automation initiatives associated with reported productivity improvements of approximately 18–20% across the workflows involved.',
      'Documented projected benefits for proposed solutions separately from measured outcomes; for the interaction-summary use case, estimates included 2–3 minutes saved per interaction and potential improvements in customer waiting time and case abandonment.',
    ],
  },
  {
    id: 'tech-mahindra',
    company: 'Tech Mahindra',
    role: 'Senior Quality Analyst',
    account: 'Aultice USA, IT Helpdesk',
    period: 'Mar 2022 – Dec 2024',
    highlights: [
      'Prepared weekly quality reports and dashboards showing agent/team performance, recurring defects, trends, opportunity areas, and corrective action plans.',
      'Analyzed QA and CSAT performance gaps and conducted Root Cause Analysis (RCA) to isolate process, knowledge, and execution issues.',
      'Monitored voice, chat, and email interactions using Verint and internal QA tools to support audit analysis and operational reporting.',
      'Led internal calibration sessions with Operations, Training, and client stakeholders to align evaluation standards and delivered quality huddles and refresher coaching.',
      'Performed internal compliance audits covering call disconnections, short calls, agent conduct, CRM/ticket integrity, zero-tolerance violations, customer verification, and information security.'
    ],
  },
  {
    id: 'concentrix',
    company: 'Concentrix',
    role: 'Quality Analyst',
    account: 'AT&T Technical Support',
    period: 'Nov 2018 – Feb 2022',
    highlights: [
      'Prepared daily, weekly, monthly, and quarterly reports monitoring QA, CSAT, FCR, and AHT to uncover trends and operational improvement opportunities.',
      'Conducted focused and random audits, investigated recurring quality issues, and shared actionable findings with agents and Operations leadership.',
      'Participated in client calibrations and delivered pre-shift and post-shift huddles to reinforce process adherence and customer experience.',
      'Performed internal compliance checks across customer interactions and CRM records, including call avoidance, survey manipulation, ticket disposition accuracy, mandatory disclosures, and customer data protection.'
    ],
  },
  {
    id: 'teleperformance-qa',
    company: 'Teleperformance',
    role: 'Quality Analyst',
    account: 'Sony Xperia, Huawei & Symantec',
    period: 'Mar 2015 – Nov 2018',
    highlights: [
      'Monitored calls, chats, and emails; analyzed audit defects and quality trends; participated in internal and external calibration sessions.',
      'Prepared Training Needs Identification (TNI) inputs and supported Performance Improvement Plans (PIPs) for developing agents.',
      'Performed internal compliance audits across voice, chat, and email, checking short calls, disconnections, agent conduct, legal disclosures, CRM integrity, customer authentication, and secure handling of customer information.'
    ],
  },
  {
    id: 'teleperformance-sme',
    company: 'Teleperformance',
    role: 'Customer Care Executive / SME',
    period: 'Nov 2012 – Feb 2014',
    highlights: [
      'Handled frontline customer support escalations and supported new-hire mentoring and operational knowledge transfer.',
    ],
  },
];

export interface SkillGroup {
  category: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Data Analytics & BI',
    items: [
      'Power BI', 'DAX', 'Power Query', 'Microsoft Excel',
      'SQL (MySQL & PostgreSQL)', 'Python', 'Pandas', 'NumPy',
      'Data Cleaning & Validation', 'KPI Dashboards', 'Trend Analysis',
    ],
  },
  {
    category: 'Web Technologies & Development',
    items: [
      'HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Tailwind CSS', 'React', 'Vite',
    ],
  },
  {
    category: 'Quality & Process Excellence',
    items: [
      'QA Scorecards', 'QA / CSAT / FCR / AHT Reporting',
      'Root Cause Analysis (RCA)', 'Pareto Analysis', 'Lean Six Sigma',
      'DMAIC', 'Calibration Governance',
    ],
  },
  {
    category: 'Automation & Productivity',
    items: [
      'Selenium with Python', 'AI Tools for Workflow Analysis',
      'Workflow Automation', 'BRD / FRD / FSD Documentation',
    ],
  },
  {
    category: 'Enterprise Tools',
    items: ['Verint', 'NICE', 'Avaya', 'Salesforce', 'Zendesk', 'SharePoint', 'Confluence'],
  },
];


export const QA_GOVERNANCE_METRICS = [
  {
    value: '4 QAs',
    label: 'Team Audit Coordination',
    context: 'Quality team size, including personal audit responsibilities, across multiple accounts/organizations',
  },
  {
    value: '750–1,000',
    label: 'Combined Monthly Audits',
    context: 'Approximate monthly audit volume completed collectively by the four-QA team',
  },
  {
    value: '10–20',
    label: 'Personal Daily Audits',
    context: 'Individual audits completed per working day',
  },
  {
    value: '1–5',
    label: 'New QA Evaluators Trained',
    context: 'Supported onboarding and QA training for new evaluators',
  },
] as const;

export const COMPLIANCE_AUDIT_AREAS = [
  {
    category: 'Call & Interaction Compliance',
    items: [
      'Validated genuine call disconnections, callback adherence and short calls (typically 5–30 seconds) to identify possible call avoidance or technical issues.',
      'Reviewed voice, chat and email interactions for rude, abusive, unprofessional or otherwise non-compliant conduct.',
      'Checked adherence to mandatory legal disclaimers and call-recording disclosures.',
    ],
  },
  {
    category: 'Fraud & Metric Integrity',
    items: [
      'Reviewed CRM records for potential survey manipulation, including unauthorised changes to customer email addresses or contact details intended to prevent DSAT survey triggers.',
      'Checked ticket dispositions and wrap-up notes for inaccurate statuses, false closures and potential metric manipulation.',
      'Identified and escalated zero-tolerance concerns such as intentional call avoidance, survey tampering, unauthorised account disclosure and falsified ticket statuses.',
    ],
  },
  {
    category: 'Information Security & Data Protection',
    items: [
      'Monitored compliance with credential-sharing policies and workstation security, including locking systems when unattended.',
      'Checked customer identity verification and security-question procedures before account information was shared or changes were made.',
      'Reviewed the secure handling of customer personal information (PII) and payment details, including use of approved channels and ticket notes.',
    ],
  },
  {
    category: 'Social Media & Customer Data Protection',
    items: [
      'Checked that public social media complaints were moved to private communication channels before agents requested personal or account information.',
    ],
  },
] as const;

export const CORE_STRENGTHS: string[] = [
  'Quality governance',
  'Internal compliance auditing',
  'Fraud & metric integrity checks',
  'Operational KPI reporting',
  'Trend & defect analysis',
  'Data validation',
  'Root cause analysis (RCA)',
  'Calibration alignment',
  'Agent coaching',
  'Stakeholder collaboration',
  'Process improvement',
];

export const EDUCATION = {
  degree: 'B.Tech, Information Technology',
  institution: 'Bhagwant University, Ajmer',
  year: '2012',
};

export const CERTIFICATIONS: string[] = [
  'Lean Six Sigma Green Belt',
  'Critical Thinking in the AI Era (HP LIFE)',
  'Microsoft Excel — Beginner to Advanced',
  'Data Analyst Bootcamp',
];

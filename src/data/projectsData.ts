/**
 * ============================================================================
 * DYNAMIC PROJECTS & PRODUCTS DATA
 * ============================================================================
 * HOW TO ADD A NEW PROJECT OR PRODUCT LATER:
 * Copy one object below, paste it into the `PROJECTS` array, and update the
 * fields. Both the Portfolio Projects Grid and the dedicated Project Detail
 * Page are generated automatically without editing any layout code.
 *
 * TEMPLATE:
 * {
 *   id: 'unique-project-slug',
 *   indexLabel: '05',
 *   title: 'Project Title',
 *   subtitle: 'Power BI · SQL',
 *   category: 'Power BI', // 'Power BI' | 'SQL' | 'Excel' | 'Automation'
 *   metricHighlight: 'Short headline metric for the portfolio card',
 *   shortSummary: 'Concise 2-sentence summary shown on the portfolio grid card.',
 *   overviewParagraphs: ['Paragraph 1...', 'Paragraph 2...'],
 *   keyMetrics: [
 *     { label: 'Records Analyzed', value: '10,000', note: 'Clean rows' },
 *   ],
 *   analyticalAreas: [
 *     { title: 'Area 1', description: 'What this page or module covers.' },
 *   ],
 *   keyFindings: ['Finding 1...', 'Finding 2...'],
 *   techTags: ['Power BI', 'SQL', 'DAX'],
 *   image: '/assets/your-cover-screenshot.png',
 *   screenshots: [
 *     { title: 'Page 1', caption: 'Short caption', src: '/assets/page1.png' },
 *   ],
 *   githubUrl: 'https://github.com/Ram10203040/your-repo',
 *   reportPdfUrl: '/assets/your-report.pdf', // Optional
 *   interactiveDashboard: false,             // True only for live POS dashboard
 * },
 */

export type ProjectCategory = 'Power BI' | 'SQL' | 'Excel' | 'Automation';

export interface ProjectMetric {
  label: string;
  value: string;
  note?: string;
}

export interface ProjectSectionArea {
  title: string;
  description: string;
}

export interface ProjectScreenshot {
  title: string;
  caption: string;
  src: string;
}

export interface ProjectEntry {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  featured?: boolean;
  metricHighlight: string;
  shortSummary: string;
  overviewParagraphs: string[];
  objective?: string;
  keyMetrics: ProjectMetric[];
  analyticalAreas: ProjectSectionArea[];
  dimensions?: string[];
  keyFindings: string[];
  techTags: string[];
  /** Cover thumbnail path placed in /public/assets/... */
  image?: string;
  /** Built-in vector dashboard preview used when no static cover image is provided */
  visualType?: 'pos-dashboard' | 'sales-analytics' | 'contact-center-qa' | 'qa-calibration';
  /** Full gallery screenshots rendered on the dedicated Project Detail Page */
  screenshots?: ProjectScreenshot[];
  githubUrl?: string;
  liveUrl?: string;
  reportPdfUrl?: string;
  /** Opens the live embedded interactive 5-page POS Performance Dashboard */
  interactiveDashboard?: boolean;
}

const PROJECTS_UNSORTED: ProjectEntry[] = [
  {
    id: 'pos-performance-dashboard',
    indexLabel: '01',
    title: 'POS Performance Dashboard',
    subtitle: 'Power BI & MySQL · Operational Performance & Premium Collection',
    category: 'Power BI',
    featured: true,
    metricHighlight: '5,986 clean requests · ₹18.52 Cr billed · 5 interactive pages',
    shortSummary:
      'End-to-end SQL-to-Power BI operational report covering Point of Sale service requests, SLA compliance, straight-through processing (STP), rejection drivers, backlog ageing, and premium collections.',
    overviewParagraphs: [
      'The POS Performance Dashboard is an interactive Power BI report for reviewing operational performance across Point of Sale service requests and premium collections over 1 July – 30 September 2026.',
      'The solution follows a complete SQL-to-Power BI workflow: data cleaning and validation in MySQL Workbench (excluding 39 records with duplicates, missing/invalid dates, or missing rejection reasons), analytical SQL views (v_request_clean and v_premium_detail), DAX KPI measures, and a 5-page Power BI report with cross-filtering and prioritized BRD/FRD/FSD recommendations.',
    ],
    objective:
      'Give Operations and Quality leadership a single operational view to diagnose turnaround bottlenecks, quantify digital STP adoption, isolate upfront rejection causes, and segment unpaid premium exposure.',
    keyMetrics: [
      { label: 'Clean Requests', value: '5,986', note: '39 DQ rows excluded' },
      { label: 'STP Rate', value: '27.8%', note: '+10 pts Jul → Sep' },
      { label: 'SLA Breach %', value: '31.6%', note: '1,618 closed breaches' },
      { label: 'Premium Due', value: '₹18.52 Cr', note: '86.3% collection rate' },
    ],
    analyticalAreas: [
      {
        title: 'Overview',
        description:
          'Executive KPI strip, monthly STP % vs. SLA Breach % convergence, request status bifurcation, turnaround time by request type, and STP % across all five submission channels.',
      },
      {
        title: 'Service Quality',
        description:
          'Deep dive into SLA breaches by request type and channel, rejection reason Pareto, pending backlog ageing buckets (>7 days action queue), and Channel × Month STP matrix.',
      },
      {
        title: 'Premium Collection',
        description:
          'Installment timeliness vs. 90% illustrative target gauge, waterfall breakdown (₹ Cr), interactive unpaid decomposition tree, mode × month unpaid heatmap, plan risk bubble chart, and top 10 unpaid in-force policies.',
      },
      {
        title: 'Key Insights & Data Dictionary',
        description:
          'Prioritized 7-point improvement roadmap with proposed success metrics, BRD/FRD/FSD traceability specification, and searchable semantic measure documentation.',
      },
    ],
    keyFindings: [
      'STP improved by nearly 10 percentage points from 23.4% in July to 33.2% in September as digital channels (Portal & Mobile App) achieved ~4x the STP rate of Branch and Distributor.',
      'Revival requests recorded the highest SLA breach rate at 69.3% despite a 7-day SLA window, and hold the largest share of the 20 requests aged beyond 7 days.',
      '"Policy not in force" accounted for 48.1% of all rejections (261 of 543); combining capture errors shows upfront eligibility and document checks can address ~97% of rejections.',
      'Roughly 70% of unpaid premium (₹1.68 Cr of ₹2.39 Cr) sits on lapsed policies, clearly separating lapsed recovery campaigns from in-force retention outreach.',
    ],
    techTags: ['Power BI', 'MySQL', 'DAX', 'SQL Views', 'Power Query', 'Python'],
    image: '/assets/pos/01-overview.png',
    visualType: 'pos-dashboard',
    screenshots: [
      {
        title: '01. Overview',
        caption: 'Executive operational KPIs, monthly STP vs SLA breach trend, status split, and channel STP.',
        src: '/assets/pos/01-overview.png',
      },
      {
        title: '02. Service Quality',
        caption: 'SLA breach breakdown by request type & channel, rejection reasons, backlog ageing, and STP matrix.',
        src: '/assets/pos/02-service-quality.png',
      },
      {
        title: '03. Premium Collection',
        caption: 'Collection rate gauge, ₹ Cr waterfall, decomposition tree, unpaid heatmap, plan risk, and top 10 in-force list.',
        src: '/assets/pos/03-premium-collection.png',
      },
      {
        title: '04. Key Insights & Recommendations',
        caption: 'Headline operational findings, prioritized recommendations table, and BRD/FRD/FSD requirement traceability.',
        src: '/assets/pos/04-key-insights-recommendations.png',
      },
      {
        title: '05. Data Dictionary',
        caption: 'Searchable semantic model measure names, business definitions, unfiltered baselines, and DAX logic.',
        src: '/assets/pos/05-data-dictionary.png',
      },
    ],
    githubUrl: 'https://github.com/Ram10203040',
    reportPdfUrl: '/assets/aistudio/POS_Dashboard_2e88d982.pdf',
    interactiveDashboard: true,
  },
  {
    id: 'sales-customer-product-analytics',
    indexLabel: '02',
    title: 'Sales, Customer & Product Analytics Dashboard',
    subtitle: 'Power BI & PostgreSQL · Transactional Retail Intelligence',
    category: 'SQL',
    metricHighlight: '£8.25M revenue · 17,629 orders · 4,293 customers · ABC classification',
    shortSummary:
      'End-to-end Power BI & PostgreSQL analytics solution analyzing sales performance, repeat customer behavior, product revenue concentration, ABC classification, and semantic model metadata.',
    overviewParagraphs: [
      'This project is an end-to-end Power BI analytics solution built to analyze sales performance, customer behavior, and product performance using transactional retail data (Dec 2010 – Nov 2011).',
      'The solution combines SQL-based data preparation in PostgreSQL, star-schema Power BI data modeling, DAX measures, interactive reporting, ABC product classification, and automated semantic model documentation via INFO.VIEW functions to transform raw transaction data into actionable business insights.',
    ],
    objective:
      'Demonstrate a production-style SQL-to-Power BI semantic model covering executive sales growth, repeat-buyer retention, ABC revenue concentration, and self-documenting model governance.',
    keyMetrics: [
      { label: 'Total Revenue', value: '£8.25M', note: '16.08% MoM growth' },
      { label: 'Total Orders', value: '17,629', note: '£468.23 avg order value' },
      { label: 'Repeat Customer %', value: '64.0%', note: '4,293 active customers' },
      { label: 'A-Class Share', value: '80.0%', note: 'From 21.7% of products' },
    ],
    analyticalAreas: [
      {
        title: 'Executive Overview',
        description:
          'High-level sales, revenue (£8,254,372), order volume (17,629), units sold (4.87M), MoM growth trend, top 10 countries by revenue, and top customers & products.',
      },
      {
        title: 'Customer Analysis',
        description:
          'Customer purchasing behavior including £1,922.75 average revenue per customer, 4 avg orders, 74 avg days between orders, repeat customer % trend, loyalty segments (One-Time, Occasional, Loyal), and top 100 customer performance table.',
      },
      {
        title: 'Product Analysis',
        description:
          'Product revenue performance across 3,652 distinct SKUs, price-band contribution (£1–£3 band generates 48.9% of revenue), volume vs. value comparison, and ABC classification concentration.',
      },
      {
        title: 'Data Dictionary',
        description:
          'Interactive Table Dictionary and Measure Dictionary generated with INFO.VIEW.TABLES() and INFO.VIEW.MEASURES(), complete with category filters, measure search, display folders, and business definitions.',
      },
    ],
    keyFindings: [
      'ABC Concentration: Just 21.7% of products (Class A) generate 80.0% of total revenue (£6.6M), while 53.2% of long-tail Class C products contribute only 5.0% (£0.4M).',
      'Price-Band Concentration: Products priced between £1 and £3 drive £4.04M (48.9%) of total revenue, making it the primary pricing tier.',
      'Customer Retention: 63.9% of customers placed 2+ orders, generating £1,923 average revenue per customer, with Loyal (5+ orders) and Occasional (2–4 orders) buyers representing 64% of the base.',
      'Volume vs. Value Mismatch: Medium Ceramic Top Storage Jar leads units sold (~78K units) while Regency Cakestand 3 Tier leads total revenue (£138K), separating high-velocity items from high-margin anchors.',
    ],
    techTags: ['Power BI', 'PostgreSQL', 'DAX', 'SQL Views', 'ABC Classification', 'Data Modeling'],
    image: '/assets/aistudio/01_Executive_Overview_498051c4.png',
    visualType: 'sales-analytics',
    screenshots: [
      {
        title: '01. Executive Overview',
        caption: 'Sales Performance Summary across £8.25M revenue, 17,629 orders, MoM trends, and country/product rankings.',
        src: '/assets/aistudio/01_Executive_Overview_498051c4.png',
      },
      {
        title: '02. Customer Analysis',
        caption: 'Repeat customer trends (64%), order frequency scatter, loyalty segments, and top 100 customer revenue table.',
        src: '/assets/aistudio/02_Customer_Analysis_034a1345.png',
      },
      {
        title: '03. Product Analysis',
        caption: '3,652 products sold, revenue by price band (£1–£3 leads at 48.9%), ABC classification, and key actions.',
        src: '/assets/aistudio/03_Product_Analysis_b023426c.png',
      },
      {
        title: '04. Data Dictionary',
        caption: 'Semantic model Table Dictionary & Measure Dictionary powered by INFO.VIEW metadata functions.',
        src: '/assets/aistudio/04_Data_Dictionary_f252ce18.png',
      },
    ],
    githubUrl: 'https://github.com/Ram10203040/powerbi-sales-analytics',
  },
  {
    id: 'qa-calibration-dashboard',
    indexLabel: '03',
    title: 'QA Calibration Dashboard',
    subtitle: 'Microsoft Excel · BPO Quality Alignment & Variance Governance',
    category: 'Excel',
    metricHighlight: '215 scoring records · 6 sessions · 6 reviewers · 6 QA attributes',
    shortSummary:
      'BPO Quality Assurance calibration framework comparing multi-team reviewer scores against a Master Score benchmark to pinpoint scoring variance and guide targeted alignment plans.',
    overviewParagraphs: [
      'This project analyzes a BPO Quality Assurance (QA) calibration process where multiple teams and functions supporting Operations independently assess the same customer interactions against a common quality rubric.',
      'The reviewers’ scores are compared with a Master Score — the agreed benchmark quality standard — to identify where interpretation or scoring gaps exist across QA Leads, Trainers, Operations Leads, and SMEs.',
      'The purpose is not simply to rank individuals. It is to provide a shared view of quality-standard alignment across support functions, surface rubric ambiguities, and enable focused calibration action plans across 215 scoring records covering 6 calibration sessions, 6 reviewers, and 6 QA attributes.',
    ],
    objective:
      'Demonstrate how operational QA calibration data can be converted into a practical alignment framework in Excel that helps QA, Training, Operations, and SMEs score from the exact same quality standard.',
    keyMetrics: [
      { label: 'Scoring Records', value: '215', note: '6 sessions · 6 reviewers' },
      { label: 'Overall Alignment', value: '51%', note: 'Target benchmark: 95%' },
      { label: 'Overall Variance', value: '13%', note: 'Target threshold: ≤5%' },
      { label: 'Lowest Variance', value: '5%', note: 'SME (Amit) on target' },
    ],
    analyticalAreas: [
      {
        title: 'Executive Calibration Dashboard',
        description:
          'Interactive KPI scorecards (Overall Alignment, Overall Variance, Highest & Lowest Variance participants), Weekly Alignment Trend (Aug–Oct 2026), Variance by Participants vs. ≤5% target, Alignment by Attribute, and interactive Attribute, Reviewer, and Session Date slicers.',
      },
      {
        title: 'Participant × Attribute Variance Heatmap',
        description:
          'Conditional color-coded matrix mapping all 6 reviewers (Trainer Rohit, Ops Lead Vikram, QA Lead Sneha, Trainer Ananya, Ops Lead Meera, SME Amit) across all 6 QA attributes to pinpoint exact coaching hotspots.',
      },
      {
        title: 'Attribute-Level Variance Diagnostics',
        description:
          'Ranked horizontal variance chart highlighting rubric areas with the widest scoring disagreement — led by Greeting & Verification (22%), Empathy & Tone (15%), and Ownership & Effort (15%).',
      },
      {
        title: 'Structured Workbook Architecture',
        description:
          'Clean separation across raw_data, pivot tables, Dashboard, and Heatmap tabs in Calib Report.xlsx for repeatable weekly calibration reporting.',
      },
    ],
    keyFindings: [
      'Overall alignment stands at 51% (against a 95% target) with 13% average variance (vs. ≤5% threshold), signaling substantial cross-functional interpretation gaps.',
      'SME (Amit) met the ≤5% variance benchmark (5%), whereas Trainer (Rohit) showed the highest overall variance (24%), peaking at 42% on Empathy & Tone.',
      'Resolution Accuracy achieved the highest attribute alignment (75%), while Empathy & Tone (31%) and Process Adherence (33%) require tightened rubric definitions and anchor examples.',
      'Greeting & Verification exhibited the largest attribute variance (22%), highlighting an immediate quick-win target for standardized verification checklists.',
    ],
    techTags: ['Microsoft Excel', 'Pivot Tables', 'Conditional Heatmaps', 'Slicers', 'QA Calibration'],
    image: '/assets/aistudio/01-executive-dashboard_75d575d8.png',
    visualType: 'qa-calibration',
    screenshots: [
      {
        title: '01. Executive Calibration Dashboard',
        caption: 'Alignment & variance KPI cards, weekly trend, participant variance vs ≤5% target, attribute alignment, and interactive slicers.',
        src: '/assets/aistudio/01-executive-dashboard_75d575d8.png',
      },
      {
        title: '02. Variance Heatmap & Attribute Breakdown',
        caption: 'Reviewer × QA Attribute variance heatmap exposing specific rubric gaps and attribute-level variance ranking.',
        src: '/assets/aistudio/02-variance-heatmap_342ff9fe.png',
      },
    ],
    githubUrl: 'https://github.com/Ram10203040/BPO-QA-Calibration-Dashboard',
  },
  {
    id: 'enterprise-contact-center-qa',
    indexLabel: '04',
    title: 'Enterprise Contact Center Quality Analytics',
    subtitle: 'Power BI · Multi-Dimensional Contact Center QA Decision Support',
    category: 'Power BI',
    metricHighlight: '88.7% QA score · 969 audits · 8.8% fatal rate · 79.4% vital-few Pareto',
    shortSummary:
      'Power BI decision-support solution transforming 969 contact center QA audits into prioritized insights across LOBs, Team Leaders, Agents, Channels, Quarterly trends, and Pareto failure drivers.',
    overviewParagraphs: [
      'The Enterprise Contact Center Quality Analytics Dashboard is a 4-page Power BI analytics solution designed to transform contact center QA audit data into actionable insights for Quality, Operations, Training, and Process Excellence teams.',
      'Instead of stopping at a single headline QA score (88.7% vs. 90% target), the dashboard answers the operational question that matters most: which teams, agents, parameters, and failure drivers are shaping quality performance — and where should coaching and process-improvement efforts be prioritized?',
      'Built across 969 audits spanning Q1-2025 to Q2-2026, the report combines executive scorecards, LOB/channel/parameter diagnostics, quarterly agent & team-lead improvement matrices, and an 80/20 Pareto root-cause view using Power BI, DAX, and relational data modeling.',
    ],
    objective:
      'Move contact center quality reporting beyond static scorecards to root-cause prioritization across fatal vs. non-fatal failures, auditor consistency, channel gaps, quarterly trajectories, and vital-few defect drivers.',
    keyMetrics: [
      { label: 'QA Score %', value: '88.7%', note: '1.3 pts below 90% target' },
      { label: 'Total Audit Count', value: '969', note: '30 agents below target' },
      { label: 'Fatal Rate %', value: '8.8%', note: '85 fatals · 5% threshold' },
      { label: 'Vital-Few Defects', value: '79.4%', note: 'Top 6 QA parameters' },
    ],
    analyticalAreas: [
      {
        title: 'Summary — Contact Center QA Score Card',
        description:
          'Executive KPI strip (88.7% QA Score, 969 audits, 8.8% fatal rate, 30 agents below target), Jan-25 to May-26 monthly QA trend vs. 90% target, Top 10 Agents by Fatal Rate, Top 5 Coaching Opportunity Areas, and Bottom 5 Agents table with LOB, Channel, and Month slicers.',
      },
      {
        title: 'QA Scores By Team & Category',
        description:
          'Highlights bottom-performing team (Customer Care at 87.0% with 40 fatals / 10.2%), 85 total fatal count, top improvement area (Documentation / Notes Accuracy at 82.5%), QA Score by LOB, Parameter category defect & fatal breakdown, and Channel comparison (Email 89.9%, Call 88.8%, Chat 87.6%).',
      },
      {
        title: 'Quarterly QA Score Tracking',
        description:
          'Q1-2025 to Q2-2026 heat-colored score matrices by Agent (led by Aryan Bose at 99.9%) and Team Lead (Karan Mehta 91.0%, Sneha Reddy 90.5%, Ananya Iyer 88.6%, Priya Sharma 87.0%), paired with Top 5 Agents by QoQ Improvement and Year, Team, Channel, and Auditor filters.',
      },
      {
        title: 'Pareto Analysis — Top Fail Drivers',
        description:
          '80/20 Pareto chart isolating the Vital Few (6 parameters driving 79.4% of defects) alongside structured root-cause & action recommendations separating Soft Skills & Process (~48.2% of defects) from Knowledge & Policy (~31.2% of defects).',
      },
    ],
    dimensions: [
      'Teams / LOBs',
      'Agents',
      'Team Leaders',
      'Channels',
      'QA Auditors',
      'QA Parameters',
      'Parameter Categories',
      'Time Periods',
      'Fatal & Non-Fatal Failures',
      'Quarterly Performance',
      'Parameter-Level Defect Drivers',
    ],
    keyFindings: [
      'Overall QA stands at 88.7% across 969 audits (1.3 pts below the 90% goal), while the 8.8% fatal rate (85 fatals) runs 3.8 pts above the 5% threshold with 30 agents below target.',
      'Customer Care is the lowest-scoring LOB at 87.0% (40 fatals, 10.2% fatal rate), whereas Order Management (91.0%) and Technical Support (90.5%) beat the 90% benchmark; by channel, Chat trails at 87.6% behind Call (88.8%) and Email (89.9%).',
      'Pareto analysis pinpoints 6 Vital-Few parameters causing 79.4% of all defects: Soft Skills & Process (~48.2% — Closing, Greeting, Active Listening, Documentation/Notes Accuracy at 82.5%) require 1-on-1 coaching, while Knowledge & Policy (~31.2% — Issue Resolution 83.2%, Policy Knowledge 83.6%) require product refresher training and updated floor cheatsheets.',
      'Quarterly tracking (Q1-2025 – Q2-2026) balances accountability with coaching wins, surfacing both consistent top performers (Aryan Bose at 99.9%) and fastest QoQ improvers like Dev Das (+4.8% QoQ) and Aadhya Das (+3.5% QoQ).',
    ],
    techTags: ['Power BI', 'DAX', 'Data Modeling', 'Pareto Analysis', 'QA Governance', 'RCA'],
    image: '/assets/aistudio/Summary_aa2af089.png',
    visualType: 'contact-center-qa',
    screenshots: [
      {
        title: '01. Summary',
        caption:
          'Contact Center QA Score Card: 88.7% QA score, 969 audits, 8.8% fatal rate, monthly trend vs 90% target, top 10 fatal-rate agents, and top 5 coaching opportunity areas.',
        src: '/assets/aistudio/Summary_aa2af089.png',
      },
      {
        title: '02. QA Scores By Team & Category',
        caption:
          'LOB, parameter category, and channel drill-down exposing Customer Care (87.0%), 85 fatals, Documentation / Notes Accuracy (82.5%), and Chat (87.6%) as priority focus areas.',
        src: '/assets/aistudio/QA_Scores_By_Team_Category_fcdca4c6.png',
      },
      {
        title: '03. Quarterly QA Score',
        caption:
          'Q1-2025 to Q2-2026 quarterly score matrices by Agent and Team Lead alongside the Top 5 Agents with strongest quarter-over-quarter improvement.',
        src: '/assets/aistudio/Quarterly_QA_Score_694829d0.png',
      },
      {
        title: '04. Pareto Analysis',
        caption:
          'Vital-Few Pareto chart showing 6 parameters generating 79.4% of defects, paired with Soft Skills & Process (~48.2%) and Knowledge & Policy (~31.2%) coaching action plans.',
        src: '/assets/aistudio/Pareto_Analysis_98efb1f3.png',
      },
    ],
    githubUrl: 'https://github.com/Ram10203040/Contact-Center-QA-Dashboard-Power-BI',
  },
];
// Controls the display order of projects throughout the portfolio.
const PROJECT_ORDER = [
  'enterprise-contact-center-qa',
  'pos-performance-dashboard',
  'sales-customer-product-analytics',
  'qa-calibration-dashboard',
];

const getProjectRank = (id: string): number => {
  const index = PROJECT_ORDER.indexOf(id);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

export const PROJECTS: ProjectEntry[] = [...PROJECTS_UNSORTED].sort(
  (a, b) => getProjectRank(a.id) - getProjectRank(b.id)
);

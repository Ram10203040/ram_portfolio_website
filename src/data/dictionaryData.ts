import { DashboardDataset, MeasureDefinition } from './types';
import { computePremiumKpis, computeRequestKpis } from './dataEngine';

export interface RecommendationItem {
  priority: number;
  area: 'Rejections' | 'Digital STP' | 'SLA & Backlog' | 'Premium Retention';
  recommendation: string;
  successMetric: string;
}

export const RECOMMENDATIONS: RecommendationItem[] = [
  {
    priority: 1,
    area: 'Rejections',
    recommendation: 'Add eligibility and policy-status checks at request capture',
    successMetric: 'Rejection % down from 9.1%',
  },
  {
    priority: 2,
    area: 'Rejections',
    recommendation: 'Add a document checklist with automatic validation',
    successMetric: 'Capture-related rejections down by half',
  },
  {
    priority: 3,
    area: 'Digital STP',
    recommendation: 'Move Branch and Distributor submissions to digital capture',
    successMetric: 'STP above 40% in these channels',
  },
  {
    priority: 4,
    area: 'SLA & Backlog',
    recommendation: 'Redesign the Revival process with a priority queue',
    successMetric: 'SLA breach below 40%',
  },
  {
    priority: 5,
    area: 'Premium Retention',
    recommendation: 'Run retention outreach on in-force policies with unpaid premium',
    successMetric: 'Unpaid share on in-force policies below 3%',
  },
  {
    priority: 6,
    area: 'SLA & Backlog',
    recommendation: 'Set up a daily ageing report for pending requests over 7 days',
    successMetric: 'Zero requests over 7 days',
  },
  {
    priority: 7,
    area: 'SLA & Backlog',
    recommendation:
      'Confirm SLA targets, then automate or reset Premium Mode Change, Nominee Change and Bank Mandate Update',
    successMetric: 'SLA breach below 25%',
  },
];

export interface RequirementSpecItem {
  level: 'BRD' | 'FRD' | 'FSD';
  title: string;
  requirement: string;
}

export const REQUIREMENT_SPECS: RequirementSpecItem[] = [
  {
    level: 'BRD',
    title: 'Business Requirement',
    requirement: 'Reduce rejections caused by ineligible requests.',
  },
  {
    level: 'FRD',
    title: 'Functional Requirement',
    requirement:
      'The system shall check policy status and request eligibility when a POS request is captured, and block ineligible requests.',
  },
  {
    level: 'FSD',
    title: 'Functional Specification',
    requirement:
      "If policy status is not 'In Force' (or not 'Lapsed' for Revival), show the message 'This request cannot be processed for the current policy status' and do not create the request.",
  },
];

export function buildMeasureDictionary(dataset: DashboardDataset): MeasureDefinition[] {
  const req = computeRequestKpis(dataset.cleanRequests);
  const prem = computePremiumKpis(dataset.premiumDetails);

  return [
    {
      name: 'Total Requests',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Count of requests in the current filter context, from the clean request view (39 data-quality rows excluded).',
      daxFormula: "COUNTROWS('v_request_clean')",
      unfilteredValue: req.totalRequests.toLocaleString('en-US'),
    },
    {
      name: 'Pending Requests',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description: 'Count of requests with status Pending, as of 30 Sep 2026.',
      daxFormula:
        "CALCULATE(COUNTROWS('v_request_clean'), 'v_request_clean'[status] = \"Pending\")",
      unfilteredValue: req.pendingRequests.toLocaleString('en-US'),
    },
    {
      name: 'STP %',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Share of clean requests processed straight-through without manual touch (stp_flag = "Y") divided by all clean requests.',
      daxFormula:
        "DIVIDE(CALCULATE(COUNTROWS('v_request_clean'), 'v_request_clean'[stp_flag] = \"Y\"), [Total Requests])",
      unfilteredValue: `${req.stpPct.toFixed(1)}%`,
    },
    {
      name: 'Rejection %',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description: 'Share of clean requests ending with status Rejected divided by all clean requests.',
      daxFormula: 'DIVIDE([Rejections], [Total Requests])',
      unfilteredValue: `${req.rejectionPct.toFixed(1)}%`,
    },
    {
      name: 'Avg TAT Days',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Average turnaround time in calendar days from received to closed. Uses tat_days, which exists only for Closed requests, so Pending and Rejected requests are excluded.',
      daxFormula: "AVERAGE('v_request_clean'[tat_days])",
      unfilteredValue: `${req.avgTatDays.toFixed(1)} days`,
    },
    {
      name: 'SLA Breach %',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Average of the sla_breach indicator across evaluated closed requests; blank values for Pending and Rejected requests are ignored.',
      daxFormula: "AVERAGE('v_request_clean'[sla_breach])",
      unfilteredValue: `${req.slaBreachPct.toFixed(1)}%`,
    },
    {
      name: 'SLA Breaches',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Sum of the sla_breach flag: closed requests whose turnaround time exceeded their SLA target (3 days for simple requests; 7 days for Policy Loan, Surrender, and Revival).',
      daxFormula: "SUM('v_request_clean'[sla_breach])",
      unfilteredValue: req.slaBreaches.toLocaleString('en-US'),
    },
    {
      name: 'Pending > 7 days',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Count of pending requests whose age_days relative to 30 Sep 2026 exceeds 7 calendar days.',
      daxFormula:
        "CALCULATE(COUNTROWS('v_request_clean'), 'v_request_clean'[status] = \"Pending\", 'v_request_clean'[age_days] > 7)",
      unfilteredValue: req.pendingOver7Days.toLocaleString('en-US'),
    },
    {
      name: 'Rejections',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description: 'Count of requests with status Rejected.',
      daxFormula:
        "CALCULATE(COUNTROWS('v_request_clean'), 'v_request_clean'[status] = \"Rejected\")",
      unfilteredValue: req.rejectedRequests.toLocaleString('en-US'),
    },
    {
      name: 'Top Rejection Share',
      category: 'Requests & SLA',
      sourceView: 'v_request_clean',
      description:
        'Requests with rejection reason "Policy not in force" divided by all rejected requests. Fixed reason-specific measure.',
      daxFormula:
        "DIVIDE(CALCULATE(COUNTROWS('v_request_clean'), 'v_request_clean'[reject_reason] = \"Policy not in force\"), [Rejections])",
      unfilteredValue: `${req.topRejectionSharePct.toFixed(1)}%`,
    },
    {
      name: 'Installments Due',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        'Count of premium installments that fell due in the period, paid or not (the billed base).',
      daxFormula: "COUNTROWS('v_premium_detail')",
      unfilteredValue: prem.installmentsDue.toLocaleString('en-US'),
    },
    {
      name: 'Premium Due Amount',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        'Sum of billed premium installment amounts divided by 10,000,000 for display in crore rupees.',
      daxFormula: "DIVIDE(SUM('v_premium_detail'[amount]), 10000000)",
      unfilteredValue: `₹${prem.premiumDueCr.toFixed(2)} Cr`,
    },
    {
      name: 'Paid On Time',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        'Count of installments with payment_status Paid on time (paid on or before the due date).',
      daxFormula:
        "CALCULATE([Installments Due], 'v_premium_detail'[payment_status] = \"Paid on time\")",
      unfilteredValue: prem.paidOnTimeCount.toLocaleString('en-US'),
    },
    {
      name: 'Paid On Time %',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description: 'Paid-on-time installments divided by all installments due.',
      daxFormula: 'DIVIDE([Paid On Time], [Installments Due])',
      unfilteredValue: `${prem.paidOnTimePct.toFixed(1)}%`,
    },
    {
      name: 'Unpaid Installments',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        'Count of installments with payment_status Unpaid (no payment recorded by 30 Sep 2026).',
      daxFormula:
        "CALCULATE(COUNTROWS('v_premium_detail'), 'v_premium_detail'[payment_status] = \"Unpaid\")",
      unfilteredValue: prem.unpaidCount.toLocaleString('en-US'),
    },
    {
      name: 'Unpaid %',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description: 'Unpaid installments divided by all installments due.',
      daxFormula: 'DIVIDE([Unpaid Installments], [Installments Due])',
      unfilteredValue: `${prem.unpaidPct.toFixed(1)}%`,
    },
    {
      name: 'Unpaid Amount',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        'Sum of amounts for unpaid installments divided by 10,000,000 for display in crore rupees.',
      daxFormula:
        "DIVIDE(CALCULATE(SUM('v_premium_detail'[amount]), 'v_premium_detail'[payment_status] = \"Unpaid\"), 10000000)",
      unfilteredValue: `₹${prem.unpaidCr.toFixed(2)} Cr`,
    },
    {
      name: 'Collection Rate',
      category: 'Premium Collection',
      sourceView: 'v_premium_detail',
      description:
        '1 - Unpaid %. Represents the share of due installments not classified as unpaid (paid on time + paid late), distinct from Paid On Time %.',
      daxFormula: '1 - [Unpaid %]',
      unfilteredValue: `${prem.collectionRatePct.toFixed(1)}%`,
    },
    {
      name: 'Collection Target',
      category: 'Premium Collection',
      sourceView: 'Constant',
      description:
        'Illustrative 90% gauge benchmark used in the Collection Rate visual; not a verified company target.',
      daxFormula: '0.90',
      unfilteredValue: '90.0%',
    },
  ];
}

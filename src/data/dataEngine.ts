import {
  AgeBucket,
  CustomerRow,
  DashboardDataset,
  DqIssueType,
  PaymentStatus,
  PolicyRow,
  PremiumDetailRow,
  PremiumFilters,
  RawPosRequestRow,
  RawPremiumPaymentRow,
  RequestDetailRow,
  RequestFilters,
} from './types';

const AS_OF_DATE_MS = Date.UTC(2026, 8, 30); // 2026-09-30
const MS_PER_DAY = 86_400_000;

function parseDateUtcMs(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function diffDays(laterDate: string, earlierDate: string): number {
  return Math.round((parseDateUtcMs(laterDate) - parseDateUtcMs(earlierDate)) / MS_PER_DAY);
}

function diffDaysFromAsOf(earlierDate: string): number {
  return Math.round((AS_OF_DATE_MS - parseDateUtcMs(earlierDate)) / MS_PER_DAY);
}

function parseCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    // All CSVs in this dataset have clean comma-separated values without embedded newlines
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    fields.push(current.trim());
    rows.push(fields);
  }
  return rows;
}

function nullable(val: string | undefined): string | null {
  if (!val || val === '' || val.toUpperCase() === 'NULL') return null;
  return val;
}

export async function loadDashboardDataset(): Promise<DashboardDataset> {
  const [custText, polText, reqText, payText] = await Promise.all([
    fetch('/data/customer.csv').then((r) => {
      if (!r.ok) throw new Error(`Failed to load customer.csv (${r.status})`);
      return r.text();
    }),
    fetch('/data/policy.csv').then((r) => {
      if (!r.ok) throw new Error(`Failed to load policy.csv (${r.status})`);
      return r.text();
    }),
    fetch('/data/pos_request.csv').then((r) => {
      if (!r.ok) throw new Error(`Failed to load pos_request.csv (${r.status})`);
      return r.text();
    }),
    fetch('/data/premium_payment.csv').then((r) => {
      if (!r.ok) throw new Error(`Failed to load premium_payment.csv (${r.status})`);
      return r.text();
    }),
  ]);

  // 1. Parse customers
  const customerMap = new Map<number, CustomerRow>();
  const custRows = parseCsvLines(custText);
  for (let i = 1; i < custRows.length; i++) {
    const r = custRows[i];
    if (r.length < 5) continue;
    const customer_id = Number(r[0]);
    customerMap.set(customer_id, {
      customer_id,
      name: r[1],
      dob: r[2],
      city: r[3],
      state: r[4],
    });
  }

  // 2. Parse policies
  const policyMap = new Map<string, PolicyRow>();
  const polRows = parseCsvLines(polText);
  for (let i = 1; i < polRows.length; i++) {
    const r = polRows[i];
    if (r.length < 8) continue;
    policyMap.set(r[0], {
      policy_no: r[0],
      customer_id: Number(r[1]),
      plan_code: r[2],
      status: r[3],
      issue_date: r[4],
      sum_assured: Number(r[5]),
      premium: Number(r[6]),
      premium_mode: r[7],
    });
  }

  // 3. Parse POS requests & compute ROW_NUMBER() OVER (PARTITION BY policy_no, request_type, received_date ORDER BY request_id)
  const rawRequests: RawPosRequestRow[] = [];
  const reqRows = parseCsvLines(reqText);
  for (let i = 1; i < reqRows.length; i++) {
    const r = reqRows[i];
    if (r.length < 8) continue;
    rawRequests.push({
      request_id: Number(r[0]),
      policy_no: r[1],
      request_type: r[2],
      channel: r[3],
      received_date: r[4],
      closed_date: nullable(r[5]),
      status: r[6],
      stp_flag: r[7] === 'Y' ? 'Y' : 'N',
      reject_reason: nullable(r[8]),
    });
  }

  rawRequests.sort((a, b) => a.request_id - b.request_id);

  const dupCounter = new Map<string, number>();
  const allRequests: RequestDetailRow[] = [];
  const cleanRequests: RequestDetailRow[] = [];
  const excludedRequests: RequestDetailRow[] = [];
  const dqCountMap = new Map<DqIssueType, number>();

  for (const r of rawRequests) {
    const policy = policyMap.get(r.policy_no);
    if (!policy) continue;
    const customer = customerMap.get(policy.customer_id);
    if (!customer) continue;

    const dupKey = `${r.policy_no}|${r.request_type}|${r.received_date}`;
    const dup_rank = (dupCounter.get(dupKey) ?? 0) + 1;
    dupCounter.set(dupKey, dup_rank);

    const received_month = r.received_date.slice(0, 7);
    const sla_days =
      r.request_type === 'Policy Loan' ||
      r.request_type === 'Surrender' ||
      r.request_type === 'Revival'
        ? 7
        : 3;

    const tat_days =
      r.status === 'Closed' && r.closed_date && r.closed_date >= r.received_date
        ? diffDays(r.closed_date, r.received_date)
        : null;

    const age_days =
      r.status === 'Pending' ? diffDaysFromAsOf(r.received_date) : null;

    const sla_breach: 0 | 1 | null =
      tat_days === null ? null : tat_days > sla_days ? 1 : 0;

    let age_bucket: AgeBucket | null = null;
    if (r.status === 'Pending' && age_days !== null) {
      if (age_days <= 3) age_bucket = '0-3 days';
      else if (age_days <= 7) age_bucket = '4-7 days';
      else age_bucket = '>7 days';
    }

    let dq_issue: DqIssueType | null = null;
    if (dup_rank > 1) dq_issue = 'Duplicate';
    else if (r.status === 'Closed' && !r.closed_date) dq_issue = 'Missing closed date';
    else if (r.closed_date && r.closed_date < r.received_date) dq_issue = 'Closed before received';
    else if (r.status === 'Rejected' && !r.reject_reason) dq_issue = 'Missing reject reason';

    const detail: RequestDetailRow = {
      ...r,
      dup_rank,
      received_month,
      sla_days,
      tat_days,
      age_days,
      sla_breach,
      age_bucket,
      dq_issue,
      plan_code: policy.plan_code,
      policy_status: policy.status,
      premium_mode: policy.premium_mode,
      customer_id: customer.customer_id,
      city: customer.city,
      state: customer.state,
    };

    allRequests.push(detail);
    if (dq_issue === null) {
      cleanRequests.push(detail);
    } else {
      excludedRequests.push(detail);
      dqCountMap.set(dq_issue, (dqCountMap.get(dq_issue) ?? 0) + 1);
    }
  }

  // 4. Parse premium payments & build v_premium_detail
  const premiumDetails: PremiumDetailRow[] = [];
  const payRows = parseCsvLines(payText);
  for (let i = 1; i < payRows.length; i++) {
    const r = payRows[i];
    if (r.length < 5) continue;
    const raw: RawPremiumPaymentRow = {
      payment_id: Number(r[0]),
      policy_no: r[1],
      due_date: r[2],
      paid_date: nullable(r[3]),
      amount: Number(r[4]),
    };
    const policy = policyMap.get(raw.policy_no);
    if (!policy) continue;

    let payment_status: PaymentStatus;
    let days_late: number | null = null;
    if (!raw.paid_date) {
      payment_status = 'Unpaid';
    } else if (raw.paid_date > raw.due_date) {
      payment_status = 'Paid late';
      days_late = diffDays(raw.paid_date, raw.due_date);
    } else {
      payment_status = 'Paid on time';
    }

    premiumDetails.push({
      ...raw,
      due_month: raw.due_date.slice(0, 7),
      policy_status: policy.status,
      plan_code: policy.plan_code,
      premium_mode: policy.premium_mode,
      payment_status,
      days_late,
    });
  }

  const dqSummary = Array.from(dqCountMap.entries())
    .map(([issue, count]) => ({ issue, count }))
    .sort((a, b) => b.count - a.count);

  const uniqueSorted = (vals: string[]) => Array.from(new Set(vals)).sort();

  return {
    allRequests,
    cleanRequests,
    excludedRequests,
    premiumDetails,
    dqSummary,
    options: {
      months: uniqueSorted(cleanRequests.map((r) => r.received_month)),
      channels: uniqueSorted(cleanRequests.map((r) => r.channel)),
      requestTypes: uniqueSorted(cleanRequests.map((r) => r.request_type)),
      dueMonths: uniqueSorted(premiumDetails.map((p) => p.due_month)),
      planCodes: uniqueSorted(premiumDetails.map((p) => p.plan_code)),
      premiumModes: uniqueSorted(premiumDetails.map((p) => p.premium_mode)),
      policyStatuses: uniqueSorted(premiumDetails.map((p) => p.policy_status)),
    },
  };
}

export function filterRequests(
  rows: RequestDetailRow[],
  filters: RequestFilters
): RequestDetailRow[] {
  return rows.filter((r) => {
    if (filters.month !== 'All' && r.received_month !== filters.month) return false;
    if (filters.channel !== 'All' && r.channel !== filters.channel) return false;
    if (filters.requestType !== 'All' && r.request_type !== filters.requestType) return false;
    return true;
  });
}

export function filterPremiums(
  rows: PremiumDetailRow[],
  filters: PremiumFilters
): PremiumDetailRow[] {
  return rows.filter((p) => {
    if (filters.dueMonth !== 'All' && p.due_month !== filters.dueMonth) return false;
    if (filters.planCode !== 'All' && p.plan_code !== filters.planCode) return false;
    if (filters.premiumMode !== 'All' && p.premium_mode !== filters.premiumMode) return false;
    if (filters.policyStatus !== 'All' && p.policy_status !== filters.policyStatus) return false;
    return true;
  });
}

export interface RequestKpis {
  totalRequests: number;
  closedRequests: number;
  pendingRequests: number;
  rejectedRequests: number;
  slaBreaches: number;
  slaEvaluatedCount: number;
  slaBreachPct: number;
  stpCount: number;
  stpPct: number;
  rejectionPct: number;
  avgTatDays: number;
  pendingOver7Days: number;
  policyNotInForceRejections: number;
  topRejectionSharePct: number;
}

export function computeRequestKpis(rows: RequestDetailRow[]): RequestKpis {
  const totalRequests = rows.length;
  let closedRequests = 0;
  let pendingRequests = 0;
  let rejectedRequests = 0;
  let slaBreaches = 0;
  let slaEvaluatedCount = 0;
  let stpCount = 0;
  let tatSum = 0;
  let tatCount = 0;
  let pendingOver7Days = 0;
  let policyNotInForceRejections = 0;

  for (const r of rows) {
    if (r.status === 'Closed') closedRequests++;
    else if (r.status === 'Pending') {
      pendingRequests++;
      if (r.age_days !== null && r.age_days > 7) pendingOver7Days++;
    } else if (r.status === 'Rejected') {
      rejectedRequests++;
      if (r.reject_reason === 'Policy not in force') policyNotInForceRejections++;
    }

    if (r.stp_flag === 'Y') stpCount++;

    if (r.tat_days !== null) {
      tatSum += r.tat_days;
      tatCount++;
    }

    if (r.sla_breach !== null) {
      slaEvaluatedCount++;
      slaBreaches += r.sla_breach;
    }
  }

  return {
    totalRequests,
    closedRequests,
    pendingRequests,
    rejectedRequests,
    slaBreaches,
    slaEvaluatedCount,
    slaBreachPct: slaEvaluatedCount > 0 ? (slaBreaches / slaEvaluatedCount) * 100 : 0,
    stpCount,
    stpPct: totalRequests > 0 ? (stpCount / totalRequests) * 100 : 0,
    rejectionPct: totalRequests > 0 ? (rejectedRequests / totalRequests) * 100 : 0,
    avgTatDays: tatCount > 0 ? tatSum / tatCount : 0,
    pendingOver7Days,
    policyNotInForceRejections,
    topRejectionSharePct:
      rejectedRequests > 0 ? (policyNotInForceRejections / rejectedRequests) * 100 : 0,
  };
}

export interface PremiumKpis {
  installmentsDue: number;
  premiumDueCr: number;
  paidOnTimeCount: number;
  paidOnTimePct: number;
  paidOnTimeCr: number;
  paidLateCount: number;
  paidLateCr: number;
  unpaidCount: number;
  unpaidPct: number;
  unpaidCr: number;
  collectionRatePct: number;
  collectionTargetPct: number;
}

export function computePremiumKpis(rows: PremiumDetailRow[]): PremiumKpis {
  const installmentsDue = rows.length;
  let totalAmt = 0;
  let paidOnTimeCount = 0;
  let paidOnTimeAmt = 0;
  let paidLateCount = 0;
  let paidLateAmt = 0;
  let unpaidCount = 0;
  let unpaidAmt = 0;

  for (const p of rows) {
    totalAmt += p.amount;
    if (p.payment_status === 'Paid on time') {
      paidOnTimeCount++;
      paidOnTimeAmt += p.amount;
    } else if (p.payment_status === 'Paid late') {
      paidLateCount++;
      paidLateAmt += p.amount;
    } else {
      unpaidCount++;
      unpaidAmt += p.amount;
    }
  }

  const unpaidPct = installmentsDue > 0 ? (unpaidCount / installmentsDue) * 100 : 0;

  return {
    installmentsDue,
    premiumDueCr: totalAmt / 10_000_000,
    paidOnTimeCount,
    paidOnTimePct: installmentsDue > 0 ? (paidOnTimeCount / installmentsDue) * 100 : 0,
    paidOnTimeCr: paidOnTimeAmt / 10_000_000,
    paidLateCount,
    paidLateCr: paidLateAmt / 10_000_000,
    unpaidCount,
    unpaidPct,
    unpaidCr: unpaidAmt / 10_000_000,
    collectionRatePct: installmentsDue > 0 ? 100 - unpaidPct : 0,
    collectionTargetPct: 90,
  };
}

export function formatMonthShort(ym: string): string {
  const [year, month] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(month) - 1;
  if (idx < 0 || idx > 11) return ym;
  return `${names[idx]}-${year.slice(2)}`;
}

export function formatDateDdMmmYy(iso: string): string {
  const [year, month, day] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(month) - 1;
  if (idx < 0 || idx > 11) return iso;
  return `${day}-${names[idx]}-${year.slice(2)}`;
}

export function formatIndianNumber(val: number, decimals = 0): string {
  return val.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number | null)[][]): void {
  const escape = (v: string | number | null) => {
    if (v === null || v === undefined) return '';
    const str = String(v);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type PageId =
  | 'overview'
  | 'service-quality'
  | 'premium-collection'
  | 'insights'
  | 'data-dictionary';

export interface CustomerRow {
  customer_id: number;
  name: string;
  dob: string;
  city: string;
  state: string;
}

export interface PolicyRow {
  policy_no: string;
  customer_id: number;
  plan_code: string;
  status: string;
  issue_date: string;
  sum_assured: number;
  premium: number;
  premium_mode: string;
}

export interface RawPosRequestRow {
  request_id: number;
  policy_no: string;
  request_type: string;
  channel: string;
  received_date: string;
  closed_date: string | null;
  status: string;
  stp_flag: 'Y' | 'N';
  reject_reason: string | null;
}

export interface RawPremiumPaymentRow {
  payment_id: number;
  policy_no: string;
  due_date: string;
  paid_date: string | null;
  amount: number;
}

export type DqIssueType =
  | 'Duplicate'
  | 'Missing closed date'
  | 'Closed before received'
  | 'Missing reject reason';

export type AgeBucket = '0-3 days' | '4-7 days' | '>7 days';

export interface RequestDetailRow extends RawPosRequestRow {
  dup_rank: number;
  received_month: string;
  sla_days: number;
  tat_days: number | null;
  age_days: number | null;
  sla_breach: 0 | 1 | null;
  age_bucket: AgeBucket | null;
  dq_issue: DqIssueType | null;
  plan_code: string;
  policy_status: string;
  premium_mode: string;
  customer_id: number;
  city: string;
  state: string;
}

export type PaymentStatus = 'Paid on time' | 'Paid late' | 'Unpaid';

export interface PremiumDetailRow extends RawPremiumPaymentRow {
  due_month: string;
  policy_status: string;
  plan_code: string;
  premium_mode: string;
  payment_status: PaymentStatus;
  days_late: number | null;
}

export interface RequestFilters {
  month: string;
  channel: string;
  requestType: string;
}

export interface PremiumFilters {
  dueMonth: string;
  planCode: string;
  premiumMode: string;
  policyStatus: string;
}

export interface DashboardDataset {
  allRequests: RequestDetailRow[];
  cleanRequests: RequestDetailRow[];
  excludedRequests: RequestDetailRow[];
  premiumDetails: PremiumDetailRow[];
  dqSummary: Array<{ issue: DqIssueType; count: number }>;
  options: {
    months: string[];
    channels: string[];
    requestTypes: string[];
    dueMonths: string[];
    planCodes: string[];
    premiumModes: string[];
    policyStatuses: string[];
  };
}

export interface MeasureDefinition {
  name: string;
  category: 'Requests & SLA' | 'Premium Collection';
  sourceView: 'v_request_clean' | 'v_premium_detail' | 'Constant';
  description: string;
  daxFormula: string;
  unfilteredValue: string;
}

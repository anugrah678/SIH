export type ViewName = 'landing' | 'dashboard' | 'checkin';

export interface DashboardSummary {
  personnel_count: number;
  unit_count: number;
  units_above_baseline: number;
  voluntary_requests: number;
  latest_month: string;
  privacy_mode: string;
  synthetic: boolean;
}

export interface UnitAnalytics {
  unit: string;
  cohort_size: number;
  deviation_index: number;
  change_from_baseline: number;
  workload_index: number;
  leave_days_average: number;
  status: 'Stable' | 'Watch' | 'Review';
  explanation: string[];
}

export interface TrendPoint {
  month: string;
  value: number;
  upper_control: number;
  lower_control: number;
  flag_share: number;
}

export interface Evaluation {
  precision: number;
  recall: number;
  true_positive: number;
  false_positive: number;
  false_negative: number;
  sample_size: number;
  label: string;
}

export interface Escalation {
  id: string;
  display_name: string;
  unit: string;
  requested_at: string;
  preferred_contact: string;
  request_note: string;
  status: string;
  consent_confirmed: boolean;
}

export interface CheckInQuestion {
  id: string;
  prompt: string;
}

export interface CheckInQuestions {
  notice: string;
  scale: string[];
  questions: CheckInQuestion[];
}

export interface CheckInResult {
  id: string;
  message: string;
  pipeline: string[];
  officer_outreach_requested: boolean;
  synthetic_demo: boolean;
}

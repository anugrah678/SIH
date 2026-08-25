"""In-memory prototype state and privacy-safe aggregations."""

from __future__ import annotations

from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4

import pandas as pd

from .anomaly_model import ModelResult, score_personal_anomalies
from .synthetic_data import UNITS, SyntheticDataset, generate_synthetic_dataset


class PlatformState:
    def __init__(self) -> None:
        self.dataset: SyntheticDataset = generate_synthetic_dataset()
        self.model: ModelResult = score_personal_anomalies(self.dataset.history)
        self._lock = Lock()
        self.check_ins: list[dict[str, object]] = []
        self.escalations: list[dict[str, object]] = [
            {
                'id': 'ESC-1042',
                'display_name': 'Volunteer K-14',
                'unit': 'North Ridge',
                'requested_at': '2026-08-25T08:20:00Z',
                'preferred_contact': 'Secure message',
                'request_note': 'Would like to discuss recovery time after recent duty changes.',
                'status': 'Welfare officer review',
                'consent_confirmed': True,
            },
            {
                'id': 'ESC-1038',
                'display_name': 'Volunteer R-08',
                'unit': 'Coastal Watch',
                'requested_at': '2026-08-24T15:45:00Z',
                'preferred_contact': 'Phone call',
                'request_note': 'Requested a confidential check-in about workload support.',
                'status': 'Buddy notified',
                'consent_confirmed': True,
            },
        ]

    def summary(self) -> dict[str, object]:
        scored = self.model.scored_history
        latest_month = scored['month'].max()
        latest = scored[scored['month'] == latest_month]
        units_above = int(latest.groupby('unit')['model_flag'].mean().gt(0.18).sum())
        return {
            'personnel_count': int(latest['person_id'].nunique()),
            'unit_count': int(latest['unit'].nunique()),
            'units_above_baseline': units_above,
            'voluntary_requests': len(self.escalations),
            'latest_month': latest_month,
            'privacy_mode': 'Aggregate command view',
            'synthetic': True,
        }

    def unit_analytics(self) -> list[dict[str, object]]:
        scored = self.model.scored_history
        latest_month = scored['month'].max()
        latest = scored[scored['month'] == latest_month]
        previous = scored[scored['month_index'] < 7].groupby('unit')['deviation_score'].mean()
        rows: list[dict[str, object]] = []
        for unit, group in latest.groupby('unit'):
            cohort = int(group['person_id'].nunique())
            if cohort < 12:
                continue
            current = float(group['deviation_score'].mean())
            baseline = float(previous.loc[unit])
            flagged_share = float(group['model_flag'].mean())
            if flagged_share >= 0.24:
                status = 'Review'
            elif flagged_share >= 0.14:
                status = 'Watch'
            else:
                status = 'Stable'
            rows.append({
                'unit': unit,
                'cohort_size': cohort,
                'deviation_index': round(current, 1),
                'change_from_baseline': round(current - baseline, 1),
                'workload_index': round(float(group['workload_index'].mean()) * 100, 1),
                'leave_days_average': round(float(group['leave_days_taken'].mean()), 1),
                'status': status,
                'explanation': self._unit_explanation(group, scored, unit),
            })
        return sorted(rows, key=lambda row: float(row['deviation_index']), reverse=True)

    def _unit_explanation(self, latest: pd.DataFrame, scored: pd.DataFrame, unit: str) -> list[str]:
        baseline = scored[(scored['unit'] == unit) & (scored['month_index'] < 7)]
        leave_change = float(latest['leave_days_taken'].mean() - baseline['leave_days_taken'].mean())
        duty_change = float(latest['duty_hours_variance'].mean() - baseline['duty_hours_variance'].mean())
        transfer_change = float(latest['transfer_frequency'].mean() - baseline['transfer_frequency'].mean())
        signals = [
            (abs(leave_change), f'Average leave taken moved {abs(leave_change):.1f} days {"up" if leave_change > 0 else "down"} from the unit baseline.'),
            (abs(duty_change) / 4, f'Duty-hour variance moved {abs(duty_change):.1f} hours {"up" if duty_change > 0 else "down"}.'),
            (abs(transfer_change) * 3, f'Transfer frequency moved {abs(transfer_change):.2f} {"up" if transfer_change > 0 else "down"}.'),
        ]
        return [copy for _, copy in sorted(signals, reverse=True)[:2]]

    def trend(self, unit: str | None = None) -> list[dict[str, object]]:
        scored = self.model.scored_history
        if unit and unit != 'all':
            scored = scored[scored['unit'] == unit]
        trend = scored.groupby(['month', 'month_index']).agg(
            value=('deviation_score', 'mean'),
            flag_share=('model_flag', 'mean'),
        ).reset_index().sort_values('month_index')
        baseline = trend[trend['month_index'] < 7]['value']
        center = float(baseline.mean())
        sigma = float(baseline.std())
        upper = center + 3 * sigma
        lower = max(0.0, center - 3 * sigma)
        return [
            {
                'month': row.month,
                'value': round(float(row.value), 1),
                'upper_control': round(upper, 1),
                'lower_control': round(lower, 1),
                'flag_share': round(float(row.flag_share) * 100, 1),
            }
            for row in trend.itertuples()
        ]

    def submit_check_in(self, payload: dict[str, object]) -> dict[str, object]:
        request_id = f'CHK-{uuid4().hex[:8].upper()}'
        timestamp = datetime.now(timezone.utc).isoformat()
        record = {**payload, 'id': request_id, 'submitted_at': timestamp}
        with self._lock:
            self.check_ins.append(record)
            if payload.get('request_officer_outreach'):
                escalation = {
                    'id': f'ESC-{uuid4().hex[:6].upper()}',
                    'display_name': payload.get('display_name') or 'Confidential volunteer',
                    'unit': payload.get('unit') or 'Unit not shared',
                    'requested_at': timestamp,
                    'preferred_contact': payload.get('preferred_contact') or 'Secure message',
                    'request_note': 'Voluntary confidential check-in requested by personnel.',
                    'status': 'Request received',
                    'consent_confirmed': True,
                }
                self.escalations.insert(0, escalation)

        pipeline = ['Check-in saved privately']
        if payload.get('request_buddy_check_in'):
            pipeline.append('Trusted buddy nudge prepared')
        if payload.get('request_officer_outreach'):
            pipeline.extend(['Welfare officer review', 'Referral available if requested'])
        return {
            'id': request_id,
            'message': 'Thank you for checking in. Your answers are supportive guidance, not a diagnosis.',
            'pipeline': pipeline,
            'officer_outreach_requested': bool(payload.get('request_officer_outreach')),
            'synthetic_demo': True,
        }

    def update_escalation(self, escalation_id: str, status: str) -> dict[str, object] | None:
        allowed = {
            'Request received',
            'Buddy notified',
            'Welfare officer review',
            'Referral offered',
            'Closed by volunteer',
        }
        if status not in allowed:
            return None
        with self._lock:
            for escalation in self.escalations:
                if escalation['id'] == escalation_id:
                    escalation['status'] = status
                    return escalation
        return None

    @staticmethod
    def units() -> list[str]:
        return UNITS.copy()


platform = PlatformState()

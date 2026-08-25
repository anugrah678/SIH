"""Deterministic synthetic personnel history for safe demonstration use."""

from dataclasses import dataclass

import numpy as np
import pandas as pd


FEATURES = [
    'leave_days_taken',
    'consecutive_hardship_posting_months',
    'duty_hours_variance',
    'transfer_frequency',
    'training_engagement_score',
    'disciplinary_flags_count',
    'peer_activity_score',
    'workload_index',
]

UNITS = [
    'North Ridge',
    'River Gate',
    'Frontier East',
    'Central Reserve',
    'Coastal Watch',
    'Highland Post',
    'Transit Group',
    'Signal Wing',
    'Logistics South',
    'Training Command',
]


@dataclass(frozen=True)
class SyntheticDataset:
    history: pd.DataFrame
    survey: pd.DataFrame


def _clip(value: float, low: float, high: float) -> float:
    return float(np.clip(value, low, high))


def generate_synthetic_dataset(
    personnel_count: int = 500,
    months: int = 12,
    seed: int = 26186,
) -> SyntheticDataset:
    """Generate stable personal baselines and gradual drift for 15% of people."""
    rng = np.random.default_rng(seed)
    drift_count = round(personnel_count * 0.15)
    drift_ids = set(rng.choice(personnel_count, drift_count, replace=False).tolist())
    dates = pd.date_range('2025-09-01', periods=months, freq='MS')
    history_rows: list[dict[str, object]] = []
    survey_rows: list[dict[str, object]] = []

    for index in range(personnel_count):
        person_id = f'K-{index + 1:04d}'
        unit = UNITS[index % len(UNITS)]
        drift_start = int(rng.integers(7, 9))
        has_drift = index in drift_ids
        baseline = {
            'leave_days_taken': rng.uniform(1.2, 3.6),
            'consecutive_hardship_posting_months': rng.uniform(1.0, 6.0),
            'duty_hours_variance': rng.uniform(3.0, 9.0),
            'transfer_frequency': rng.uniform(0.02, 0.25),
            'training_engagement_score': rng.uniform(62.0, 88.0),
            'disciplinary_flags_count': rng.uniform(0.0, 0.18),
            'peer_activity_score': rng.uniform(58.0, 89.0),
            'workload_index': rng.uniform(0.38, 0.68),
        }

        for month_index, date in enumerate(dates):
            seasonal = np.sin((month_index / months) * np.pi * 2)
            intensity = 0.0
            if has_drift and month_index >= drift_start:
                intensity = (month_index - drift_start + 1) / (months - drift_start)

            leave = baseline['leave_days_taken'] + rng.normal(0, 0.35) - intensity * 1.55
            hardship = baseline['consecutive_hardship_posting_months'] + month_index * 0.08 + rng.normal(0, 0.35) + intensity * 4.8
            duty_variance = baseline['duty_hours_variance'] + seasonal * 0.9 + rng.normal(0, 0.7) + intensity * 8.5
            transfers = baseline['transfer_frequency'] + rng.normal(0, 0.04) + intensity * 0.72
            training = baseline['training_engagement_score'] + rng.normal(0, 3.0) - intensity * 24.0
            discipline = baseline['disciplinary_flags_count'] + rng.normal(0, 0.06) + intensity * 0.85
            peer_activity = baseline['peer_activity_score'] + rng.normal(0, 3.2) - intensity * 24.0
            workload = baseline['workload_index'] + seasonal * 0.035 + rng.normal(0, 0.035) + intensity * 0.36

            history_rows.append({
                'person_id': person_id,
                'unit': unit,
                'month': date.strftime('%Y-%m'),
                'month_index': month_index,
                'is_injected_drift': has_drift and month_index >= drift_start,
                'leave_days_taken': round(_clip(leave, 0, 6), 2),
                'consecutive_hardship_posting_months': round(_clip(hardship, 0, 18), 2),
                'duty_hours_variance': round(_clip(duty_variance, 0, 24), 2),
                'transfer_frequency': round(_clip(transfers, 0, 2), 3),
                'training_engagement_score': round(_clip(training, 0, 100), 2),
                'disciplinary_flags_count': round(_clip(discipline, 0, 4), 2),
                'peer_activity_score': round(_clip(peer_activity, 0, 100), 2),
                'workload_index': round(_clip(workload, 0, 1), 3),
            })

            if month_index == months - 1:
                survey_pressure = intensity * 1.6
                survey_rows.append({
                    'person_id': person_id,
                    'unit': unit,
                    'month': date.strftime('%Y-%m'),
                    'rest_recovery': int(np.clip(round(rng.normal(0.7 + survey_pressure, 0.55)), 0, 3)),
                    'energy_for_duties': int(np.clip(round(rng.normal(0.6 + survey_pressure, 0.55)), 0, 3)),
                    'focus_during_shift': int(np.clip(round(rng.normal(0.5 + survey_pressure, 0.55)), 0, 3)),
                    'connection_with_peers': int(np.clip(round(rng.normal(0.45 + survey_pressure, 0.55)), 0, 3)),
                    'time_to_unwind': int(np.clip(round(rng.normal(0.65 + survey_pressure, 0.55)), 0, 3)),
                })

    return SyntheticDataset(
        history=pd.DataFrame(history_rows),
        survey=pd.DataFrame(survey_rows),
    )

"""Per-person Isolation Forest scoring with plain-language explanations."""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

from .synthetic_data import FEATURES


EXPLANATION_LABELS = {
    'leave_days_taken': ('leave taken', 'less', 'more'),
    'consecutive_hardship_posting_months': ('hardship posting duration', 'shorter', 'longer'),
    'duty_hours_variance': ('duty-hour variation', 'steadier', 'more irregular'),
    'transfer_frequency': ('transfer frequency', 'lower', 'higher'),
    'training_engagement_score': ('training engagement', 'lower', 'higher'),
    'disciplinary_flags_count': ('administrative flags', 'fewer', 'more'),
    'peer_activity_score': ('peer activity', 'lower', 'higher'),
    'workload_index': ('workload pressure', 'lower', 'higher'),
}


@dataclass(frozen=True)
class ModelResult:
    scored_history: pd.DataFrame
    evaluation: dict[str, float | int | str]
    flagged_example: dict[str, object]


def _explain(row: pd.Series, baseline: pd.DataFrame) -> list[str]:
    median = baseline[FEATURES].median()
    scale = (baseline[FEATURES].quantile(0.75) - baseline[FEATURES].quantile(0.25)).replace(0, 0.1)
    deviations = ((row[FEATURES] - median) / scale).abs().sort_values(ascending=False)
    explanations: list[str] = []
    for feature in deviations.head(2).index:
        label, lower, higher = EXPLANATION_LABELS[feature]
        direction = higher if row[feature] >= median[feature] else lower
        explanations.append(f'{label.capitalize()} is {direction} than this person’s established baseline.')
    return explanations


def score_personal_anomalies(history: pd.DataFrame, seed: int = 26186) -> ModelResult:
    frames: list[pd.DataFrame] = []
    final_records: list[dict[str, object]] = []

    for model_index, (person_id, group) in enumerate(history.groupby('person_id', sort=True)):
        ordered = group.sort_values('month_index').copy()
        baseline = ordered[ordered['month_index'] < 7]
        means = baseline[FEATURES].mean()
        stds = baseline[FEATURES].std().replace(0, 0.1).fillna(0.1)
        baseline_scaled = (baseline[FEATURES] - means) / stds
        all_scaled = (ordered[FEATURES] - means) / stds
        model = IsolationForest(
            n_estimators=96,
            contamination=0.12,
            random_state=seed + model_index,
        )
        model.fit(baseline_scaled)
        ordered['raw_model_score'] = model.decision_function(all_scaled)
        baseline_floor = float(model.decision_function(baseline_scaled).min())
        ordered['model_flag'] = ordered['raw_model_score'] < baseline_floor - 0.03
        final = ordered.iloc[-1]
        explanations = _explain(final, baseline)
        final_records.append({
            'person_id': person_id,
            'unit': final['unit'],
            'month': final['month'],
            'raw_model_score': float(final['raw_model_score']),
            'model_flag': bool(final['model_flag']),
            'is_injected_drift': bool(final['is_injected_drift']),
            'explanations': explanations,
        })
        ordered['explanations'] = [explanations if idx == ordered.index[-1] else [] for idx in ordered.index]
        frames.append(ordered)

    scored = pd.concat(frames, ignore_index=True)
    lower = float(scored['raw_model_score'].quantile(0.02))
    upper = float(scored['raw_model_score'].quantile(0.98))
    spread = max(upper - lower, 0.001)
    scored['deviation_score'] = ((upper - scored['raw_model_score']) / spread * 100).clip(0, 100).round(2)

    final_frame = pd.DataFrame(final_records)
    true_positive = int((final_frame['model_flag'] & final_frame['is_injected_drift']).sum())
    false_positive = int((final_frame['model_flag'] & ~final_frame['is_injected_drift']).sum())
    false_negative = int((~final_frame['model_flag'] & final_frame['is_injected_drift']).sum())
    precision = true_positive / max(true_positive + false_positive, 1)
    recall = true_positive / max(true_positive + false_negative, 1)
    evaluation: dict[str, float | int | str] = {
        'precision': round(precision, 3),
        'recall': round(recall, 3),
        'true_positive': true_positive,
        'false_positive': false_positive,
        'false_negative': false_negative,
        'sample_size': len(final_frame),
        'label': 'Synthetic benchmark only — not a clinical validation',
    }

    candidates = final_frame[final_frame['model_flag']].sort_values('raw_model_score')
    if candidates.empty:
        candidates = final_frame.sort_values('raw_model_score')
    example = candidates.iloc[0]
    flagged_example = {
        'synthetic_id': example['person_id'],
        'unit': example['unit'],
        'month': example['month'],
        'flagged': bool(example['model_flag']),
        'explanations': example['explanations'],
        'label': 'Internal synthetic verification record — never returned in command analytics',
    }
    return ModelResult(scored, evaluation, flagged_example)

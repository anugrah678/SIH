"""FastAPI application for the Kavach synthetic welfare platform."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .schemas import CheckInRequest, EscalationUpdate
from .services.platform import platform


app = FastAPI(
    title='Kavach Welfare Intelligence API',
    version='0.2.0',
    description='Privacy-safe prototype API backed entirely by synthetic data.',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'],
    allow_methods=['GET', 'POST', 'PATCH'],
    allow_headers=['Content-Type'],
)


@app.get('/api/health')
def health() -> dict[str, object]:
    return {'status': 'ok', 'synthetic': True, 'service': 'kavach-api'}


@app.get('/api/meta')
def metadata() -> dict[str, object]:
    return {
        'project': 'SIH26186 Kavach',
        'data_notice': 'All people, units, responses, and model outcomes are synthetic or simulated.',
        'privacy_boundary': 'Officer endpoints return unit aggregates only. Voluntary requests contain no model score.',
        'units': platform.units(),
    }


@app.get('/api/analytics/summary')
def analytics_summary() -> dict[str, object]:
    return platform.summary()


@app.get('/api/analytics/units')
def unit_analytics() -> list[dict[str, object]]:
    return platform.unit_analytics()


@app.get('/api/analytics/trend')
def analytics_trend(unit: str = Query(default='all', max_length=80)) -> list[dict[str, object]]:
    if unit != 'all' and unit not in platform.units():
        raise HTTPException(status_code=404, detail='Synthetic unit not found')
    return platform.trend(unit)


@app.get('/api/evaluation')
def evaluation() -> dict[str, object]:
    return platform.model.evaluation


@app.get('/api/internal/flagged-example')
def internal_flagged_example() -> dict[str, object]:
    return platform.model.flagged_example


@app.get('/api/check-in/questions')
def check_in_questions() -> dict[str, object]:
    return {
        'notice': 'This voluntary check-in supports reflection and is not a clinical assessment.',
        'scale': ['Not at all', 'A little', 'Often', 'Most days'],
        'questions': [
            {'id': 'rest_recovery', 'prompt': 'Have you found it difficult to get restorative rest?'},
            {'id': 'energy_for_duties', 'prompt': 'Have routine duties felt more draining than usual?'},
            {'id': 'focus_during_shift', 'prompt': 'Has it been harder to stay focused during your shift?'},
            {'id': 'connection_with_peers', 'prompt': 'Have you felt less connected with people you trust?'},
            {'id': 'time_to_unwind', 'prompt': 'Has it been difficult to unwind after duty?'},
        ],
    }


@app.post('/api/check-in')
def submit_check_in(payload: CheckInRequest) -> dict[str, object]:
    valid_questions = {
        'rest_recovery',
        'energy_for_duties',
        'focus_during_shift',
        'connection_with_peers',
        'time_to_unwind',
    }
    if set(payload.answers) != valid_questions:
        raise HTTPException(status_code=422, detail='Answer every check-in prompt.')
    if any(value < 0 or value > 3 for value in payload.answers.values()):
        raise HTTPException(status_code=422, detail='Check-in answers must use the provided scale.')
    if payload.request_officer_outreach and not payload.display_name:
        raise HTTPException(status_code=422, detail='Choose a display name for voluntary outreach.')
    return platform.submit_check_in(payload.model_dump())


@app.get('/api/escalations')
def escalation_queue() -> list[dict[str, object]]:
    return [item for item in platform.escalations if item['consent_confirmed']]


@app.patch('/api/escalations/{escalation_id}')
def update_escalation(escalation_id: str, payload: EscalationUpdate) -> dict[str, object]:
    updated = platform.update_escalation(escalation_id, payload.status)
    if updated is None:
        raise HTTPException(status_code=400, detail='Escalation or status not available')
    return updated


@app.get('/api/interventions')
def interventions() -> dict[str, object]:
    return {
        'pipeline': [
            {'status': 'Buddy notified', 'description': 'Private, consent-led peer support.'},
            {'status': 'Welfare officer review', 'description': 'Confidential welfare follow-up.'},
            {'status': 'Referral offered', 'description': 'Mock referral to Tele-MANAS or the composite hospital.'},
        ],
        'notice': 'Referral endpoints are simulated for this prototype.',
    }

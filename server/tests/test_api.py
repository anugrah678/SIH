from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_officer_analytics_never_return_person_identifiers() -> None:
    response = client.get('/api/analytics/units')
    assert response.status_code == 200
    payload = response.json()
    assert payload
    serialized = response.text.lower()
    assert 'person_id' not in serialized
    assert 'display_name' not in serialized


def test_voluntary_outreach_enters_queue_without_model_score() -> None:
    payload = {
        'answers': {
            'rest_recovery': 1,
            'energy_for_duties': 2,
            'focus_during_shift': 1,
            'connection_with_peers': 0,
            'time_to_unwind': 2,
        },
        'request_buddy_check_in': True,
        'request_officer_outreach': True,
        'display_name': 'Demo Volunteer',
        'unit': 'North Ridge',
        'preferred_contact': 'Secure message',
    }
    submit = client.post('/api/check-in', json=payload)
    assert submit.status_code == 200
    queue = client.get('/api/escalations')
    assert queue.status_code == 200
    assert any(item['display_name'] == 'Demo Volunteer' for item in queue.json())
    assert 'score' not in queue.text.lower()

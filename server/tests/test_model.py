from app.services.anomaly_model import score_personal_anomalies
from app.services.synthetic_data import generate_synthetic_dataset


def test_generator_and_model_produce_explainable_flags() -> None:
    dataset = generate_synthetic_dataset()
    assert dataset.history['person_id'].nunique() == 500
    assert len(dataset.history) == 6000
    assert round(dataset.history.groupby('person_id')['is_injected_drift'].max().mean(), 2) == 0.15

    result = score_personal_anomalies(dataset.history)
    assert result.flagged_example['flagged'] is True
    assert len(result.flagged_example['explanations']) == 2
    assert result.evaluation['sample_size'] == 500

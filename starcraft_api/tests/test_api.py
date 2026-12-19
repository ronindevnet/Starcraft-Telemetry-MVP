"""
Testes das rotas da API.
"""
import pytest

from app import app

INTERMEDIATE_PLAYER = {
    "ActionLatency": 58, "APM": 115, "NumberOfPACs": 0.0035, "SelectByHotkeys": 0.0028,
    "GapBetweenPACs": 36, "AssignToHotkeys": 0.00037, "MinimapAttacks": 0.00005, "UniqueHotkeys": 4,
}


@pytest.fixture
def client():
    return app.test_client()


def test_health(client):
    assert client.get("/health").get_json() == {"status": "ok"}


def test_predict_returns_level(client):
    response = client.post("/predict", json=INTERMEDIATE_PLAYER)
    assert response.status_code == 200
    data = response.get_json()
    assert (data["level"], data["level_name"]) == (1, "Intermediário")
    assert {item["feature"] for item in data["comparison"]} == set(INTERMEDIATE_PLAYER)


@pytest.mark.parametrize("invalid_value", [-1, 9999, "abc", None, float("nan")])
def test_predict_rejects_invalid_value(client, invalid_value):
    response = client.post("/predict", json={**INTERMEDIATE_PLAYER, "APM": invalid_value})
    assert response.status_code == 422


def test_predict_rejects_missing_field(client):
    incomplete = {key: value for key, value in INTERMEDIATE_PLAYER.items() if key != "APM"}
    assert client.post("/predict", json=incomplete).status_code == 422

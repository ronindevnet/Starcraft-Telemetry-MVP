"""
Testes da comparação entre o jogador e os do dataset.
"""
import json

import pytest

from model import PlayerComparator


@pytest.fixture
def comparator(tmp_path):
    """ Cria uma referência simples, com valores de 0 a 100 em cada atributo.
    """
    scale = list(range(101))
    values = {"APM": scale, "ActionLatency": scale, "MinimapAttacks": [0] * 50 + scale[50:]}
    path = tmp_path / "reference.json"
    path.write_text(json.dumps({"all": values, "levels": [values]}), encoding="utf-8")
    return PlayerComparator(path)


def compare(comparator, **telemetry):
    player = {"APM": 50, "ActionLatency": 50, "MinimapAttacks": 50, **telemetry}
    return {item["feature"]: item["percentile"] for item in comparator.compare(player, level=0)}


def test_higher_value_has_higher_percentile(comparator):
    assert compare(comparator, APM=80)["APM"] == 80


def test_lower_latency_has_higher_percentile(comparator):
    assert compare(comparator, ActionLatency=20)["ActionLatency"] == 80


def test_values_outside_the_reference_stay_between_0_and_100(comparator):
    assert compare(comparator, APM=-5)["APM"] == 0
    assert compare(comparator, APM=500)["APM"] == 100


def test_repeated_values_use_the_middle_position(comparator):
    assert compare(comparator, MinimapAttacks=0)["MinimapAttacks"] == 25


def test_real_reference_orders_the_levels():
    """ Jogadores típicos de níveis maiores devem ter percentis maiores. """
    player = {
        "ActionLatency": 58, "APM": 115, "NumberOfPACs": 0.0035, "SelectByHotkeys": 0.0028,
        "GapBetweenPACs": 36, "AssignToHotkeys": 0.00037, "MinimapAttacks": 0.00005, "UniqueHotkeys": 4,
    }
    typical = [[item["typical_percentile"] for item in PlayerComparator().compare(player, level)]
               for level in range(3)]
    assert all(low < middle < high for low, middle, high in zip(*typical))

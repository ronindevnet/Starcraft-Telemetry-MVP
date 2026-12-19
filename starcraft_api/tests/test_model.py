"""
Teste de desempenho do modelo de machine learning.

Deve ser executado sempre que o arquivo do modelo for substituído. Se algum
requisito não for atendido, o teste falha e o modelo não deve ser implantado.

Os dados de teste foram separados no notebook e não participaram do treinamento.
"""
from pathlib import Path

import joblib
import pandas as pd
import pytest
from sklearn.metrics import accuracy_score, f1_score, recall_score

from model import MODEL_PATH

TEST_DATASET_PATH = Path(__file__).parent.parent / "machine_learning" / "test_dataset.csv"
TARGET = "SkillLevel"

# Requisitos mínimos de desempenho
MIN_ACCURACY = 0.60         # a classe mais comum, sozinha, acertaria cerca de 0.48
MIN_F1_MACRO = 0.60         # métrica principal: mesmo peso para os três níveis
MIN_RECALL_PER_LEVEL = 0.50 # nenhum nível pode ser ignorado pelo modelo
MAX_EXTREME_ERRORS = 0.05   # confusões entre Iniciante e Avançado


@pytest.fixture(scope="module")
def results():
    """ Retorna os níveis reais e os previstos para o conjunto de teste.
    """
    dataset = pd.read_csv(TEST_DATASET_PATH)
    predictions = joblib.load(MODEL_PATH).predict(dataset.drop(columns=TARGET))
    return dataset[TARGET], predictions


def test_accuracy(results):
    assert accuracy_score(*results) >= MIN_ACCURACY


def test_f1_macro(results):
    assert f1_score(*results, average="macro") >= MIN_F1_MACRO


def test_recall_of_each_level(results):
    assert recall_score(*results, average=None).min() >= MIN_RECALL_PER_LEVEL


def test_extreme_errors_are_rare(results):
    actual, predicted = results
    assert ((actual - predicted).abs() == 2).mean() <= MAX_EXTREME_ERRORS

from pathlib import Path

import joblib
import pandas as pd

MODEL_PATH = Path(__file__).parent.parent / "machine_learning" / "skill_level_model.joblib"


class SkillClassifier:
    """ Classificador do nível de habilidade, carregado do arquivo exportado
        pelo notebook. O arquivo contém o pipeline completo (escala + modelo).
    """
    LEVEL_NAMES = {0: "Iniciante", 1: "Intermediário", 2: "Avançado"}

    def __init__(self, model_path: Path = MODEL_PATH):
        """
        Carrega o modelo de machine learning

        Arguments:
            model_path: caminho do arquivo joblib. Deve ter origem confiável,
                pois o joblib pode executar código durante a carga.
        """
        self._pipeline = joblib.load(model_path)

    def predict(self, telemetry: dict) -> int:
        """ Retorna o código do nível (0, 1 ou 2) para a telemetria informada.
        """
        # garante a mesma ordem de colunas usada no treinamento
        data = pd.DataFrame([telemetry])[list(self._pipeline.feature_names_in_)]
        return int(self._pipeline.predict(data)[0])

import json
from pathlib import Path

import numpy as np

REFERENCE_PATH = Path(__file__).parent.parent / "machine_learning" / "player_reference.json"


class PlayerComparator:
    """ Compara um jogador com os do dataset, usando os percentis exportados
        pelo notebook. Serve apenas para visualização: não altera a predição.
    """
    # nestes atributos, valores menores indicam um jogo mais avançado. O percentil
    # é invertido para que um número maior sempre signifique o mesmo.
    LOWER_IS_BETTER = {"ActionLatency", "GapBetweenPACs"}
    MEDIAN = 50

    def __init__(self, reference_path: Path = REFERENCE_PATH):
        """
        Carrega a referência de percentis

        Arguments:
            reference_path: caminho do arquivo JSON exportado pelo notebook.
        """
        reference = json.loads(reference_path.read_text(encoding="utf-8"))
        self._all_players = reference["all"]
        self._levels = reference["levels"]

    def compare(self, telemetry: dict, level: int) -> list:
        """ Retorna, para cada atributo, a posição (0 a 100) do jogador entre
            todos e dentro do nível, e a posição de um jogador típico do nível.
        """
        level_players = self._levels[level]
        return [{
            "feature": feature,
            "percentile": self._percentile(feature, telemetry[feature], all_values),
            "level_percentile": self._percentile(feature, telemetry[feature], level_players[feature]),
            "typical_percentile": self._percentile(
                feature, level_players[feature][self.MEDIAN], all_values),
        } for feature, all_values in self._all_players.items()]

    def _percentile(self, feature: str, value: float, quantiles: list) -> int:
        """ Retorna a porcentagem de jogadores superados pelo valor informado.
        """
        # valores repetidos (ex.: muitos zeros) ocupam a posição média entre eles
        first = np.searchsorted(quantiles, value, side="left")
        last = np.searchsorted(quantiles, value, side="right")
        percentile = (first + last) / 2 / len(quantiles) * 100

        if feature in self.LOWER_IS_BETTER:
            percentile = 100 - percentile
        return round(float(percentile))

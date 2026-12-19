from typing import List

from pydantic import BaseModel, Field


class TelemetrySchema(BaseModel):
    """ Define a telemetria de uma partida enviada para classificação.
        Os limites correspondem às faixas de valores encontradas no dataset.
    """
    ActionLatency: float = Field(ge=20, le=180, examples=[58],
        description="Latência média até a primeira ação")
    APM: float = Field(ge=20, le=400, examples=[115],
        description="Ações por minuto")
    NumberOfPACs: float = Field(ge=0, le=0.01, examples=[0.0035],
        description="Ciclos de percepção e ação por timestamp")
    SelectByHotkeys: float = Field(ge=0, le=0.05, examples=[0.0028],
        description="Seleções por atalho por timestamp")
    GapBetweenPACs: float = Field(ge=5, le=240, examples=[36],
        description="Intervalo médio entre PACs")
    AssignToHotkeys: float = Field(ge=0, le=0.002, examples=[0.00037],
        description="Atribuições a atalhos por timestamp")
    MinimapAttacks: float = Field(ge=0, le=0.004, examples=[0.00005],
        description="Ataques pelo minimapa por timestamp")
    UniqueHotkeys: int = Field(ge=0, le=10, examples=[4],
        description="Quantidade de atalhos diferentes utilizados")


class FeatureComparisonSchema(BaseModel):
    """ Define a posição do jogador em um atributo, de 0 a 100. Um valor maior
        sempre indica um jogo mais avançado, inclusive em latência e intervalo.
    """
    feature: str = "APM"
    percentile: int = Field(56, description="Posição entre todos os jogadores")
    level_percentile: int = Field(53, description="Posição entre os jogadores do nível previsto")
    typical_percentile: int = Field(54, description="Posição de um jogador típico do nível entre todos")


class PredictionSchema(BaseModel):
    """ Define como o resultado da classificação será retornado.
    """
    level: int = 1
    level_name: str = "Intermediário"
    comparison: List[FeatureComparisonSchema]

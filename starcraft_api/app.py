from flask import redirect
from flask_cors import CORS
from flask_openapi3 import Info, OpenAPI, Tag

from logger import logger
from model import PlayerComparator, SkillClassifier
from schemas import ErrorSchema, HealthSchema, PredictionSchema, TelemetrySchema

info = Info(title="API de Classificação StarCraft II", version="1.0.0")
app = OpenAPI(__name__, info=info)
CORS(app)

# os arquivos são carregados uma única vez, na inicialização da API
classifier = SkillClassifier()
comparator = PlayerComparator()

# definindo tags
home_tag = Tag(name="Documentação", description="Seleção de documentação e verificação da API")
prediction_tag = Tag(name="Predição", description="Classificação do nível de habilidade de um jogador")


@app.get('/', tags=[home_tag])
def home():
    """Redireciona para /openapi, com a documentação da API.
    """
    return redirect('/openapi')


@app.get('/health', tags=[home_tag], responses={"200": HealthSchema})
def health():
    """Verifica se a API está disponível.

    Usado pelo front-end para detectar o estado 'servidor offline'.
    """
    return {"status": "ok"}


@app.post('/predict', tags=[prediction_tag],
          responses={"200": PredictionSchema, "500": ErrorSchema})
def predict(body: TelemetrySchema):
    """Classifica o nível de um jogador a partir da telemetria de uma partida

    Retorna também a comparação do jogador com os do dataset, em percentis.
    Os dados recebidos não são armazenados. Valores fora das faixas do dataset
    são recusados com o status 422.
    """
    try:
        telemetry = body.model_dump()
        level = classifier.predict(telemetry)
        comparison = comparator.compare(telemetry, level)
    except Exception:
        logger.exception("Erro ao classificar o jogador")
        return {"message": "Não foi possível classificar o jogador :/"}, 500

    level_name = SkillClassifier.LEVEL_NAMES[level]
    logger.info(f"Jogador classificado como '{level_name}'")
    return {"level": level, "level_name": level_name, "comparison": comparison}, 200


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=False)

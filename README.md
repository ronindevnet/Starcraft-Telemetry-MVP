# Nível de Habilidade em StarCraft II

MVP da disciplina **Engenharia de Sistemas de Software Inteligentes** (PUC-Rio).

O projeto treina um modelo de machine learning que estima o nível de um jogador
(*Iniciante*, *Intermediário* ou *Avançado*) a partir da telemetria de uma partida,
e o utiliza em uma aplicação full stack.

**Vídeo de apresentação:** [assista no YouTube](https://youtu.be/qaRcqV5adek)

| Pasta | Conteúdo |
|---|---|
| `starcraft_ml` | Notebook com a criação do modelo, da carga dos dados à exportação |
| `starcraft_api` | Back-end em Flask, com o modelo embarcado e os testes em PyTest |
| `starcraft_front` | Front-end em HTML, CSS e JavaScript puros |

## Como executar a aplicação

Pré-requisito: [Python 3](https://www.python.org/downloads/) em uma versão compatível
com o scikit-learn 1.10.0 (o projeto foi testado com o Python 3.14).

**No Windows:** dê um duplo-clique em `starcraft_api/run.bat`. Na primeira execução ele
cria o ambiente virtual e instala as dependências. Para encerrar, use o `stop.bat`.

**Passo a passo manual:**

```
cd starcraft_api
python -m venv .venv
.venv\Scripts\activate          (Linux/macOS: source .venv/bin/activate)
pip install -r requirements.txt
python app.py
```

Com a API no ar em `http://127.0.0.1:5000`, abra `starcraft_front/index.html` no
navegador. A documentação da API fica em `http://127.0.0.1:5000/`.

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Redireciona para a documentação |
| GET | `/health` | Verifica se a API está online |
| POST | `/predict` | Recebe a telemetria em JSON e retorna o nível previsto e a comparação com os jogadores do dataset |

## Gráfico de radar

Depois da predição, a página compara o jogador com os do dataset:

- **Radar:** posição do jogador (0 a 100) entre **todos** os jogadores, ao lado da posição de
  um jogador típico do nível previsto.
- **Lista:** porcentagem dos jogadores **do nível previsto** que ficam atrás em cada atributo.

Foram usados percentis, e não a porcentagem do valor máximo, porque poucos jogadores extremos
distorceriam a escala. Latência e intervalo entre PACs são invertidos, pois valores menores são
melhores. O gráfico compara jogadores, mas não explica a decisão do modelo.

## Testes automatizados

A partir de `starcraft_api`, com o ambiente virtual ativado:

```
pytest
```

`tests/test_model.py` avalia o modelo em dados que não participaram do treinamento e
falha se algum requisito não for atendido. Execute-o sempre que substituir o modelo.

| Requisito | Limite | Modelo atual |
|---|---|---|
| Acurácia | no mínimo 0,60 | 0,624 |
| F1 macro | no mínimo 0,60 | 0,628 |
| Recall de cada nível | no mínimo 0,50 | 0,51 (menor, Intermediário) |
| Confusões entre Iniciante e Avançado | no máximo 5% | 1,3% |

`tests/test_api.py` verifica as rotas e a validação das entradas, e
`tests/test_comparator.py`, o cálculo dos percentis.

## Notebook

`starcraft_ml/SkillCraft_Classificacao.ipynb` pode ser executado no
[Google Colab](https://colab.research.google.com/github/ronindevnet/Starcraft-Telemetry-MVP/blob/main/starcraft_ml/SkillCraft_Classificacao.ipynb) ou
localmente (`pip install -r starcraft_ml/requirements.txt`). Localmente, ele atualiza os
arquivos de `starcraft_api/machine_learning`.

> Um arquivo `joblib` deve ser carregado com a mesma versão do scikit-learn que o gerou.
> Se o modelo for exportado pelo Colab, ajuste a versão em `starcraft_api/requirements.txt`.

## Dataset

[SkillCraft1 Master Table](https://archive.ics.uci.edu/dataset/272/skillcraft1+master+table+dataset),
UCI Machine Learning Repository. O notebook lê, por URL, a cópia guardada neste repositório
em `starcraft_ml/data`.

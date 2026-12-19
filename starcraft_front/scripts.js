/*
  --------------------------------------------------------------------------------------
  Nível de Habilidade StarCraft II - front-end (HTML/CSS/JS puros)

  Envia a telemetria de uma partida para a API (POST /predict) e exibe o nível
  do jogador previsto pelo modelo de machine learning.
  --------------------------------------------------------------------------------------
*/
const API = 'http://127.0.0.1:5000';

// campos do formulário e do radar: cada faixa cobre cerca de 99% dos jogadores do dataset e
// fica dentro dos limites validados pela API, que também aceitam valores extremos
const FIELDS = [
  { name: 'APM', label: 'Ações por minuto (APM)', radarLabel: 'APM', min: 20, max: 300, step: 1,
    help: 'Média de comandos por minuto.' },
  { name: 'ActionLatency', label: 'Latência de ação', radarLabel: 'Rapidez de ação', min: 25, max: 130, step: 1,
    help: 'Tempo médio entre mudar o foco da tela e agir. Menor é mais rápido.' },
  { name: 'NumberOfPACs', label: 'Frequência de PACs', radarLabel: 'Freq. de PACs', min: 0.001, max: 0.007, step: 0.0001,
    help: 'Ciclos de olhar e agir, por unidade de tempo do jogo.' },
  { name: 'GapBetweenPACs', label: 'Intervalo entre PACs', radarLabel: 'Ritmo entre PACs', min: 10, max: 100, step: 1,
    help: 'Pausa média entre um ciclo e outro.' },
  { name: 'SelectByHotkeys', label: 'Seleções por atalho', radarLabel: 'Seleções por atalho', min: 0, max: 0.03, step: 0.0001,
    help: 'Seleções com o teclado, por unidade de tempo do jogo.' },
  { name: 'AssignToHotkeys', label: 'Atribuições a atalhos', radarLabel: 'Atribuições', min: 0, max: 0.0012, step: 0.00001,
    help: 'Unidades associadas a atalhos, por unidade de tempo do jogo.' },
  { name: 'UniqueHotkeys', label: 'Atalhos diferentes', radarLabel: 'Nº de atalhos', min: 0, max: 10, step: 1,
    help: 'Quantos atalhos distintos foram usados na partida.' },
  { name: 'MinimapAttacks', label: 'Ataques pelo minimapa', radarLabel: 'Minimapa', min: 0, max: 0.001, step: 0.00001,
    help: 'Ordens de ataque no minimapa, por unidade de tempo do jogo.' },
];

// perfis fictícios, os mesmos da simulação feita no notebook
const EXAMPLES = {
  beginner: { ActionLatency: 85, APM: 60, NumberOfPACs: 0.0024, SelectByHotkeys: 0.0008,
    GapBetweenPACs: 55, AssignToHotkeys: 0.00017, MinimapAttacks: 0.00001, UniqueHotkeys: 3 },
  intermediate: { ActionLatency: 58, APM: 115, NumberOfPACs: 0.0035, SelectByHotkeys: 0.0028,
    GapBetweenPACs: 36, AssignToHotkeys: 0.00037, MinimapAttacks: 0.00005, UniqueHotkeys: 4 },
  advanced: { ActionLatency: 38, APM: 200, NumberOfPACs: 0.005, SelectByHotkeys: 0.01,
    GapBetweenPACs: 22, AssignToHotkeys: 0.0007, MinimapAttacks: 0.00025, UniqueHotkeys: 7 },
};

// emblema, plural e descrição de cada nível, na ordem dos códigos retornados pela API
const LEVEL_BADGES = ['badge_beginner.png', 'badge_intermediary.png', 'badge_advanced.png'];
const LEVEL_PLURALS = ['Iniciantes', 'Intermediários', 'Avançados'];
const LEVEL_DETAILS = [
  'Equivale às ligas Bronze, Prata e Ouro.',
  'Equivale às ligas Platina e Diamante.',
  'Equivale às ligas Mestre e Grão-Mestre ou a um jogador profissional.',
];

const form = document.getElementById('telemetryForm');
const result = document.getElementById('result');
const comparisonPanel = document.getElementById('comparison');

// exibe números no formato brasileiro, sem notação científica (ex.: 0,00001)
const formatNumber = (value) => value.toLocaleString('pt-BR', { maximumFractionDigits: 6 });

/*
  --------------------------------------------------------------------------------------
  Cria um controle deslizante para cada item da lista FIELDS
  --------------------------------------------------------------------------------------
*/
const createElement = (tag, className, text = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

const createFields = () => {
  const container = document.getElementById('fields');

  FIELDS.forEach((field) => {
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.name = field.name;
    slider.min = field.min;
    slider.max = field.max;
    slider.step = field.step;
    slider.setAttribute('aria-label', field.label);

    const header = createElement('div', 'field-header');
    header.append(
      createElement('span', 'field-title', field.label),
      createElement('output', 'field-value'));

    const limits = createElement('div', 'field-limits');
    limits.append(
      createElement('span', '', formatNumber(field.min)),
      createElement('span', '', formatNumber(field.max)));

    const wrapper = createElement('div', 'field');
    wrapper.append(header, slider, limits, createElement('small', '', field.help));
    container.appendChild(wrapper);
  });
}

/*
  --------------------------------------------------------------------------------------
  Atualiza o valor exibido e a parte preenchida da barra de um controle
  --------------------------------------------------------------------------------------
*/
const updateSlider = (slider) => {
  const { min, max, valueAsNumber } = slider;
  const text = formatNumber(valueAsNumber);
  slider.closest('.field').querySelector('.field-value').textContent = text;
  slider.setAttribute('aria-valuetext', text);
  slider.style.setProperty('--fill', `${((valueAsNumber - min) / (max - min)) * 100}%`);
}

/*
  --------------------------------------------------------------------------------------
  Posiciona os controles em um dos perfis de exemplo
  --------------------------------------------------------------------------------------
*/
const fillExample = (exampleName) => {
  Object.entries(EXAMPLES[exampleName]).forEach(([name, value]) => {
    const slider = form.elements[name];
    slider.value = value;
    updateSlider(slider);
  });
  hideResult();
}

/*
  --------------------------------------------------------------------------------------
  Exibe o resultado da predição (com emblema), uma mensagem de erro (sem emblema)
  ou esconde o painel
  --------------------------------------------------------------------------------------
*/
const showResult = (className, label, level, text, badge = null) => {
  result.className = `card result ${className}`;
  const badgeImage = document.getElementById('resultBadge');
  badgeImage.hidden = !badge;
  if (badge) badgeImage.src = `images/${badge}`;

  document.getElementById('resultLabel').textContent = label;
  document.getElementById('resultLevel').textContent = level;
  document.getElementById('resultText').textContent = text;
  result.hidden = false;
  result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const hideResult = () => {
  result.hidden = true;
  comparisonPanel.hidden = true;
}

/*
  --------------------------------------------------------------------------------------
  Exibe o radar e a lista que comparam o jogador com os do nível previsto
  --------------------------------------------------------------------------------------
*/
const showComparison = ({ level, level_name: levelName, comparison }) => {
  // segue a ordem de FIELDS, para que atributos relacionados fiquem próximos
  const items = FIELDS.map((field) => ({
    ...field, ...comparison.find((item) => item.feature === field.name),
  }));

  drawRadar(document.getElementById('radar'), items.map((item) => ({
    feature: item.name, label: item.radarLabel, player: item.percentile, typical: item.typical_percentile,
  })));
  document.getElementById('typicalLegend').textContent = `${levelName} típico`;
  document.getElementById('comparisonTitle').textContent = `Comparação com os ${LEVEL_PLURALS[level]}`;

  const list = document.getElementById('comparisonList');
  list.replaceChildren(...items.map((item) => {
    const row = createElement('li', 'comparison-item');
    row.dataset.feature = item.name;
    row.append(
      createElement('strong', '', item.radarLabel),
      createElement('span', '', `à frente de ${item.level_percentile}% dos ${LEVEL_PLURALS[level]}`));
    return row;
  }));
  comparisonPanel.hidden = false;
}

// destaca o mesmo atributo no radar e na lista
const highlightFeature = (event) => {
  const feature = event.target.closest('[data-feature]')?.dataset.feature;
  comparisonPanel.querySelectorAll('[data-feature]').forEach((element) => {
    element.classList.toggle('active', element.dataset.feature === feature);
  });
}

/*
  --------------------------------------------------------------------------------------
  Envia a telemetria para a API (POST /predict) e exibe o nível previsto
  --------------------------------------------------------------------------------------
*/
const predict = async (event) => {
  event.preventDefault();
  hideResult();

  const telemetry = {};
  FIELDS.forEach(({ name }) => { telemetry[name] = form.elements[name].valueAsNumber; });

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  try {
    const response = await fetch(API + '/predict', {
      method: 'post',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(telemetry),
    });

    if (response.ok) {
      const data = await response.json();
      showComparison(data);
      showResult(`level-${data.level}`, 'Nível previsto', data.level_name,
        LEVEL_DETAILS[data.level], LEVEL_BADGES[data.level]);
    } else if (response.status === 422) {
      showResult('error', 'Dados inválidos', 'Verifique os campos', 'Há valores fora das faixas aceitas.');
    } else {
      showResult('error', 'Erro', 'Não foi possível classificar', 'Tente novamente em instantes.');
    }
  } catch (error) {
    console.error('Error:', error);
    await refresh();
    // a API está no ar, mas a resposta não pôde ser exibida
    hideResult();
    showResult('error', 'Erro', 'Resposta inesperada da API',
      'Execute o stop.bat e o run.bat para reiniciar a API e recarregue a página.');
  } finally {
    submitBtn.disabled = false;
  }
}

/*
  --------------------------------------------------------------------------------------
  Verifica se a API está disponível (GET /health) e alterna entre o conteúdo
  normal e o aviso de servidor offline
  --------------------------------------------------------------------------------------
*/
const refresh = async () => {
  let online = false;
  try {
    online = (await fetch(API + '/health')).ok;
  } catch (error) {
    console.error('Error:', error);
  }
  document.body.classList.toggle('offline', !online);
}

// abre a documentação da API (Swagger)
const openDocs = () => {
  window.open(API + '/', '_blank');
}

// carregamento inicial
createFields();
fillExample('intermediate');
form.addEventListener('submit', predict);
comparisonPanel.addEventListener('mouseover', highlightFeature);
comparisonPanel.addEventListener('mouseleave', highlightFeature);
// ao mover um controle, o resultado anterior deixa de valer
form.addEventListener('input', (event) => {
  updateSlider(event.target);
  hideResult();
});
refresh();

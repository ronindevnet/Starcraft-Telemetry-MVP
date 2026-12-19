/*
  --------------------------------------------------------------------------------------
  Gráfico de radar em SVG: compara o jogador com um jogador típico do nível previsto.
  Cada eixo vai de 0 (centro) a 100 (borda) e mostra a posição entre todos os jogadores.
  --------------------------------------------------------------------------------------
*/
const RADAR = { width: 440, height: 300, radius: 110, rings: [25, 50, 75, 100] };

const createSvg = (tag, attributes, text = '') => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  element.textContent = text;
  return element;
}

// converte eixo e valor (0 a 100) em coordenadas, começando do topo em sentido horário
const radarPoint = (index, total, value) => {
  const angle = (2 * Math.PI * index) / total - Math.PI / 2;
  const distance = (value / 100) * RADAR.radius;
  return {
    x: RADAR.width / 2 + distance * Math.cos(angle),
    y: RADAR.height / 2 + distance * Math.sin(angle),
  };
}

const radarPolygon = (values, className) => {
  const points = values.map((value, index) => radarPoint(index, values.length, value));
  return createSvg('polygon', { class: className, points: points.map(({ x, y }) => `${x},${y}`).join(' ') });
}

/*
  Desenha o radar. Cada item de axes tem: feature, label, player e typical (0 a 100).
*/
const drawRadar = (svg, axes) => {
  const total = axes.length;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${RADAR.width} ${RADAR.height}`);

  // grade: anéis e eixos
  RADAR.rings.forEach((ring) => svg.append(radarPolygon(axes.map(() => ring), 'radar-grid')));
  axes.forEach((axis, index) => {
    const end = radarPoint(index, total, 100);
    svg.append(createSvg('line', {
      class: 'radar-grid', x1: RADAR.width / 2, y1: RADAR.height / 2, x2: end.x, y2: end.y,
    }));
  });

  // as duas formas comparadas
  svg.append(
    radarPolygon(axes.map((axis) => axis.typical), 'radar-typical'),
    radarPolygon(axes.map((axis) => axis.player), 'radar-player'));

  // escala, ao longo do eixo vertical
  RADAR.rings.forEach((ring) => {
    const { x, y } = radarPoint(0, total, ring);
    svg.append(createSvg('text', { class: 'radar-scale', x: x + 5, y: y + 11 }, ring));
  });

  // pontos do jogador e nomes dos eixos, agrupados para o destaque com o mouse
  axes.forEach((axis, index) => {
    const point = radarPoint(index, total, axis.player);
    const label = radarPoint(index, total, 113);
    const side = Math.round(label.x - RADAR.width / 2);
    const anchor = side === 0 ? 'middle' : side > 0 ? 'start' : 'end';

    const group = createSvg('g', { class: 'radar-axis', 'data-feature': axis.feature });
    group.append(
      createSvg('circle', { class: 'radar-hit', cx: point.x, cy: point.y, r: 16 }),
      createSvg('circle', { class: 'radar-dot', cx: point.x, cy: point.y, r: 4.5 }),
      createSvg('text', { class: 'radar-label', x: label.x, y: label.y + 4, 'text-anchor': anchor }, axis.label));
    svg.append(group);
  });
}

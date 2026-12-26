// Version: v0.1
"use strict";

const Road = (() => {
  // Clave, etiqueta, unidad, base, mínimo, máximo y paso.
  const groups = [
    ["Distribución general", [
      ["hudWidth", "Ancho del HUD", "% total", 24, 20, 32, 0.5],
      ["road", "Ancho de carretera", "% juego", 43.5, 30, 65, 0.5],
      ["shoulder", "Banquinas", "px", 32, 0, 80, 1],
      ["playerY", "Centro vertical del jugador", "% alto", 77.5, 12, 88, 0.5]
    ]],
    ["Vehículos", [
      ["playerScale", "Escala del jugador", "%", 100, 50, 160, 1],
      ["trafficScale", "Escala del tráfico", "%", 100, 50, 160, 1],
      ["lateral", "Velocidad lateral máxima", "px/s", 920, 100, 2500, 10],
      ["smoothing", "Suavizado del mouse", "ms", 115, 0, 600, 5]
    ]],
    ["Carretera", [
      ["lanes", "Cantidad de carriles", "carriles", 2, 1, 3, 1],
      ["divider", "Grosor central", "px", 7, 1, 20, 1],
      ["edge", "Grosor lateral", "px", 7, 1, 20, 1],
      ["dash", "Longitud del segmento", "px", 81, 10, 200, 1],
      ["gap", "Separación entre segmentos", "px", 40, 5, 180, 1]
    ]],
    ["Entorno", [
      ["density", "Densidad de vegetación", "%", 100, 0, 200, 5],
      ["decorScale", "Escala de la decoración", "%", 100, 40, 160, 5],
      ["variation", "Variación de tamaños", "%", 22, 0, 60, 1],
      ["shadow", "Opacidad de las sombras", "%", 56, 0, 100, 1]
    ]],
    ["Movimiento y tráfico", [
      ["scroll", "Velocidad del escenario", "px/s", 270, 0, 1200, 5],
      ["count", "Vehículos de tráfico", "autos", 2, 0, 8, 1],
      ["minSpeed", "Velocidad relativa mínima", "px/s", 60, 0, 600, 5],
      ["maxSpeed", "Velocidad relativa máxima", "px/s", 130, 0, 600, 5]
    ]]
  ];
  const fields = groups.flatMap(([, rows]) => rows.map(([key, label, unit, base, min, max, step]) =>
    Object.freeze({ key, label, unit, base, min, max, step })));
  const defaults = Object.freeze(Object.fromEntries(fields.map(f => [f.key, f.base])));
  const screen = Object.freeze({ width: 1920, height: 1080 });
  const sizes = { playerScale: [80, 150], trafficScale: [68, 127.5] };

  function dimensions(key, value) {
    return sizes[key].map(v => v * value / 100);
  }

  function layout(p) {
    const width = screen.width * (1 - p.hudWidth / 100);
    const road = width * p.road / 100;
    const left = (width - road) / 2;
    return { width, height: screen.height, road, left, right: left + road,
      verge: left - p.shoulder, playerY: screen.height * p.playerY / 100,
      player: dimensions("playerScale", p.playerScale),
      traffic: dimensions("trafficScale", p.trafficScale) };
  }

  function randomSequence(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }

  return { groups, fields, defaults, screen, layout, dimensions, randomSequence,
    version: "v0.1", schema: 1 };
})();

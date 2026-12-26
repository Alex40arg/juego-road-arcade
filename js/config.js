// Version: v0.2.1
"use strict";

const Road = (() => {
  // Clave, etiqueta, unidad, base, mínimo, máximo y paso.
  const groups = [
    ["Distribución general", [
      ["hudWidth", "Ancho del HUD", "% total", 20, 20, 32, 0.5],
      ["road", "Ancho de carretera", "% juego", 40.5, 30, 65, 0.5],
      ["shoulder", "Banquinas", "px", 30, 0, 80, 1],
      ["playerY", "Centro vertical del jugador", "% alto", 80, 12, 88, 0.5]
    ]],
    ["Vehículos", [
      ["playerScale", "Escala del jugador", "%", 95, 50, 160, 1],
      ["trafficScale", "Escala del tráfico", "%", 110, 50, 160, 1]
    ]],
    ["Motor y velocidad", [
      ["cruise", "Crucero", "km/h", 210, 1, 400, 1],
      ["turboMax", "Máxima con turbo", "km/h", 250, 1, 400, 1],
      ["brakeSpeed", "Objetivo al frenar", "km/h", 60, 0, 400, 1],
      ["offroadMax", "Máxima fuera del asfalto", "km/h", 25, 0, 400, 1],
      ["acceleration", "Aceleración normal", "km/h/s", 70, 1, 500, 1],
      ["boost", "Aceleración con turbo", "km/h/s", 110, 1, 500, 1],
      ["braking", "Intensidad del freno", "km/h/s", 180, 1, 600, 1],
      ["coast", "Desaceleración sin turbo", "km/h/s", 55, 1, 500, 1],
      ["drag", "Desaceleración en terreno", "km/h/s", 260, 1, 800, 1],
      ["recovery", "Recuperación al volver", "km/h/s", 95, 1, 500, 1],
      ["scrollFactor", "Conversión a desplazamiento", "px/s por km/h", 8, 0.5, 24, 0.5]
    ]],
    ["Controles", [
      ["device", "Dispositivo activo", "dispositivo", "mouse", { mouse: "Mouse", keyboard: "Teclado", gamepad: "Gamepad" }],
      ["mouseSpeed", "Velocidad máxima del mouse", "px/s", 1500, 100, 2500, 10],
      ["smoothing", "Suavizado del mouse", "ms", 80, 0, 600, 5],
      ["keySpeed", "Velocidad máxima del teclado", "px/s", 1500, 100, 2500, 10],
      ["keyResponse", "Respuesta de dirección del teclado", "ms", 180, 5, 500, 5],
      ["keyRelease", "Desaceleración al soltar la tecla", "ms", 50, 5, 500, 5],
      ["stickSpeed", "Velocidad máxima del stick", "px/s", 1500, 100, 2500, 10],
      ["sensitivity", "Sensibilidad del stick", "%", 100, 10, 250, 5],
      ["deadzone", "Zona muerta del stick", "%", 15, 0, 80, 1],
      ["padSpeed", "Velocidad máxima del D-pad", "px/s", 600, 100, 2500, 10],
      ["padResponse", "Respuesta de dirección del D-pad", "ms", 100, 5, 500, 5],
      ["padRelease", "Desaceleración al soltar el D-pad", "ms", 50, 5, 500, 5]
    ]],
    ["Efectos visuales", [
      ["tilt", "Inclinación", "estado", "on", { on: "Habilitada", off: "Deshabilitada" }],
      ["angle", "Ángulo máximo", "°", 5, 0, 15, 0.5],
      ["tiltTime", "Suavizado de la inclinación", "ms", 110, 5, 600, 5]
    ]],
    ["Carretera", [
      ["lanes", "Cantidad de carriles", "carriles", 2, 1, 3, 1],
      ["divider", "Grosor central", "px", 7, 1, 20, 1],
      ["edge", "Grosor lateral", "px", 7, 1, 20, 1],
      ["dash", "Longitud del segmento", "px", 100, 10, 200, 1],
      ["gap", "Separación entre segmentos", "px", 130, 5, 180, 1]
    ]],
    ["Entorno", [
      ["density", "Densidad de vegetación", "%", 100, 0, 200, 5],
      ["decorScale", "Escala de la decoración", "%", 100, 40, 160, 5],
      ["variation", "Variación de tamaños", "%", 22, 0, 60, 1],
      ["shadow", "Opacidad de las sombras", "%", 56, 0, 100, 1]
    ]],
    ["Tráfico", [
      ["count", "Vehículos de tráfico", "autos", 2, 0, 8, 1],
      ["minSpeed", "Velocidad propia mínima", "km/h", 145, 0, 400, 1],
      ["maxSpeed", "Velocidad propia máxima", "km/h", 181, 0, 400, 1]
    ]]
  ];
  const fields = groups.flatMap(([, rows]) => rows.map(([key, label, unit, base, min, max, step]) =>
    Object.freeze(typeof min === "object" ? { key, label, unit, base, options: min } :
      { key, label, unit, base, min, max, step })));
  const speedOrders = [
    ["offroadMax", "cruise", "turboMax"], ["brakeSpeed", "cruise", "turboMax"], ["minSpeed", "maxSpeed"]
  ];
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
    const section = { center: width / 2, left, right: left + road, width: road,
      lanes: Array.from({ length: p.lanes }, (_, i) => left + (i + .5) * road / p.lanes) };
    return { width, height: screen.height, roadAt: y => section,
      verge: left - p.shoulder, playerY: screen.height * p.playerY / 100,
      player: dimensions("playerScale", p.playerScale),
      traffic: dimensions("trafficScale", p.trafficScale) };
  }

  function randomSequence(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }

  return { groups, fields, defaults, screen, layout, dimensions, randomSequence, speedOrders,
    version: "v0.2.1", schema: 3 };
})();

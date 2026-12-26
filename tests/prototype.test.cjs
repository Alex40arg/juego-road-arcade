// Version: v0.1
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Los scripts clásicos también se pueden evaluar sin abrir el navegador.
const files = ["config", "resources", "environment", "vehicles", "storage"];
const source = files.map(name => fs.readFileSync(path.join(__dirname, "../js", name + ".js"), "utf8"));
const Road = vm.runInNewContext([...source, "Road"].join("\n"));
const { defaults, layout, vehicles, storage } = Road;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " ≠ " + b);

test("Geometría virtual y proporciones de los vehículos en los extremos DEV", () => {
  for (const bound of ["min", "max", "base"]) {
    const params = Object.fromEntries(Road.fields.map(f => [f.key, f[bound]]));
    const g = layout(params);
    close(g.left, g.width - g.right);
    close(g.width, 1920 * (1 - params.hudWidth / 100));
    close(g.road, g.width * params.road / 100);
    assert.ok(g.verge > 0);
    for (const [w, h] of [g.player, g.traffic]) close(w / h, 80 / 150);
    assert.ok(g.playerY >= g.player[1] / 2 && g.playerY <= g.height - g.player[1] / 2);
  }
});

test("JSON completo, nombre y unidades. La base permanece inmutable", () => {
  const data = storage.encode(defaults, "Curva de prueba");
  const result = storage.decode(JSON.parse(JSON.stringify(data)));
  assert.equal(result.name, "Curva de prueba");
  assert.equal(Object.keys(result.params).length, 21);
  assert.deepEqual(result.params, defaults);
  result.params.lanes = 1;
  assert.equal(defaults.lanes, 2);
  assert(Object.isFrozen(defaults));
  for (const field of Road.fields) {
    assert.equal(data.parameters[field.key].unit, field.unit);
    for (const invalid of [field.max + field.step, field.min - field.step, field.min + field.step / 2, "1", null]) {
      const bad = structuredClone(data);
      bad.parameters[field.key].value = invalid;
      assert.throws(() => storage.decode(bad));
    }
  }
});

test("Rechazo de configuraciones incompatibles o incompletas", () => {
  for (const corrupt of [
    data => data.schemaVersion++,
    data => data.prototypeVersion = "v9",
    data => data.virtualResolution.height = 720,
    data => data.parameters.edge.unit = "%",
    data => delete data.parameters.gap,
    data => data.parameters.minSpeed.value = 200,
    data => data.presetName = "   "
  ]) {
    const data = storage.encode(defaults);
    corrupt(data);
    assert.throws(() => storage.decode(data));
  }
});

function simulate(fps, duration, params, target) {
  const g = layout(params);
  const v = vehicles.create();
  vehicles.configure(v, params, g);
  v.target = target;
  const env = { distance: 0, items: [] };
  for (let frame = 0; frame < Math.round(duration * fps); frame++) {
    vehicles.update(v, params, g, 1 / fps);
    Road.environment.update(env, params, 1 / fps);
  }
  return { v, env };
}

test("Scroll, tráfico y seguimiento independientes de la frecuencia", () => {
  const expected = simulate(60, .5, defaults, 450);
  for (const fps of [24, 30, 60, 120, 144]) {
    const { v, env } = simulate(fps, .5, defaults, 450);
    close(env.distance, defaults.scroll * .5);
    close(v.x, expected.v.x);
    for (const [i, car] of v.cars.entries()) close(car.y, expected.v.cars[i].y);
  }
});

test("La frecuencia tampoco altera el tráfico tras múltiples reciclajes", () => {
  const params = { ...defaults, count: 8 };
  const a = simulate(30, 90, params, 0);
  const b = simulate(144, 90, params, 0);
  for (const [i, car] of a.v.cars.entries()) {
    close(car.y, b.v.cars[i].y);
    close(car.speed, b.v.cars[i].speed);
  }
});

test("Efecto del límite lateral, suavizado, scroll y ambas velocidades relativas", () => {
  const run = changes => simulate(60, .5, { ...defaults, ...changes }, 300);
  close(run({ lateral: 100 }).v.x, 50);
  close(run({ smoothing: 0 }).v.x, 300);
  assert(run({ smoothing: 500 }).v.x < run({}).v.x);
  close(run({ scroll: 500 }).env.distance, 250);
  close(run({ scroll: 0 }).env.offset, 0);
  const car = run({}).v.cars[0];
  assert(run({ minSpeed: 0 }).v.cars[0].y < car.y);
  assert(run({ maxSpeed: 400 }).v.cars[0].y > car.y);
});

test("Reciclaje de tráfico y decoración fuera del área visible sin cambiar de objeto", () => {
  const g = layout(defaults);
  const v = vehicles.create();
  vehicles.configure(v, defaults, g);
  const car = v.cars[0];
  car.y = 1250;
  vehicles.update(v, defaults, g, .01);
  assert.equal(car, v.cars[0]);
  assert(car.y < -g.traffic[1] / 2);
  const item = { x: .4, y: 300, variation: .1, random: Road.randomSequence(4) };
  const env = { distance: 0, items: [item] };
  Road.environment.update(env, defaults, .1);
  close(item.y, 327);
  close(item.x, .4);
  close(item.variation, .1);
  item.y = 1699;
  Road.environment.update(env, defaults, .1);
  assert.equal(item, env.items[0]);
  assert(item.y < -500);
  assert.notEqual(item.x, .4);
});

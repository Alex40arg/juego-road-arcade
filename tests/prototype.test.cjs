// Version: v0.3
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Los scripts clásicos también se pueden evaluar sin abrir el navegador.
const files = ["config", "resources", "environment", "driving", "controls", "collisions", "vehicles", "storage"];
const source = files.map(name => fs.readFileSync(path.join(__dirname, "../js", name + ".js"), "utf8"));
const records = new Map();
const sandbox = { localStorage: { getItem: k => records.get(k), setItem: (k, v) => records.set(k, v) } };
const Road = vm.runInNewContext([...source, "Road"].join("\n"), sandbox);
const { defaults, layout, vehicles, storage } = Road;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " ≠ " + b);

test("Geometría virtual y proporciones de los vehículos en los extremos DEV", () => {
  for (const bound of ["min", "max", "base"]) {
    const params = Object.fromEntries(Road.fields.map(f => [f.key, f[bound]]));
    const g = layout(params);
    const road = g.roadAt(80);
    close(road.left, g.width - road.right);
    close(road.center, g.width / 2);
    assert.equal(road.lanes.length, params.lanes);
    road.lanes.forEach((x, i) => close(x, road.left + (i + .5) * road.width / params.lanes));
    close(g.width, 1920 * (1 - params.hudWidth / 100));
    close(road.width, g.width * params.road / 100);
    assert.ok(g.verge > 0);
    for (const [w, h] of [g.player, g.traffic]) close(w / h, 80 / 150);
    assert.ok(g.playerY >= g.player[1] / 2 && g.playerY <= g.height - g.player[1] / 2);
  }
});

test("JSON completo, nombre y unidades. La base permanece inmutable", () => {
  const data = storage.encode(defaults, "Curva de prueba");
  const result = storage.decode(JSON.parse(JSON.stringify(data)));
  assert.equal(result.name, "Curva de prueba");
  assert.equal(Object.keys(result.params).length, 64);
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
    data => data.prototypeVersion = "",
    data => data.virtualResolution.height = 720,
    data => data.parameters.edge.unit = "%",
    data => delete data.parameters.gap,
    data => data.parameters.minSpeed.value = 200,
    data => data.parameters.cruise.value = 310,
    data => data.parameters.brakeSpeed.value = 260,
    data => data.presetName = "   "
  ]) {
    const data = storage.encode(defaults);
    corrupt(data);
    assert.throws(() => storage.decode(data));
  }
});

const exported = JSON.parse(fs.readFileSync(path.join(__dirname, "../road_arcade_v0.1.json"), "utf8"));
const keysV1 = "hudWidth road shoulder playerY playerScale trafficScale lateral smoothing lanes divider edge dash gap density decorScale variation shadow count".split(" ");
const legacy = { ...exported, schemaVersion: 1, prototypeVersion: "v0.1", parameters: {
  ...Object.fromEntries(keysV1.map(key => [key, exported.parameters[key]])),
  scroll: { value: 1200, unit: "px/s" }, minSpeed: { value: 230, unit: "px/s" },
  maxSpeed: { value: 520, unit: "px/s" }
} };

test("Migración del archivo del usuario y coexistencia de esquemas sin reescribir presets", () => {
  const old = structuredClone(legacy);
  assert.deepEqual({ ...storage.decode(old).params }, { ...defaults, playerY: 80 });
  old.parameters.road.value = 50;
  old.presetName = "Anterior";
  const { params, migrated } = storage.decode(old);
  assert(migrated);
  close(params.road, 50);
  assert(!("scroll" in params));
  close(params.minSpeed, 145);
  close(params.maxSpeed, 181);
  const key = "road-arcade.presets.v1";
  records.set(key, JSON.stringify([old]));
  storage.savePresets([...storage.presets(), { params, name: "Nuevo" }]);
  assert.deepEqual(JSON.parse(records.get(key))[0], old);
  storage.save(params, "Nuevo");
  assert.deepEqual(storage.load().params, params);
  const data = storage.encode(params);
  data.prototypeVersion = "v0.9";
  assert.deepEqual(storage.decode(data).params, params);
  old.parameters.scroll.unit = "km/h";
  assert.throws(() => storage.decode(old));
});

function scene(changes = {}, fps = 60) {
  const p = { ...defaults, ...changes }, g = layout(p);
  const v = vehicles.create(), env = { distance: 0, items: [], offset: 0 };
  const neutral = { target: null, steer: 0, turbo: false, brake: false };
  vehicles.configure(v, p, g, neutral);
  function run(seconds, command = {}) {
    const input = { ...neutral, ...command };
    for (let i = 0; i < Math.round(seconds * fps); i++) {
      const travel = vehicles.update(v, p, g, input, 1 / fps);
      Road.environment.update(env, travel);
    }
  }
  return { run, v, env, player: v.player, g, p };
}

test("Arranque, crucero, turbo, freno prioritario, recuperación y distancias integradas", () => {
  const { run, player, env } = scene({ cruise: 210, turboMax: 250, brakeSpeed: 60 });
  close(player.speed, 0);
  run(1);
  close(player.speed, 70);
  close(env.distance, 280);
  run(2);
  close(player.speed, 210);
  close(env.distance, 2520);
  run(1);
  close(env.distance, 4200);
  run(.2, { turbo: true });
  assert(player.turbo);
  close(player.speed, 232);
  run(1, { turbo: true });
  close(player.speed, 250);
  const distance = env.distance;
  run(1, { turbo: true });
  close(env.distance - distance, 2000);
  run(.2);
  close(player.speed, 239);
  run(1);
  close(player.speed, 210);
  run(.5, { turbo: true, brake: true });
  assert(player.brake && !player.turbo);
  close(player.speed, 120);
  run(1, { brake: true });
  close(player.speed, 60);
  run(1);
  close(player.speed, 130);
  run(2);
  close(player.speed, 210);
});

test("Huella, histéresis en ambos bordes y penalización con turbo sostenido", () => {
  for (const side of [-1, 1]) {
    const { run, player, g } = scene({ smoothing: 0, cruise: 210, collisions: "off" });
    run(4);
    const edge = fraction => side * (g.roadAt(g.playerY).width / 2 + (fraction - .5) * g.player[0]);
    run(.5, { target: edge(.31) });
    assert(!player.offroad);
    run(.1, { target: edge(.42), turbo: true });
    assert(player.offroad && !player.turbo);
    close(player.outside, .42);
    assert(player.speed > 25 && player.speed < 210);
    run(1, { target: edge(.31), turbo: true });
    assert(player.offroad);
    close(player.speed, 25);
    run(.1, { target: edge(.19) });
    assert(!player.offroad && player.recovering);
    close(player.speed, 34.5);
    run(2, { target: 0 });
    close(player.speed, 210);
  }
});

test("El tráfico usa la geometría en su altura y se recicla arriba y abajo fuera de la vista", () => {
  const { run, v, g, player } = scene({ minSpeed: 150, maxSpeed: 150, cruise: 210, collisions: "off" });
  g.roadAt = y => ({ left: 400, right: 1000, lanes: [500 + y / 10, 800] });
  const car = v.cars[0];
  run(.1);
  close(car.y, 407 + (3.5 - 150) * .8);
  close(car.x, 500 + car.y / 10);
  car.y = -g.traffic[1] - 35;
  run(1 / 60);
  assert(car.y > g.height + g.traffic[1] / 2);
  player.speed = 210;
  car.y = g.height + g.traffic[1] + 35;
  run(1 / 60);
  assert(car.y < -g.traffic[1] / 2);
  assert.equal(v.cars[0], car);
  car.y = 100;
  run(1);
  close(car.y, 580);
  run(1, { brake: true });
  assert(car.y < 580);
});

test("Suelo detenido y reciclaje de decoración", () => {
  const { run, env, v } = scene({ brakeSpeed: 0 });
  const item = { x: .4, y: 300, variation: .1, random: Road.randomSequence(4) };
  env.items.push(item);
  run(.1, { brake: true });
  close(env.distance, 0);
  close(item.y, 300);
  assert(v.cars[0].y < 407);
  Road.environment.update(env, 27);
  close(item.y, 327);
  close(item.x, .4);
  close(item.variation, .1);
  item.y = 1699;
  Road.environment.update(env, 27);
  assert.equal(item, env.items[0]);
  assert(item.y < -500);
  assert.notEqual(item.x, .4);
});

test("Misma conducción, inclinación y tráfico durante 90 s a 24, 30, 60, 120 y 144 Hz", () => {
  function simulate(fps) {
    const { run, v, env } = scene({ count: 8, collisions: "off" }, fps);
    run(3);
    run(1, { target: -450, turbo: true });
    run(.5, { target: 150 });
    run(13, { brake: true });
    run(72.5, { target: 75, turbo: true });
    return [env.distance, v.player.x, v.player.speed, v.tilt, ...v.cars.map(car => car.y)];
  }
  const reference = simulate(60);
  for (const fps of [24, 30, 120, 144]) simulate(fps).forEach((n, i) => close(n, reference[i]));
});

test("Dirección, retorno, inversión suave y efecto visual sin modificar la física", () => {
  const a = scene({ device: "keyboard" }), b = scene({ device: "keyboard", tilt: "off" });
  for (const { run, player, v, p } of [a,b]) {
    run(.1, { steer: 1 });
    assert(player.x > 0 && player.lateralSpeed < p.keySpeed);
    const speed = player.lateralSpeed;
    run(1 / 60, { steer: -1 });
    assert(player.lateralSpeed < speed && player.lateralSpeed > 0);
    assert(p.tilt === "off" ? v.tilt === 0 : v.tilt > 0 && v.tilt < 5);
    run(.2, { steer: -1 });
    assert(player.lateralSpeed < 0);
    run(2);
    assert(Math.abs(v.tilt) < .001);
  }
  close(a.player.x, b.player.x);
  const mouse = scene({ mouseSpeed: 100 });
  mouse.run(.5, { target: 300 });
  close(mouse.player.x, 50);
});

test("Gamepad simulado, sensibilidad, zona muerta, cruceta, gatillos y Start", () => {
  const pad = { axes: [.1], buttons: Array.from({ length: 16 }, () => ({ value: 0 })) };
  const read = p => Road.controls.readPad(pad, { ...defaults, ...p });
  close(read().steer, 0);
  close(read({ deadzone: 0, sensitivity: 150 }).steer, .15);
  pad.axes[0] = -.575;
  close(read().steer, -.35);
  close(read({ sensitivity: 100 }).steer, -.5);
  for (const i of [6,7,9,15]) pad.buttons[i].value = 1;
  const input = read();
  assert(input.brake && input.turbo && input.start);
  close(input.steer, 1);
});

test("Los seis ritmos, el factor y los límites propios se pueden ajustar por separado", () => {
  const { run, player, env, v } = scene({ acceleration: 50, boost: 90, coast: 40,
    braking: 200, drag: 300, recovery: 100, scrollFactor: 4, minSpeed: 100, maxSpeed: 200,
    cruise: 180, turboMax: 300, offroadMax: 30, brakeSpeed: 0, smoothing: 0, collisions: "off" });
  close(v.cars[0].speed, 172);
  close(v.cars[1].speed, 124);
  run(1);
  close(player.speed, 50);
  close(env.distance, 100);
  run(3);
  run(1, { turbo: true });
  close(player.speed, 270);
  run(1);
  close(player.speed, 230);
  run(.5, { brake: true });
  close(player.speed, 130);
  player.x = 500;
  run(.2);
  close(player.speed, 70);
  run(1);
  close(player.speed, 30);
  run(.5, { brake: true });
  close(player.speed, 0);
  player.x = 0;
  run(.5);
  close(player.speed, 50);
});

test("Cambiar de dispositivo, pausar, perder foco o desconectar no deja entradas activas", () => {
  const canvas = new EventTarget(), win = new EventTarget();
  const pads = [];
  Object.assign(sandbox, { window: win, document: new EventTarget(), navigator: { getGamepads: () => pads } });
  canvas.getBoundingClientRect = () => ({ left: 100, width: 1000 });
  const send = (target, type, props) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), props));
  const { v, g, p } = scene();
  const state = { vehicles: v, layout: g, params: p, paused: false, editing: false };
  const controls = Road.controls.bind(canvas, state, () => {
    state.paused = !state.paused;
    controls.clear();
  }, () => {});
  const { input, poll, clear } = controls;
  send(canvas, "mousedown", { button: 0, buttons: 1, clientX: 600 });
  send(canvas, "pointermove", { buttons: 1, clientX: 700 });
  assert(input.turbo && input.target > 0);
  send(canvas, "mousedown", { button: 2, buttons: 3, clientX: 500 });
  assert(input.brake && input.turbo && input.target < 0);
  send(win, "mouseup", { button: 2 });
  assert(!input.brake && input.turbo);
  send(canvas, "pointerleave");
  assert(!input.turbo && input.target === null);
  assert(!send(canvas, "contextmenu"));
  p.device = "keyboard";
  clear();
  send(win, "keydown", { code: "KeyA" });
  send(win, "keydown", { code: "Space" });
  send(canvas, "mousedown", { button: 2, buttons: 2, clientX: 600 });
  assert(input.steer === -1 && input.turbo && !input.brake);
  send(win, "blur");
  send(win, "focus");
  send(win, "keydown", { code: "Space", repeat: true });
  assert(input.steer === 0 && !input.turbo);
  send(win, "keydown", { code: "ArrowDown" });
  send(win, "keydown", { code: "Escape" });
  assert(state.paused && !input.brake);
  send(win, "keydown", { code: "Escape" });
  p.device = "gamepad";
  clear();
  const pad = { index: 2, mapping: "", axes: [1], buttons: [], connected: true };
  pads.push(pad);
  send(win, "gamepadconnected", { gamepad: pad });
  poll();
  assert.equal(input.steer, 0);
  pad.mapping = "standard";
  pad.axes[0] = 0;
  poll();
  pad.buttons[6] = { pressed: true };
  poll();
  assert(input.brake);
  send(win, "gamepaddisconnected", { gamepad: pad });
  assert(state.paused && !input.brake);
});

test("Esquema 2 del usuario, límites heredados y exportación de esquema 4", () => {
  const old = structuredClone(exported);
  old.parameters.lateral.value = 920;
  const { params, from } = storage.decode(old);
  assert.equal(from, 2);
  for (const [key, item] of Object.entries(old.parameters)) {
    if (key !== "lateral") assert.equal(params[key], item.value);
  }
  for (const key of ["mouseSpeed", "keySpeed", "stickSpeed"]) close(params[key], 920);
  close(params.padSpeed, 600);
  params.padResponse = 130;
  params.padRelease = 70;
  params.keySpeed = 880;
  const data = storage.encode(params);
  assert.equal(data.prototypeVersion, "v0.3");
  assert.equal(data.schemaVersion, 4);
  assert.deepEqual(storage.decode(JSON.parse(JSON.stringify(data))).params, params);
  storage.save(params);
  assert.deepEqual(storage.load().params, params);
  old.parameters.lateral.unit = "km/h";
  assert.throws(() => storage.decode(old));
});

test("Cada límite actúa solo sobre su dirección, con inclinación relativa al máximo", () => {
  const modes = [
    ["mouse", "mouseSpeed", { target: 600 }], ["keyboard", "keySpeed", { steer: 1 }],
    ["gamepad", "stickSpeed", { steer: 1 }], ["gamepad", "padSpeed", { steer: 1, dpad: true }]
  ];
  for (const [device, speed, command] of modes) {
    const run = changes => {
      const s = scene({ device, ...changes }, 120);
      s.run(.1, command);
      return s;
    };
    const base = run({});
    for (const [, key] of modes) {
      const other = run({ [key]: 300 });
      close(other.player.x, base.player.x * (key === speed ? 300 / defaults[key] : 1));
      close(other.v.tilt, base.v.tilt);
    }
  }
});

test("D-pad gradual, inversión, prioridad sobre stick, retorno y pulsación breve", () => {
  const pad = { axes: [-1], buttons: Array.from({ length: 16 }, () => ({ value: 0 })) };
  const { run, p, player, v } = scene({ device: "gamepad", sensitivity: 100, collisions: "off" }, 120);
  const tick = n => run(n / 120, Road.controls.readPad(pad, p));
  pad.buttons[15].value = 1;
  tick(1);
  assert(player.lateralSpeed > 0 && player.lateralSpeed < 50);
  tick(59);
  assert(player.lateralSpeed > 590 && player.lateralSpeed < 600 && v.tilt < 5);
  pad.buttons[15].value = 0;
  tick(1);
  assert(player.lateralSpeed > 200 && player.lateralSpeed < 590);
  tick(60);
  close(player.lateralSpeed, -1500);
  pad.buttons[15].value = 1;
  tick(1);
  assert(player.lateralSpeed > -1500 && player.lateralSpeed < -1200);
  tick(30);
  pad.buttons[15].value = 0;
  pad.buttons[14].value = 1;
  tick(1);
  assert(player.lateralSpeed > 0);
  tick(20);
  assert(player.lateralSpeed < 0);
  const tap = scene({ device: "gamepad" }, 120);
  tap.run(.05, { steer: 1, dpad: true });
  const before = tap.player.lateralSpeed;
  tap.run(.05);
  close(tap.player.lateralSpeed, before / Math.E);
  tap.run(.5);
  close(tap.player.lateralSpeed, 0);
  assert(tap.player.x > 0 && tap.player.x < 25);
});

test("Base v0.3, esquema 3 real y conservación de presets con cuatro límites distintos", () => {
  const old = JSON.parse(fs.readFileSync(path.join(__dirname, "../road_arcade_v0.2.1.json"), "utf8"));
  const result = storage.decode(old);
  assert.equal(result.from, 3);
  assert.equal(result.params.device, "gamepad");
  assert.equal(defaults.device, "mouse");
  assert.deepEqual({ ...result.params, device: "mouse" }, { ...defaults });
  old.parameters.keySpeed.value = 820;
  old.parameters.stickSpeed.value = 1180;
  old.presetName = "Mando";
  const key = "road-arcade.presets.v1";
  records.set(key, JSON.stringify([old]));
  const list = storage.presets();
  assert.deepEqual(["mouseSpeed","keySpeed","stickSpeed","padSpeed"].map(k => list[0].params[k]),
    [1500, 820, 1180, 600]);
  const custom = { ...defaults, sideDamage: 9, protection: 50, showHitboxes: "on", invulnerable: "on" };
  storage.savePresets([...list, { name: "Prueba", params: custom }]);
  assert.deepEqual(JSON.parse(records.get(key))[0], old);
  assert.deepEqual({ ...storage.presets()[1].params }, custom);
  storage.save({ ...custom, integrity: 34, speed: 12, hits: {} });
  assert.deepEqual({ ...storage.load().params }, custom);
});

const neutral = { target: null, steer: 0, turbo: false, brake: false };
function lane(changes = {}, fps = 120) {
  const s = scene({ count: 1, lanes: 1, minSpeed: 150, maxSpeed: 150, ...changes }, fps);
  s.car = s.v.cars[0];
  s.w = (s.g.playerBox[0] + s.g.trafficBox[0]) / 2;
  s.h = (s.g.playerBox[1] + s.g.trafficBox[1]) / 2;
  s.simulate = (type, difference = 0) =>
    Road.collisions.impact(s.v, s.p, s.g, neutral, type, difference, 1);
  return s;
}

test("Barrido longitudinal en ambos sentidos a 400 km/h, 24 px/s por km/h y cajas mínimas", () => {
  for (const ahead of [true, false]) {
    const speed = ahead ? 0 : 400;
    const s = lane({ cruise: 400, turboMax: 400, minSpeed: speed, maxSpeed: speed, scrollFactor: 24,
      playerScale: 50, trafficScale: 50, playerBoxLength: 30, trafficBoxLength: 30 });
    s.car.y = s.g.playerY + (ahead ? -40 : 40);
    s.player.speed = ahead ? 400 : 0;
    assert(2 * s.h < 80);
    s.run(1/120, { brake: !ahead });
    assert.equal(s.v.hits.last.type, "longitudinal");
    close(s.v.hits.last.damage, 40);
    close(s.v.hits.last.lost, ahead ? 180 : 0);
    close(s.car.y, s.g.playerY + (ahead ? -s.h : s.h));
    assert.equal(s.car.contact, ahead ? 2 : -2);
  }
});

test("Cara de entrada en un cruce diagonal y cajas independientes sin sombra ni inclinación", () => {
  for (const lateral of [true, false]) {
    const s = lane({ mouseSpeed: 2400, smoothing: 0, minSpeed: 100, maxSpeed: 100, angle: 15 });
    close(s.g.playerBox[0], 76 * .85);
    close(s.g.trafficBox[1], 140.25 * .9);
    s.player.speed = 250;
    s.player.x = s.w + (lateral ? 15 : 5);
    s.car.y = s.g.playerY - s.h - 5;
    s.run(1/120, { target: 0 });
    assert.equal(s.v.hits.last.type, lateral ? "lateral" : "longitudinal");
    close(s.v.hits.last.damage, lateral ? 9 : 26);
    close(s.v.hits.last.lost, lateral ? 37.5 : 112.5);
  }
  for (const key of ["playerBoxWidth","trafficBoxWidth","playerBoxLength","trafficBoxLength"]) {
    const s = lane({ [key]: 30 });
    s.v.tilt = 14;
    s.player.x = key.endsWith("Width") ? s.w + 1 : 0;
    s.car.y = s.g.playerY - (key.endsWith("Length") ? s.h + 1 : 0);
    s.player.speed = 150;
    s.run(1/120);
    close(s.v.hits.count, 0);
    s.p[key] = 90;
    const g = layout(s.p);
    vehicles.configure(s.v, s.p, g, neutral);
    vehicles.update(s.v, s.p, g, neutral, 1/120);
    close(s.v.hits.count, 1);
  }
});

test("Roce sostenido, separación, reentrada protegida y posterior impacto válido", () => {
  const s = lane({ cruise: 150, sideLoss: 0, performancePenalty: 0, bounce: 0, smoothing: 0 });
  s.player.speed = 150;
  s.player.x = s.w + 1;
  s.car.y = s.g.playerY;
  const press = { target: 0 }, leave = { target: 120 };
  s.run(2, press);
  close(s.player.x, s.w);
  close(s.v.hits.count, 1);
  close(s.player.integrity, 95);
  s.run(.1, leave);
  assert.equal(s.car.contact, 0);
  s.run(.1, press);
  close(s.v.hits.count, 2);
  s.run(.1, leave);
  s.run(2, press);
  close(s.v.hits.count, 2);
  close(s.player.x, s.w);
  s.run(.1, leave);
  s.run(.1, press);
  close(s.v.hits.count, 3);
  close(s.player.integrity, 85);
});

test("Protección por tiempo simulado, pausa, reciclaje y desactivación", () => {
  const s = lane({ bounce: 0 });
  assert(s.simulate("lateral"));
  s.run(.5);
  for (let i = 0; i < 1000; i++) vehicles.update(s.v, s.p, s.g, neutral, 0);
  close(s.v.hits.elapsed, 500);
  assert(!s.simulate("longitudinal"));
  s.run(.4);
  assert(s.simulate("longitudinal"));
  s.car.contact = 1;
  s.car.y = -s.g.traffic[1] - 35;
  s.run(1/120);
  assert(s.car.y > s.g.height);
  close(s.car.contact, 0);
  s.car.y = s.g.playerY;
  s.p.collisions = "off";
  vehicles.configure(s.v, s.p, s.g, neutral);
  s.run(2);
  close(s.car.contact, 0);
  close(s.v.hits.count, 2);
});

test("Invulnerabilidad, pérdida de velocidad, recuperación y rebote gradual limitado", () => {
  const s = lane({ invulnerable: "on", bounce: 36, bounceTime: 200, flash: "off" });
  s.player.speed = 250;
  s.car.y = s.g.playerY - s.h - 1;
  s.run(1/120);
  close(s.player.integrity, 100);
  close(s.player.speed, 137.5);
  close(s.player.x, 0);
  close(s.v.hits.last.damage, 0);
  assert.equal(s.v.hits.flashAge, Infinity);
  s.run(.1);
  close(s.player.x, 27);
  close(s.player.speed, 144.5);
  s.run(.1);
  close(s.player.x, 36);
  s.run(2, { target: 120 });
  close(s.player.speed, 250);
  s.player.x = (s.g.width - s.g.player[0]) / 2 - 3;
  assert(s.simulate("lateral"));
  s.run(.2);
  close(s.player.x, (s.g.width - s.g.player[0]) / 2);
});

test("Rendimiento lineal sin acumulación, reparación y destrucción con turbo", () => {
  const s = lane({ protection: 0, damageCap: 100, rearDamage: 50, sideDamage: 30, bounce: 0 });
  s.car.y = 50;
  s.player.speed = 250;
  s.simulate("longitudinal");
  close(s.player.cruise, 187.5);
  close(s.player.turboMax, 225);
  for (let i = 0; i < 100; i++) Road.driving.configure(s.player, s.p, s.g, neutral);
  close(s.player.cruise, 187.5);
  s.simulate("lateral");
  close(s.player.cruise, 150);
  close(s.player.turboMax, 180);
  s.player.integrity = 100;
  Road.driving.configure(s.player, s.p, s.g, neutral);
  close(s.player.cruise, 250);
  close(s.player.turboMax, 300);
  s.run(.1, { turbo: true });
  assert(s.player.turbo);
  s.simulate("longitudinal", 400);
  close(s.player.integrity, 0);
  close(s.player.speed, 0);
  const before = JSON.stringify([s.v, s.env]);
  s.run(1, { turbo: true, target: 500 });
  assert(!s.player.turbo && !s.simulate("lateral"));
  assert.equal(JSON.stringify([s.v, s.env]), before);
});

test("Impactos y respuesta idénticos a 24, 30, 60, 120 y 144 Hz", () => {
  const result = fps => {
    const s = lane({ invulnerable: "on" }, fps);
    s.run(5);
    s.run(2, { target: -130 });
    s.run(12, { target: 0, turbo: true });
    assert(s.v.hits.count > 1);
    return [s.v.hits.count, s.player.x, s.player.speed, s.car.y, s.v.hits.elapsed, s.env.distance];
  };
  const expected = result(60);
  for (const fps of [24,30,120,144]) result(fps).forEach((n, i) => close(n, expected[i]));
});

test("Un cruce diagonal que sale de un eje antes de entrar en el otro no penaliza", () => {
  const s = lane({ smoothing: 0, mouseSpeed: 2400, minSpeed: 100, maxSpeed: 100 });
  s.player.speed = 250;
  s.player.x = s.w + 15;
  s.car.y = s.g.playerY + s.h - 5;
  s.run(1/120, { target: 0 });
  close(s.v.hits.count, 0);
  close(s.car.contact, 0);
});

test("Contacto longitudinal continuo sin protección y sin bloqueo de la dirección", () => {
  const s = lane({ minSpeed: 0, maxSpeed: 0, bounce: 0, protection: 0, smoothing: 0 });
  s.player.speed = 250;
  s.car.y = s.g.playerY - s.h - 1;
  s.run(3);
  close(s.v.hits.count, 1);
  close(s.car.y, s.g.playerY - s.h);
  s.run(.2, { target: -150 });
  close(s.player.x, -150);
  close(s.car.contact, 0);
  assert(s.car.y > s.g.playerY);
});

test("Ciclo principal, simulación DEV, pausa, reparación y reinicio completo con la configuración activa", async () => {
  const element = Object.assign(new EventTarget(), {
    style: {}, classList: { toggle() {} }, querySelector: () => ({ setAttribute() {} })
  });
  const elements = { pause: new EventTarget(), restart: new EventTarget() };
  elements.pause.querySelector = element.querySelector;
  let frame, state, apply, tools;
  const context = {
    window: new EventTarget(), document: { getElementById: id => elements[id] || element },
    innerWidth: 1366, innerHeight: 768, requestAnimationFrame: callback => { frame = callback; },
    console: { error(error) { throw error; } }
  };
  const app = vm.runInNewContext([...source, "Road"].join("\n"), context);
  const tiles = {};
  const makeEnvironment = app.environment.create;
  app.environment.create = previous => makeEnvironment(previous || tiles);
  app.resources.load = async () => ({});
  app.controls.bind = () => ({ input: neutral, poll() {}, clear() {} });
  app.renderer = () => ({ resize() {}, draw() {} });
  app.hud = () => () => {};
  app.dev = (s, set, clear, actions) => {
    state = s;
    apply = set;
    tools = actions;
    return () => {};
  };
  await vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/main.js"), "utf8"), context);
  const params = { ...defaults, sideDamage: 24, damageCap: 100, rearDamage: 100, count: 3 };
  apply(params);
  const snapshot = () => JSON.stringify([state.vehicles, state.environment]);
  const initial = snapshot();
  frame(0);
  frame(250);
  assert(state.environment.distance > 0);
  elements.pause.dispatchEvent(new Event("click"));
  assert(tools.simulate("lateral"));
  close(state.vehicles.player.integrity, 76);
  const paused = snapshot();
  frame(3000);
  frame(9000);
  assert.equal(snapshot(), paused);
  assert(!tools.simulate("longitudinal"));
  tools.repair();
  close(state.vehicles.player.integrity, 100);
  close(state.vehicles.player.cruise, 250);
  close(state.vehicles.hits.count, 1);
  state.vehicles.cars[0].contact = 2;
  state.vehicles.player.x = 33;
  tools.restart();
  assert(state.paused && state.params === params && state.environment.tiles === tiles);
  assert.equal(snapshot(), initial);
  assert(tools.simulate("longitudinal"));
  close(state.vehicles.player.integrity, 0);
  elements.restart.dispatchEvent(new Event("click"));
  assert.equal(snapshot(), initial);
  assert.deepEqual(params, { ...defaults, sideDamage: 24, damageCap: 100, rearDamage: 100, count: 3 });
});

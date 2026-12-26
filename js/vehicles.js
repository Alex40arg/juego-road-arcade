// Version: v0.1
"use strict";

Road.vehicles = (() => {
  const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
  const limit = g => (g.width - g.player[0]) / 2;

  function create() {
    return { x: 0, target: 0, cars: [] };
  }

  function configure(v, p, g) {
    v.x = clamp(v.x, limit(g));
    v.target = clamp(v.target, limit(g));
    if (v.cars.length > p.count) v.cars.length = p.count;
    while (v.cars.length < p.count) {
      const i = v.cars.length;
      const random = Road.randomSequence(681 + i * 1739);
      v.cars.push({
        sprite: i % 2 ? "yellow" : "red",
        y: [407, 182, 705, 500, 985, 814, 104, 1040][i],
        lane: i, random, speedFactor: i === 0 ? .72 : i === 1 ? .24 : random()
      });
    }
    for (const car of v.cars) {
      car.x = g.left + (car.lane % p.lanes + .5) * g.road / p.lanes;
      car.speed = p.minSpeed + (p.maxSpeed - p.minSpeed) * car.speedFactor;
    }
  }

  function bind(canvas, state) {
    canvas.addEventListener("pointermove", event => {
      if (state.paused || state.editing || event.buttons) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - .5) * state.layout.width;
      state.vehicles.target = clamp(x, limit(state.layout));
    });
  }

  // Solución por tramos. Si alcanza el umbral a mitad de un cuadro,
  // emplear el tiempo restante en el tramo exponencial.
  function follow(v, p, dt) {
    const dx = v.target - v.x;
    const distance = Math.abs(dx);
    const tau = p.smoothing / 1000;
    const linear = Math.max(0, distance - p.lateral * tau);
    const travel = Math.min(linear, p.lateral * dt);
    const time = Math.max(0, dt - travel / p.lateral);
    const rest = tau ? (distance - travel) * Math.exp(-time / tau) : distance - travel;
    v.x = v.target - Math.sign(dx) * rest;
  }

  function update(v, p, g, dt) {
    follow(v, p, dt);
    for (const car of v.cars) {
      const exit = g.height + g.traffic[1];
      let remaining = dt;
      // Aplicar la nueva velocidad solo al tiempo posterior a la salida.
      while (car.y + car.speed * remaining > exit) {
        if (car.speed) remaining -= Math.max(0, exit - car.y) / car.speed;
        car.y = -g.traffic[1] - 36 - car.random() * 80;
        car.speedFactor = car.random();
        car.speed = p.minSpeed + (p.maxSpeed - p.minSpeed) * car.speedFactor;
      }
      car.y += car.speed * remaining;
    }
  }

  return { create, configure, bind, update };
})();

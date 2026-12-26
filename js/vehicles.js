// Version: v0.2.1
"use strict";

Road.vehicles = (() => {
  const step = 1 / 120;

  function create() {
    return { player: Road.driving.create(), cars: [], remainder: 0, tilt: 0 };
  }

  function place(car, g) {
    const lanes = g.roadAt(car.y).lanes;
    car.x = lanes[car.lane % lanes.length];
  }

  function configure(v, p, g, input) {
    Road.driving.configure(v.player, p, g, input);
    if (p.tilt === "off") v.tilt = 0;
    v.tilt = Math.max(-p.angle, Math.min(p.angle, v.tilt));
    if (v.cars.length > p.count) v.cars.length = p.count;
    while (v.cars.length < p.count) {
      const i = v.cars.length;
      v.cars.push({
        sprite: i % 2 ? "yellow" : "red",
        y: [407, 182, 705, 500, 985, 814, 104, 1040][i],
        lane: i, speedFactor: i === 0 ? .72 : i === 1 ? .24 : Road.randomSequence(681 + i * 1739)()
      });
    }
    for (const car of v.cars) {
      place(car, g);
      car.speed = p.minSpeed + (p.maxSpeed - p.minSpeed) * car.speedFactor;
    }
  }

  function update(v, p, g, input, dt) {
    v.remainder += dt;
    let travel = 0;
    // El paso fijo mantiene el mismo cruce de bordes y respuesta a distintas frecuencias.
    while (v.remainder + 1e-10 >= step) {
      v.remainder -= step;
      const advance = Road.driving.update(v.player, p, g, input, step);
      travel += advance;
      const fraction = Math.max(-1, Math.min(1, v.player.lateralSpeed / v.player.lateralMax));
      const angle = p.tilt === "on" ? p.angle * fraction : 0;
      v.tilt += (angle - v.tilt) * (1 - Math.exp(-step * 1000 / p.tiltTime));
      const margin = g.traffic[1] + 36;
      const period = g.height + 2 * margin;
      for (const car of v.cars) {
        car.y += advance - car.speed * p.scrollFactor * step;
        if (car.y > g.height + margin) car.y -= period;
        else if (car.y < -margin) car.y += period;
        place(car, g);
      }
    }
    return travel;
  }

  return { create, configure, update };
})();

// Version: v0.2
"use strict";

Road.driving = (() => {
  const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
  const limit = g => (g.width - g.player[0]) / 2;

  function create() {
    return { x: 0, lateralSpeed: 0, speed: 0, targetSpeed: 0, cruise: 0, turboMax: 0,
      turbo: false, brake: false, offroad: false, outside: 0, recovering: false };
  }

  function surface(v, g) {
    // Tres franjas de la huella sin rotar. En recta el solapamiento es exacto.
    const [width, height] = g.player;
    const x = g.width / 2 + v.x;
    let inside = 0;
    for (let i = -1; i <= 1; i++) {
      const road = g.roadAt(g.playerY + i * height / 3);
      inside += Math.max(0, Math.min(road.right, x + width / 2) - Math.max(road.left, x - width / 2));
    }
    v.outside = 1 - inside / (3 * width);
    if (!v.offroad && v.outside >= .4) {
      v.offroad = true;
      v.recovering = false;
    } else if (v.offroad && v.outside <= .2) {
      v.offroad = false;
      v.recovering = true;
    }
  }

  function goal(v, p, input) {
    v.cruise = p.cruise;
    v.turboMax = p.turboMax;
    v.brake = input.brake;
    v.turbo = input.turbo && !v.brake && !v.offroad;
    v.targetSpeed = v.brake ? p.brakeSpeed : v.turbo ? v.turboMax : v.cruise;
    if (v.offroad) v.targetSpeed = Math.min(v.targetSpeed, p.offroadMax);
  }

  function configure(v, p, g, input) {
    v.x = clamp(v.x, limit(g));
    surface(v, g);
    goal(v, p, input);
  }

  function steer(v, p, g, input, dt) {
    const start = v.x;
    if (input.target !== null) {
      const dx = clamp(input.target, limit(g)) - start;
      const tau = p.smoothing / 1000;
      const step = tau ? dx * (1 - Math.exp(-dt / tau)) : dx;
      v.x += clamp(step, p.lateral * dt);
    } else {
      const time = input.steer ? p.keyResponse : p.keyRelease;
      const response = p.device === "keyboard" ? 1 - Math.exp(-dt * 1000 / time) : 1;
      const speed = v.lateralSpeed + (p.lateral * input.steer - v.lateralSpeed) * response;
      v.x = clamp(start + speed * dt, limit(g));
    }
    v.lateralSpeed = (v.x - start) / dt;
  }

  function update(v, p, g, input, dt) {
    steer(v, p, g, input, dt);
    surface(v, g);
    goal(v, p, input);
    const before = v.speed;
    const delta = v.targetSpeed - before;
    const rate = delta < 0 ? (v.offroad ? p.drag : v.brake ? p.braking : p.coast)
      : (v.recovering ? p.recovery : v.turbo ? p.boost : p.acceleration);
    const ramp = Math.min(dt, Math.abs(delta) / rate);
    v.speed = ramp < dt ? v.targetSpeed : before + Math.sign(delta) * rate * ramp;
    if (v.speed >= v.targetSpeed) v.recovering = false;
    // Integrar la rampa y la posible meseta una sola vez para el suelo y el tráfico.
    return (v.speed * dt + (before - v.speed) * ramp / 2) * p.scrollFactor;
  }

  return { create, configure, update };
})();

// Version: v0.3
"use strict";

Road.driving = (() => {
  const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
  const limit = g => (g.width - g.player[0]) / 2;

  function create() {
    return { x: 0, lateralSpeed: 0, lateralMax: 1, padWeight: 0, speed: 0, targetSpeed: 0, cruise: 0, turboMax: 0,
      integrity: 100,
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
    const factor = 1 - (100 - v.integrity) / 100 * (p.performancePenalty / 100);
    v.cruise = p.cruise * factor;
    v.turboMax = p.turboMax * factor;
    if (!v.integrity) {
      v.speed = v.targetSpeed = v.lateralSpeed = v.padWeight = 0;
      v.brake = v.turbo = false;
      return;
    }
    v.brake = input.brake;
    v.turbo = input.turbo && !v.brake && !v.offroad;
    v.targetSpeed = v.brake ? Math.min(p.brakeSpeed, v.cruise) : v.turbo ? v.turboMax : v.cruise;
    if (v.offroad) v.targetSpeed = Math.min(v.targetSpeed, p.offroadMax);
  }

  function configure(v, p, g, input) {
    v.x = clamp(v.x, limit(g));
    surface(v, g);
    goal(v, p, input);
  }

  function steer(v, p, g, input, dt) {
    const start = v.x;
    v.lateralMax = p.device === "keyboard" ? p.keySpeed : p.device === "gamepad" ? p.stickSpeed : p.mouseSpeed;
    if (input.target !== null) {
      const dx = clamp(input.target, limit(g)) - start;
      const tau = p.smoothing / 1000;
      const step = tau ? dx * (1 - Math.exp(-dt / tau)) : dx;
      v.x += clamp(step, p.mouseSpeed * dt);
    } else {
      let time = 0;
      if (p.device === "keyboard") time = input.steer ? p.keyResponse : p.keyRelease;
      if (p.device === "gamepad" && input.dpad) {
        v.lateralMax = p.padSpeed;
        time = input.steer ? p.padResponse : p.padRelease;
        v.padWeight = 1;
      }
      let speed = v.lateralMax * input.steer;
      if (time) {
        speed = v.lateralSpeed + (speed - v.lateralSpeed) * (1 - Math.exp(-dt * 1000 / time));
      } else if (v.padWeight) {
        // Fundir la última velocidad digital con el valor actual del stick, incluso en reposo.
        v.padWeight *= Math.exp(-dt * 1000 / p.padRelease);
        if (v.padWeight < .0001) v.padWeight = 0;
        speed += (v.padExit - speed) * v.padWeight;
        v.lateralMax += (p.padSpeed - v.lateralMax) * v.padWeight;
      }
      v.x = clamp(start + speed * dt, limit(g));
    }
    v.lateralSpeed = (v.x - start) / dt;
    if (input.dpad) v.padExit = v.lateralSpeed;
  }

  function update(v, p, g, input, dt, bounce = 0) {
    if (!v.integrity) return 0;
    steer(v, p, g, input, dt);
    if (bounce) v.x = clamp(v.x + bounce, limit(g));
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

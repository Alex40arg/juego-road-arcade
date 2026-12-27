// Version: v0.3
"use strict";

Road.collisions = (() => {
  function create() {
    return { count: 0, last: null, elapsed: Infinity, bounce: 0, flashAge: Infinity };
  }

  // Barrido del centro relativo contra la suma de las dos semiextensiones.
  // El último eje en entrar determina la cara alcanzada. El signo indica el lado del jugador.
  function contact(x, y, dx, dy, w, h) {
    if (Math.abs(x) > w + Math.abs(dx) || Math.abs(y) > h + Math.abs(dy)) return 0;
    if (Math.abs(x) <= w && Math.abs(y) <= h) {
      // Solapamiento inicial posible al editar las escalas, los carriles o la altura.
      const gapX = w - Math.abs(x), gapY = h - Math.abs(y);
      if ((gapX < 1e-7 && x * dx > 0) || (gapY < 1e-7 && y * dy > 0)) return 0;
      const side = gapX === gapY ? Math.abs(dx) > Math.abs(dy) : gapX < gapY;
      return side ? Math.sign(x || -dx || 1) : 2 * Math.sign(y || -dy || 1);
    }
    const enterX = dx ? (-Math.sign(dx) * w - x) / dx : -Infinity;
    const enterY = dy ? (-Math.sign(dy) * h - y) / dy : -Infinity;
    const exitX = dx ? (Math.sign(dx) * w - x) / dx : Infinity;
    const exitY = dy ? (Math.sign(dy) * h - y) / dy : Infinity;
    if (Math.max(0, enterX, enterY) > Math.min(1, exitX, exitY)) return 0;
    const side = enterX === enterY ? Math.abs(dx) > Math.abs(dy) : enterX > enterY;
    return side ? -Math.sign(dx) : -2 * Math.sign(dy);
  }

  function impact(v, p, g, input, type, difference, direction) {
    const { player, hits } = v;
    if (!player.integrity || hits.elapsed + 1e-7 < p.protection) return false;
    const side = type === "lateral";
    const base = side ? p.sideDamage : p.rearDamage;
    const severity = 1 + p.damageMultiplier * Math.abs(difference) / 100;
    const damage = p.invulnerable === "on" ? 0 :
      Math.min(player.integrity, p.damageCap, Math.round(base * severity));
    const before = player.speed;
    player.integrity -= damage;
    player.speed *= 1 - (side ? p.sideLoss : p.rearLoss) / 100;
    Road.driving.configure(player, p, g, input);
    hits.count++;
    hits.last = { type, damage, lost: before - player.speed };
    hits.elapsed = 0;
    hits.bounce = player.integrity ? direction * p.bounce : 0;
    // Separar el ritmo del resaltado de la protección, incluso si esta se anula.
    if (p.flash === "on" && hits.flashAge >= Math.max(350, p.flashTime)) hits.flashAge = 0;
    return true;
  }

  function advance(hits, p, dt) {
    const before = hits.elapsed;
    hits.elapsed += dt * 1000;
    hits.flashAge += dt * 1000;
    if (!hits.bounce) return 0;
    // Integrar solo la fracción del desplazamiento correspondiente a este paso.
    const start = Math.max(0, 1 - before / p.bounceTime);
    const end = Math.max(0, 1 - hits.elapsed / p.bounceTime);
    const shift = hits.bounce * (start * start - end * end);
    if (!end) hits.bounce = 0;
    return shift;
  }

  function resolve(v, car, p, g, input, startX, startY) {
    const { player } = v;
    const w = g.contactWidth, h = g.contactLength;
    const center = car.x - g.width / 2;
    const x = startX - center, y = g.playerY - startY;
    const dx = player.x - startX, dy = startY - car.y;
    const previous = car.contact;
    const normal = previous || contact(x, y, dx, dy, w, h);
    if (!normal) return;
    const side = Math.abs(normal) === 1;
    const sign = Math.sign(normal);
    if (!previous) {
      const away = side ? sign : Math.sign(x + dx) || -Math.sign(player.x) || 1;
      impact(v, p, g, input, side ? "lateral" : "longitudinal", player.speed - car.speed, away);
    }

    // Aunque haya protección, limitar la penetración normal y dejar libre la tangente.
    // Si DEV creó una superposición profunda, corregirla de a pocos píxeles.
    if (side) {
      const bound = Math.min(w, sign * x + 2);
      if (sign * (player.x - center) < bound) {
        player.x = center + sign * bound;
        Road.driving.configure(player, p, g, input);
      }
    } else {
      const bound = Math.min(h, sign * y + 2);
      if (sign * (g.playerY - car.y) < bound) car.y = g.playerY - sign * bound;
    }
    car.contact = Math.abs(player.x - center) <= w + 1e-7 &&
      Math.abs(g.playerY - car.y) <= h + 1e-7 ? normal : 0;
  }

  return { create, advance, resolve, impact };
})();

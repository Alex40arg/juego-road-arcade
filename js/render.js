// Version: v0.3
"use strict";

Road.renderer = function (canvas, sprites, tiles) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const patterns = Object.fromEntries(Object.entries(tiles).map(([key, tile]) =>
    [key, ctx.createPattern(tile, "repeat")]));

  function resize(g, scale) {
    const ratio = Math.min(1.5, scale * window.devicePixelRatio);
    canvas.width = Math.round(g.width * ratio);
    canvas.height = Math.round(g.height * ratio);
    ctx.setTransform(canvas.width / g.width, 0, 0, canvas.height / g.height, 0, 0);
  }

  function stripe(pattern, x, y, width, height, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, 1);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, -y, width, height);
    ctx.restore();
  }

  function ground(env, p, g) {
    const road = g.roadAt(0);
    const y = env.offset;
    stripe(patterns.grass, 0, y, g.width, g.height);
    if (p.shoulder) {
      const width = p.shoulder / 40;
      stripe(patterns.gravel, road.left - 48 * width, y, 48, g.height, width);
      stripe(patterns.gravel, road.right + 48 * width, y, 48, g.height, -width);
    }
    stripe(patterns.asphalt, road.left, y, road.width, g.height);
    ctx.fillStyle = "#f1f0ed";
    ctx.fillRect(road.left + 5, 0, p.edge, g.height);
    ctx.fillRect(road.right - 5 - p.edge, 0, p.edge, g.height);
    const period = p.dash + p.gap;
    const start = (env.distance + period - 17) % period - period;
    for (let i = 1; i < p.lanes; i++) {
      const x = road.left + road.width * i / p.lanes - p.divider / 2;
      for (let top = start; top < g.height; top += period) {
        ctx.fillRect(x, top, p.divider, p.dash);
      }
    }
  }

  function sprite(key, x, y, width, opacity) {
    const asset = sprites[key], height = width * asset.ratio;
    if (y < -height || y > Road.screen.height + height) return;
    if (opacity) {
      ctx.globalAlpha = opacity;
      ctx.drawImage(asset.shadow, x + width * (asset.dx - .7), y + height * (asset.dy - .7),
        width * 1.4, height * 1.4);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(asset.bitmap, x - width / 2, y - height / 2, width, height);
  }

  function box(x, y, size, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - size[0] / 2, y - size[1] / 2, size[0], size[1]);
  }

  function draw({ environment, vehicles, layout: g, params: p }) {
    ground(environment, p, g);
    const opacity = p.shadow / 100;
    for (const item of environment.items) {
      if (item.threshold >= p.density) continue;
      const size = item.size * p.decorScale / 100 * (1 + p.variation * item.variation / 100);
      const half = Math.min(g.verge * .47, size * .5);
      const x = half * .72 + item.x * (g.verge - half * 1.72);
      sprite(item.type, item.side ? g.width - x : x, item.y, size, opacity);
    }
    for (const car of vehicles.cars) {
      sprite(car.sprite, car.x, car.y, g.traffic[0], opacity);
    }
    ctx.save();
    ctx.translate(g.width / 2 + vehicles.player.x, g.playerY);
    ctx.rotate(vehicles.tilt * Math.PI / 180);
    sprite("blue", 0, 0, g.player[0], opacity);
    if (vehicles.player.integrity && p.flash === "on" && vehicles.hits.flashAge < p.flashTime) {
      const [w, h] = g.player;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = p.flashOpacity / 100 * (1 - vehicles.hits.flashAge / p.flashTime);
      ctx.drawImage(sprites.blue.bitmap, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
    if (p.showHitboxes === "on") {
      for (const car of vehicles.cars) box(car.x, car.y, g.trafficBox, "#ff67dc");
      box(g.width / 2 + vehicles.player.x, g.playerY, g.playerBox, "#65ffef");
    }
  }
  return { draw, resize };
};

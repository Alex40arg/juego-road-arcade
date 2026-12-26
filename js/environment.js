// Version: v0.1
"use strict";

Road.environment = (() => {
  const { surface } = Road.resources;
  const tileHeight = 1024;

  // Interpolación periódica. La última fila de cada octava enlaza con la primera.
  function noise(width, height, step, random) {
    const cols = width / step, rows = height / step;
    const values = Float32Array.from({ length: cols * rows }, () => random() * 2 - 1);
    return (x, y) => {
      const i = Math.floor(x / step), j = Math.floor(y / step);
      const u = x / step - i, v = y / step - j;
      const next = (i + 1) % cols;
      const a = j * cols, b = (j + 1) % rows * cols;
      return (values[a + i] * (1 - u) + values[a + next] * u) * (1 - v)
           + (values[b + i] * (1 - u) + values[b + next] * u) * v;
    };
  }

  function texture(grass, random) {
    const width = grass ? 640 : 1024;
    const tile = surface(width, tileHeight);
    const ctx = tile.getContext("2d");
    const pixels = ctx.createImageData(width, tileHeight);
    const broad = noise(width, tileHeight, 64, random);
    const patch = noise(width, tileHeight, 16, random);
    const grit = noise(width, tileHeight, 4, random);
    for (let y = 0, k = 0; y < tileHeight; y++) {
      for (let x = 0; x < width; x++) {
        const a = broad(x, y), b = patch(x, y), c = grit(x, y);
        const grain = (random() + random() - 1) * 23;
        const value = grass ? 26*a + 17*b + 12*c + grain * .7 : 3*a + 3*b + 5*c + grain * .72;
        pixels.data[k++] = grass ? 95 + value * 1.25 : 47 + value;
        pixels.data[k++] = grass ? 128 + value : 49 + value;
        pixels.data[k++] = grass ? 20 + value * .35 : 54 + value;
        pixels.data[k++] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    if (grass) {
      const colors = ["#1e470f55","#324d0b55","#bed53d44","#e4ef6652","#fcdd4659"];
      for (let i = 0; i < 48000; i++) {
        const x = random() * width, y = random() * tileHeight;
        ctx.fillStyle = colors[Math.floor(random() * colors.length)];
        const length = 2 + random() * 8, lean = random() * 8 - 3;
        for (const base of y < 10 ? [y, y + tileHeight] : [y]) {
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.lineTo(x + lean, base - length);
          ctx.lineTo(x + 1.8, base - 1);
          ctx.fill();
        }
      }
    }
    return tile;
  }

  function gravel(random) {
    const tile = surface(48, tileHeight), ctx = tile.getContext("2d");
    const edge = noise(48, tileHeight, 16, random);
    for (let y = 0; y < tileHeight; y++) {
      const start = 6 + edge(0,y) * 5 + random() * 5;
      for (let x = Math.floor(start); x < 48; x++) {
        const light = (random() - .5) * 42 - (x > 40 ? 30 : 0);
        ctx.fillStyle = "rgb(" + (190+light) + "," + (151+light) + "," + (111+light) + ")";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < 2300; i++) {
      const x = random() * 47, y = random() * tileHeight;
      const w = 1 + random() ** 4 * 5;
      ctx.fillStyle = "#34291c88";
      ctx.beginPath();
      ctx.ellipse(x, y + 1, w * .6, w * .46, x, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = random() > .5 ? "#ffe2b6bd" : "#aaa399";
      ctx.beginPath();
      ctx.ellipse(x, y, w * .51, w * .39, x, 0, 2 * Math.PI);
      ctx.fill();
    }
    return tile;
  }

  // Posiciones iniciales como fracción del terreno libre y altura virtual.
  const trees = [
    [[.36,66,"oak",258],[.22,318,"ash",167],[.2,563,"oak",254],[.46,920,"ash",215]],
    [[.65,35,"ash",242],[.45,337,"oak",261],[.82,593,"ash",208],[.84,962,"oak",268]]
  ];
  const small = ["bush","stone","stone","gold","white","gold","white"];
  const margin = 620;
  const period = Road.screen.height + 2 * margin;

  function create() {
    const random = Road.randomSequence(1739);
    const items = [];
    function add(side, type, x, y, size, threshold) {
      items.push({ side, type, x, y, size, threshold, variation: random() * 2 - 1,
        random: Road.randomSequence(1283 + items.length * 3907) });
    }
    for (let side = 0; side < 2; side++) {
      trees[side].forEach(([x,y,type,size],i) => add(side,type,x,y,size, i * 25));
      for (let i = 0; i < 4; i++) {
        add(side, i % 2 ? "ash" : "oak", .14 + random() * .72,
          i < 2 ? -190 - i * 308 : 1220 + (i - 2) * 300, 230, i * 25);
      }
      for (let i = 0; i < 8; i++) {
        add(side, i % 2 ? "oak" : "ash", random(), i * period / 8 - margin, 146, 100 + i * 12);
      }
      for (let i = 0; i < 116; i++) {
        const type = small[i % small.length];
        const size = type === "stone" ? 14 + random() * 20 :
          type === "bush" ? 48 + random() * 48 : 30 + random() * 36;
        add(side, type, random(), random() * period - margin, size, i * 200 / 116);
      }
    }
    const order = { white: 0, gold: 0, stone: 1, bush: 2, oak: 3, ash: 3 };
    items.sort((a,b) => order[a.type] - order[b.type]);
    const tiles = { grass: texture(true,random), asphalt: texture(false,random), gravel: gravel(random) };
    return { tiles, items, offset: 0, distance: 0 };
  }

  function update(env, p, dt) {
    const travel = p.scroll * dt;
    env.distance += travel;
    env.offset = env.distance % tileHeight;
    for (const item of env.items) {
      item.y += travel;
      while (item.y >= Road.screen.height + margin) {
        item.y -= period;
        item.x = item.random();
        item.variation = item.random() * 2 - 1;
      }
    }
  }
  return { create, update };
})();

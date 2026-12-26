// Version: v0.1
"use strict";

Road.resources = (() => {
  const files = {
    blue: "azul.svg", red: "rojo.svg", yellow: "amarillo.svg",
    oak: "roble.svg", ash: "fresno.svg", bush: "arbusto.svg",
    stone: "roca.svg", white: "margaritas.svg", gold: "flores.svg"
  };

  function surface(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  async function loadSprite([key, file]) {
    const image = new Image();
    image.src = "assets/images/" + file;
    try { await image.decode(); }
    catch { throw new Error("No se pudo cargar " + image.src); }
    const car = ["blue", "red", "yellow"].includes(key);
    const tree = ["oak", "ash"].includes(key);
    const width = car ? 160 : tree ? 450 : 180;
    const height = Math.round(width * image.naturalHeight / image.naturalWidth);
    const bitmap = surface(width, height);
    bitmap.getContext("2d").drawImage(image, 0, 0, width, height);

    // Sombra de la silueta en un lienzo propio, con margen para el desenfoque.
    const shadow = surface(width * 1.4, height * 1.4);
    const ctx = shadow.getContext("2d");
    ctx.filter = "brightness(0) blur(" + width * (car ? 0.022 : 0.035) + "px)";
    ctx.drawImage(bitmap, width * .2, height * .2);
    return [key, { bitmap, shadow, ratio: height / width,
      dx: car ? .12 : .17, dy: car ? .12 : .23 }];
  }

  async function load() {
    return Object.fromEntries(await Promise.all(Object.entries(files).map(loadSprite)));
  }
  return { surface, load };
})();

// Version: v0.3
"use strict";

Road.hud = function () {
  const speed = document.querySelector(".speed");
  const paths = speed.querySelectorAll("path");
  const bar = speed.querySelector(".segments");
  const turbo = document.querySelector(".turbo");
  const label = turbo.querySelector("span");
  // Contornos en las mismas coordenadas y con el mismo sesgo que el 210 original.
  const digits = [
    "M20 0H66Q86 0 86 20V68Q86 88 66 88H20Q0 88 0 68V20Q0 0 20 0ZM32 18Q26 18 26 24V64Q26 70 32 70H54Q60 70 60 64V24Q60 18 54 18Z",
    "M0 13 21 0H44V88H18V24L0 29Z",
    "M0 18Q1 0 20 0H64Q84 0 84 18V31Q84 50 63 53L34 56Q26 57 26 63V71H84V88H0V58Q0 40 20 38L52 35Q59 34 59 29V23Q59 18 53 18Z",
    "M0 0H62Q83 0 83 18V29Q83 39 72 43Q84 46 84 58V69Q84 88 63 88H0V70H54Q59 70 59 64V59Q59 53 52 53H22V35H52Q58 35 58 30V23Q58 18 52 18H0Z",
    "M14 0H40L25 48H50V9H75V48H85V66H75V88H50V66H0V48Z",
    "M2 0H82V18H26V34H64Q84 34 84 53V69Q84 88 64 88H0V70H53Q59 70 59 64V58Q59 52 53 52H0Z",
    "M82 0V18H32Q25 18 25 25V34H64Q84 34 84 53V69Q84 88 64 88H20Q0 88 0 68V20Q0 0 20 0ZM25 52V64Q25 70 31 70H53Q59 70 59 64V58Q59 52 53 52Z",
    "M0 0H84V18L47 88H18L56 18H0Z",
    "M21 0H63Q83 0 83 19V30Q83 40 73 43Q84 47 84 58V69Q84 88 64 88H20Q0 88 0 69V58Q0 47 11 43Q1 40 1 30V19Q1 0 21 0ZM26 18V35H58V18ZM25 52V70H59V52Z",
    "M2 88V70H52Q59 70 59 63V54H20Q0 54 0 35V19Q0 0 20 0H64Q84 0 84 20V68Q84 88 64 88ZM59 36V24Q59 18 53 18H31Q25 18 25 24V30Q25 36 31 36Z"
  ];
  const health = document.querySelector(".health b");
  const fill = document.querySelector(".health i");
  const destroyed = document.getElementById("destroyed");
  const pause = document.getElementById("pause");
  let previous, segments, status, integrity;
  return function update(player) {
    if (player.integrity !== integrity) {
      integrity = player.integrity;
      health.textContent = fill.style.width = integrity + "%";
      destroyed.hidden = integrity > 0;
      pause.disabled = !integrity;
    }
    const value = Math.round(player.speed);
    if (value !== previous) {
      const text = String(value);
      const width = [...text].reduce((w, d) => w + (d === "1" ? 44 : d === "0" ? 86 : 84), 0);
      const gap = text.length === 3 && width > 225 ? 9 : 17;
      const scale = Math.min(1, 248 / (width + gap * (text.length - 1)));
      let x = (248 / scale - width - gap * (text.length - 1)) / 2;
      paths.forEach((path, i) => {
        const d = text[i];
        path.setAttribute("d", digits[d] || "");
        if (!d) return;
        path.setAttribute("transform", "scale(" + scale + " 1) translate(" + (x - (d === "1" && i ? 4 : 0)) + ")");
        x += (d === "1" ? 44 : d === "0" ? 86 : 84) + gap;
      });
      speed.setAttribute("aria-label", value + " kilómetros por hora");
      previous = value;
    }
    const count = player.turboMax ? Math.min(18, Math.round(player.speed / player.turboMax * 18)) : 0;
    if (count !== segments) {
      bar.style.setProperty("--filled", count * 100 / 18 + "%");
      segments = count;
    }
    const next = player.turbo ? "Turbo activo" : !integrity || player.offroad || player.brake ? "Turbo inactivo" : "Turbo disponible";
    if (status !== next) {
      label.textContent = status = next;
      turbo.classList.toggle("engaged", player.turbo);
    }
  };
};

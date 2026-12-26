// Version: v0.1
"use strict";

(async function start() {
  const canvas = document.getElementById("world");
  const stage = document.getElementById("stage");
  const hud = document.getElementById("hud");
  const pause = document.getElementById("pause");
  const loading = document.getElementById("loading");
  const { screen, vehicles, environment } = Road;
  try {
    const sprites = await Road.resources.load();
    const state = {
      params: { ...Road.defaults }, layout: Road.layout(Road.defaults),
      vehicles: vehicles.create(), environment: environment.create(),
      paused: false, editing: false
    };
    const renderer = Road.renderer(canvas, sprites, state.environment.tiles);

    function resize() {
      const scale = Math.min(innerWidth / screen.width, innerHeight / screen.height);
      stage.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
      hud.style.width = state.params.hudWidth + "%";
      hud.classList.toggle("narrow", state.params.hudWidth < 23.5);
      renderer.resize(state.layout, scale);
      renderer.draw(state);
    }

    function apply(params) {
      const resized = params.hudWidth !== state.params.hudWidth;
      state.params = params;
      state.layout = Road.layout(params);
      vehicles.configure(state.vehicles, params, state.layout);
      if (resized) resize();
      else renderer.draw(state);
    }

    let last = null;
    function frame(time) {
      if (!state.paused && !document.hidden) {
        const dt = last === null ? 0 : (time - last) / 1000;
        last = time;
        environment.update(state.environment, state.params, dt);
        vehicles.update(state.vehicles, state.params, state.layout, dt);
        renderer.draw(state);
      }
      requestAnimationFrame(frame);
    }

    pause.addEventListener("click", () => {
      state.paused = !state.paused;
      last = null;
      pause.querySelector("span").textContent = state.paused ? "Continuar" : "Pausa";
      pause.querySelector("path").setAttribute("d", state.paused ?
        "M9 3L37 20L9 37Z" : "M6 3H17V37H6ZM25 3H36V37H25Z");
    });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => { last = null; });
    vehicles.configure(state.vehicles, state.params, state.layout);
    vehicles.bind(canvas, state);
    Road.dev(state, apply);
    resize();
    pause.disabled = false;
    loading.hidden = true;
    requestAnimationFrame(frame);
  } catch (error) {
    loading.textContent = "No se pudo iniciar Road Arcade. " + error.message;
    console.error(error);
  }
})();

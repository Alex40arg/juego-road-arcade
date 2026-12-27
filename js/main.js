// Version: v0.3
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
    const updateHud = Road.hud();
    let last = null;
    const controls = Road.controls.bind(canvas, state, togglePause, () => { last = null; });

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
      controls.clear();
      vehicles.configure(state.vehicles, params, state.layout, controls.input);
      updateHud(state.vehicles.player);
      if (resized) resize();
      else renderer.draw(state);
    }

    function restart() {
      state.vehicles = vehicles.create();
      state.environment = environment.create(state.environment.tiles);
      last = null;
      apply(state.params);
    }

    function repair() {
      state.vehicles.player.integrity = 100;
      last = null;
      apply(state.params);
    }

    function simulate(type) {
      const v = state.vehicles;
      const applied = Road.collisions.impact(v, state.params, state.layout, controls.input,
        type, 0, -Math.sign(v.player.x) || 1);
      if (applied) {
        updateHud(v.player);
        renderer.draw(state);
      }
      return applied;
    }

    function frame(time) {
      const pad = controls.poll();
      if (!state.paused && !document.hidden && state.vehicles.player.integrity) {
        const dt = last === null ? 0 : Math.min(.25, (time - last) / 1000);
        last = time;
        const travel = vehicles.update(state.vehicles, state.params, state.layout, controls.input, dt);
        environment.update(state.environment, travel);
        if (!state.vehicles.player.integrity) controls.clear();
        renderer.draw(state);
      }
      monitor(pad);
      updateHud(state.vehicles.player);
      requestAnimationFrame(frame);
    }

    function togglePause() {
      if (!state.vehicles.player.integrity) return;
      state.paused = !state.paused;
      controls.clear();
      last = null;
      pause.querySelector("span").textContent = state.paused ? "Continuar" : "Pausa";
      pause.querySelector("path").setAttribute("d", state.paused ?
        "M9 3L37 20L9 37Z" : "M6 3H17V37H6ZM25 3H36V37H25Z");
    }
    pause.addEventListener("click", togglePause);
    document.getElementById("restart").addEventListener("click", restart);
    window.addEventListener("resize", resize);
    vehicles.configure(state.vehicles, state.params, state.layout, controls.input);
    const monitor = Road.dev(state, apply, controls.clear, { simulate, repair, restart });
    updateHud(state.vehicles.player);
    resize();
    loading.hidden = true;
    requestAnimationFrame(frame);
  } catch (error) {
    loading.textContent = "No se pudo iniciar Road Arcade. " + error.message;
    console.error(error);
  }
})();

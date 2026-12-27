// Version: v0.3
"use strict";

Road.controls = (() => {
  const keys = {
    left: ["KeyA", "ArrowLeft"], right: ["KeyD", "ArrowRight"],
    turbo: ["KeyW", "ArrowUp", "Space"], brake: ["KeyS", "ArrowDown"]
  };
  const drivingKeys = new Set(Object.values(keys).flat());

  function readPad(pad, p) {
    const down = i => pad.buttons[i]?.pressed || pad.buttons[i]?.value > .5;
    const x = pad.axes[0] || 0;
    const dead = p.deadzone / 100;
    const amount = Math.max(0, Math.abs(x) - dead) / (1 - dead);
    const stick = Math.sign(x) * Math.min(1, amount * p.sensitivity / 100);
    const dpad = down(14) || down(15);
    const steer = dpad ? Number(down(15)) - Number(down(14)) : stick;
    return { steer, dpad, turbo: down(7), brake: down(6), start: down(9) };
  }

  function bind(canvas, state, pause, resetClock) {
    const held = new Set();
    const input = { target: null, steer: 0, turbo: false, brake: false };
    let focused = true, padIndex = null, startHeld = false, neutralRequired = true;
    const active = device => focused && !document.hidden && !state.editing &&
      state.vehicles.player.integrity > 0 && state.params.device === device;
    const driving = device => active(device) && !state.paused;

    function clear() {
      held.clear();
      input.target = null;
      input.steer = 0;
      input.dpad = false;
      state.vehicles.player.padWeight = 0;
      input.turbo = input.brake = false;
      neutralRequired = true;
      state.vehicles.player.lateralSpeed = 0;
      Road.driving.configure(state.vehicles.player, state.params, state.layout, input);
    }

    function point(event) {
      if (!driving("mouse")) return;
      const rect = canvas.getBoundingClientRect();
      input.target = ((event.clientX - rect.left) / rect.width - .5) * state.layout.width;
      // Un movimiento puede liberar un botón perdido, pero nunca volver a activarlo.
      if (!(event.buttons & 1)) input.turbo = false;
      if (!(event.buttons & 2)) input.brake = false;
    }
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("contextmenu", e => e.preventDefault());
    // mousedown/up también informan del segundo botón cuando se pulsan ambos.
    canvas.addEventListener("mousedown", e => {
      if (!driving("mouse")) return;
      point(e);
      if (e.button === 0) input.turbo = true;
      if (e.button === 2) input.brake = true;
    });
    window.addEventListener("mouseup", e => {
      if (state.params.device !== "mouse") return;
      if (e.button === 0) input.turbo = false;
      if (e.button === 2) input.brake = false;
    }, true);
    for (const event of ["pointerleave", "pointercancel"]) {
      canvas.addEventListener(event, () => { if (state.params.device === "mouse") clear(); });
    }

    function keyboard() {
      const pressed = name => keys[name].some(code => held.has(code));
      input.steer = Number(pressed("right")) - Number(pressed("left"));
      input.turbo = pressed("turbo");
      input.brake = pressed("brake");
    }
    window.addEventListener("keydown", e => {
      if (e.code === "Escape" && !e.repeat) { pause(); return; }
      if (!active("keyboard") || !drivingKeys.has(e.code) || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (state.paused || e.repeat) return;
      held.add(e.code);
      keyboard();
    });
    window.addEventListener("keyup", e => {
      if (held.delete(e.code)) keyboard();
    });
    window.addEventListener("blur", () => { focused = false; clear(); resetClock(); });
    window.addEventListener("focus", () => { focused = true; resetClock(); });
    document.addEventListener("visibilitychange", () => { clear(); resetClock(); });

    function disconnect(index) {
      if (index !== padIndex) return;
      padIndex = null;
      startHeld = false;
      if (state.params.device === "gamepad") {
        clear();
        if (!state.paused) pause();
      }
    }
    window.addEventListener("gamepaddisconnected", e => disconnect(e.gamepad.index));
    window.addEventListener("gamepadconnected", e => {
      if (padIndex === null) padIndex = e.gamepad.index;
    });

    function poll() {
      let pads;
      try { pads = Array.from(navigator.getGamepads?.() || []).filter(pad => pad?.connected); }
      catch { pads = []; }
      let pad = pads.find(item => item.index === padIndex);
      if (!pad && padIndex !== null) disconnect(padIndex);
      if (!pad || pad.mapping !== "standard") {
        pad = pads.find(item => item.mapping === "standard") || pads[0];
        padIndex = pad?.index ?? null;
      }
      if (!pad || pad.mapping !== "standard") return pad;
      const controls = readPad(pad, state.params);
      const pressed = controls.start && !startHeld;
      startHeld = controls.start;
      if (active("gamepad") && pressed) pause();
      if (driving("gamepad")) {
        if (!controls.dpad && !controls.steer && !controls.brake && !controls.turbo) neutralRequired = false;
        if (!neutralRequired) {
          input.steer = controls.steer;
          input.dpad = controls.dpad;
          input.brake = controls.brake;
          input.turbo = controls.turbo;
        }
      }
      return pad;
    }

    return { input, clear, poll };
  }

  return { bind, readPad };
})();

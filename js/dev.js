// Version: v0.3
"use strict";

Road.dev = function (state, apply, clear, tools) {
  const $ = id => document.getElementById(id);
  const store = Road.storage;
  const controls = new Map();
  let activeName = "";

  function message(text, error = false) {
    $("message").textContent = text;
    $("message").classList.toggle("error", error);
  }

  function action(id, callback, event = "click") {
    $(id).addEventListener(event, async () => {
      try { await callback(); }
      catch (err) {
        const reason = err instanceof SyntaxError ? "El JSON no es válido." :
          err instanceof DOMException ? "El navegador bloqueó la operación. Revisá los permisos." : err.message;
        message(reason, true);
      }
    });
  }

  function toggle() {
    state.editing = !state.editing;
    clear();
    $("dev").hidden = !state.editing;
    $("toggle").setAttribute("aria-expanded", String(state.editing));
    (state.editing ? $("close") : $("toggle")).focus({ preventScroll: true });
  }

  $("toggle").disabled = false;
  action("toggle", toggle);
  action("close", toggle);
  document.addEventListener("keydown", e => {
    if (e.key === "F2") {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
  });

  function origin(text, name = "") {
    activeName = name;
    $("source").textContent = name ? text + " · " + name : text;
    const selected = Array.from($("presets").options).some(o => o.value === name);
    $("presets").value = selected ? name : "";
    $("remove").disabled = !$("presets").value;
  }

  function refresh(key, editing) {
    const { range, number, dimensions, select } = controls.get(key);
    const value = state.params[key];
    if (select) { select.value = value; return; }
    range.value = value;
    // Preservar la coma o el punto final mientras se escribe un decimal.
    if (editing !== number) number.value = value;
    if (dimensions) {
      dimensions.textContent = Road.dimensions(key, value)
        .map(n => Number(n.toFixed(2)).toLocaleString("es-AR")).join(" × ") + " px virtuales";
    }
  }

  function change(f, input, commit = false) {
    const value = f.options ? input.value : input.valueAsNumber;
    if (!store.valid(f, value)) {
      message("Rango de " + f.min + " a " + f.max + " " + f.unit + " en pasos de " + f.step + ".", true);
      return;
    }
    const next = { ...state.params, [f.key]: value };
    const changed = [];
    for (const order of Road.speedOrders) {
      const index = order.indexOf(f.key);
      if (index < 0) continue;
      for (const [i, key] of order.entries()) {
        if ((i < index && next[key] > value) || (i > index && next[key] < value)) {
          // No arrastrar otros límites con el primer dígito de un número en edición.
          if (input.type === "number" && !commit) return;
          next[key] = value;
          changed.push(key);
        }
      }
    }
    apply(next);
    refresh(f.key, input);
    for (const key of changed) refresh(key);
    origin("Ajustes DEV");
    message("Ajustes activos. Guardá para conservarlos.");
  }

  function addField(group, f) {
    const label = document.createElement("label");
    label.htmlFor = f.key;
    label.textContent = f.label;
    const row = document.createElement("div");
    row.className = "setting";
    if (f.options) {
      const select = document.createElement("select");
      select.id = f.key;
      for (const [value, text] of Object.entries(f.options)) select.add(new Option(text, value));
      select.addEventListener("change", () => change(f, select));
      row.append(select);
      group.append(label, row);
      controls.set(f.key, { select });
      refresh(f.key);
      return;
    }
    const range = document.createElement("input"), number = document.createElement("input");
    for (const input of [range, number]) {
      input.type = input === range ? "range" : "number";
      input.id = f.key + (input === range ? "-range" : "");
      input.setAttribute("aria-label", f.label + " (" + f.unit + ")");
      Object.assign(input, { min: f.min, max: f.max, step: f.step });
      input.addEventListener("input", () => change(f, input));
    }
    number.addEventListener("change", () => change(f, number, true));
    number.addEventListener("blur", () => refresh(f.key));
    const unit = document.createElement("span");
    unit.textContent = f.unit;
    row.append(range, number, unit);
    group.append(label, row);
    const dimensions = ["playerScale","trafficScale"].includes(f.key) ? document.createElement("output") : null;
    if (dimensions) group.append(dimensions);
    controls.set(f.key, { range, number, dimensions });
    refresh(f.key);
  }

  const info = document.createElement("output");
  info.id = "pad-info";
  info.setAttribute("aria-live", "off");
  for (const [title, rows] of Road.groups) {
    const group = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = title;
    group.open = title === Road.groups[0][0];
    group.append(summary);
    const sections = { mouseSpeed: "Mouse", keySpeed: "Teclado",
      stickSpeed: "Stick analógico del gamepad", padSpeed: "D-pad digital del gamepad",
      collisions: "Detección", sideDamage: "Daños", sideLoss: "Pérdida de velocidad y rebote",
      flash: "Feedback visual", invulnerable: "Herramientas de prueba" };
    let container = group;
    for (const [key] of rows) {
      if (sections[key]) {
        container = document.createElement("details");
        const heading = document.createElement("summary");
        heading.textContent = sections[key];
        container.append(heading);
        group.append(container);
      }
      addField(container, Road.fields.find(f => f.key === key));
      if (key === "invulnerable") {
        const buttons = $("impact-tools");
        buttons.hidden = false;
        container.append(buttons);
      }
    }
    if (rows.some(([key]) => key === "device")) group.append(info);
    $("groups").append(group);
  }

  function activate({ params, name, migrated, from }, source) {
    apply({ ...params });
    for (const f of Road.fields) refresh(f.key);
    origin(source, name);
    message(migrated ? "Esquema " + from + " migrado en memoria. Colisiones y daños usan la base de v0.3." :
      "Configuración aplicada. La base del código sigue intacta.");
  }

  function listPresets() {
    const select = $("presets");
    select.replaceChildren(new Option("Elegir preset…", ""));
    for (const { name } of store.presets()) select.add(new Option(name, name));
  }
  try { listPresets(); }
  catch { message("No se pudieron leer los presets locales.", true); }
  origin("Base original");

  action("save", () => {
    store.save(state.params, activeName);
    message("Configuración guardada en este navegador.");
  });
  action("load", () => activate(store.load(), "Copia guardada"));
  action("reset", () => activate({ params: Road.defaults }, "Base original"));
  action("create", () => {
    const name = store.presetName($("name").value);
    const list = store.presets();
    if (list.some(item => item.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("Ya existe ese preset. Elegí otro nombre.");
    }
    store.savePresets([...list, { params: state.params, name }]);
    listPresets();
    $("name").value = "";
    origin("Preset", name);
    message("Preset guardado en este navegador.");
  });
  action("presets", () => {
    const name = $("presets").value;
    if (!name) { origin("Ajustes DEV"); return; }
    const item = store.presets().find(preset => preset.name === name);
    if (!item) throw new Error("No se encontró el preset.");
    activate(item, "Preset");
  }, "change");
  action("remove", () => {
    const name = $("presets").value;
    if (!name || !confirm("¿Eliminar el preset «" + name + "»?")) return;
    store.savePresets(store.presets().filter(item => item.name !== name));
    listPresets();
    origin("Ajustes DEV");
    message("Preset eliminado. Se mantienen los valores activos.");
  });

  const serialize = () => JSON.stringify(store.encode(state.params, activeName), null, 2);
  action("copy", async () => {
    if (!navigator.clipboard) throw new Error("Portapapeles no disponible. Podés exportar el JSON.");
    await navigator.clipboard.writeText(serialize());
    message("JSON copiado al portapapeles.");
  });
  action("export", () => {
    const url = URL.createObjectURL(new Blob([serialize()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "road_arcade_" + Road.version + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    message("Exportación JSON solicitada.");
  });
  action("import", () => $("file").click());
  action("file", async () => {
    const file = $("file").files[0];
    $("file").value = "";
    if (!file) return;
    if (file.size > 65536) throw new Error("El archivo supera los 64 KiB.");
    const result = store.decode(JSON.parse(await file.text()));
    activate(result, "JSON importado");
  }, "change");

  const impactInfo = $("impact-info");
  let shown;
  function diagnostics() {
    const { count, last } = state.vehicles.hits;
    if (shown === last) return;
    shown = last;
    impactInfo.textContent = "Colisiones registradas · " + count + (last ?
      "\nÚltimo impacto · " + last.type + "\nDaño aplicado · " + last.damage + " puntos" +
      "\nVelocidad perdida · " + last.lost.toLocaleString("es-AR", { maximumFractionDigits: 1 }) + " km/h" :
      "\nSin impactos");
  }
  function simulate(type) {
    if (!state.vehicles.player.integrity) return message("Vehículo destruido. Repará o reiniciá la prueba.", true);
    if (!tools.simulate(type)) return message("Protección activa. Reanudá o ajustá el intervalo.", true);
    diagnostics();
    message("Impacto " + type + " simulado sin diferencia de velocidad.");
  }
  action("simulate-side", () => simulate("lateral"));
  action("simulate-rear", () => simulate("longitudinal"));
  action("repair", () => {
    tools.repair();
    message("Integridad al 100 %. Se conserva el contador.");
  });
  action("restart-test", () => {
    tools.restart();
    diagnostics();
    message("Prueba reiniciada con los ajustes activos." + (state.paused ? " Sigue en pausa." : ""));
  });

  return function monitor(pad) {
    if (state.editing) diagnostics();
    if (!state.editing || !info.parentElement.open) return;
    let text = navigator.getGamepads ? "Sin mando detectado. Pulsá un botón del mando." : "Gamepad API no disponible.";
    if (pad) {
      const buttons = pad.buttons.flatMap((button, i) => button.pressed ? [i] : []);
      text = pad.id + (pad.mapping === "standard" ? " · Estándar" : " · Mapeo no estándar, solo lectura") +
        "\nEjes " + pad.axes.map(n => n.toFixed(2)).join(" / ") +
        "\nBotones " + (buttons.join(", ") || "—") +
        "\nB6 / B7 " + [6, 7].map(i => pad.buttons[i]?.value.toFixed(2) ?? "—").join(" / ") +
        (pad.mapping === "standard" ? " (freno / turbo)" : "");
      if (pad.mapping === "standard") {
        const direction = Road.controls.readPad(pad, state.params);
        text += "\nDirección · " + (direction.dpad ? "D-pad" : direction.steer ? "Stick" : "En reposo");
      }
    }
    if (info.textContent !== text) info.textContent = text;
  };
};

// Version: v0.1
"use strict";

Road.dev = function (state, apply) {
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
    state.vehicles.target = state.vehicles.x;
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
    const { range, number, dimensions } = controls.get(key);
    const value = state.params[key];
    range.value = value;
    // Preservar la coma o el punto final mientras se escribe un decimal.
    if (editing !== number) number.value = value;
    if (dimensions) {
      dimensions.textContent = Road.dimensions(key, value)
        .map(n => Number(n.toFixed(2)).toLocaleString("es-AR")).join(" × ") + " px virtuales";
    }
  }

  function change(f, input) {
    const value = input.valueAsNumber;
    if (!store.valid(f, value)) {
      message("Rango de " + f.min + " a " + f.max + " " + f.unit + " en pasos de " + f.step + ".", true);
      return;
    }
    const next = { ...state.params, [f.key]: value };
    if (next.minSpeed > next.maxSpeed) {
      if (f.key === "minSpeed") next.maxSpeed = value;
      else next.minSpeed = value;
    }
    apply(next);
    refresh(f.key, input);
    if (f.key === "minSpeed") refresh("maxSpeed");
    if (f.key === "maxSpeed") refresh("minSpeed");
    origin("Ajustes DEV");
    message("Ajustes activos. Guardá para conservarlos.");
  }

  function addField(group, f) {
    const label = document.createElement("label");
    label.htmlFor = f.key;
    label.textContent = f.label;
    const row = document.createElement("div");
    row.className = "setting";
    const range = document.createElement("input"), number = document.createElement("input");
    for (const input of [range, number]) {
      input.type = input === range ? "range" : "number";
      input.id = f.key + (input === range ? "-range" : "");
      input.setAttribute("aria-label", f.label + " (" + f.unit + ")");
      Object.assign(input, { min: f.min, max: f.max, step: f.step });
      input.addEventListener("input", () => change(f, input));
    }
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

  for (const [title, rows] of Road.groups) {
    const group = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = title;
    group.open = title === Road.groups[0][0];
    group.append(summary);
    for (const [key] of rows) addField(group, Road.fields.find(f => f.key === key));
    $("groups").append(group);
  }

  function activate({ params, name }, source) {
    apply({ ...params });
    for (const f of Road.fields) refresh(f.key);
    origin(source, name);
    message("Configuración aplicada. La base del código sigue intacta.");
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
};

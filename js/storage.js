// Version: v0.3
"use strict";

Road.storage = (() => {
  const savedKey = "road-arcade.dev.v1";
  const presetsKey = "road-arcade.presets.v1";
  const shared = "hudWidth road shoulder playerY playerScale trafficScale lateral smoothing lanes divider edge dash gap density decorScale variation shadow count".split(" ");
  const newKeys = ["mouseSpeed", "keySpeed", "stickSpeed", "padSpeed", "padResponse", "padRelease"];
  const third = Road.fields.filter(f => !Road.collisionKeys.includes(f.key));
  const second = [
    ...third.filter(f => !newKeys.includes(f.key)),
    { ...Road.fields.find(f => f.key === "mouseSpeed"), key: "lateral", label: "Velocidad lateral" }
  ];
  const legacyFields = [
    ...second.filter(f => shared.includes(f.key)),
    ...["scroll", "minSpeed", "maxSpeed"].map(key => ({
      key, label: key, unit: "px/s", min: 0, max: key === "scroll" ? 1200 : 600, step: 5
    }))
  ];

  function presetName(value) {
    if (typeof value !== "string" || !value.trim() || value.length > 48 || /[\u0000-\u001f]/.test(value)) {
      throw new Error("Ingresá un nombre válido de hasta 48 caracteres.");
    }
    return value.trim();
  }

  function encode(params, name) {
    return {
      schemaVersion: Road.schema, prototypeVersion: Road.version,
      virtualResolution: { ...Road.screen, unit: "px" },
      ...(name ? { presetName: presetName(name) } : {}),
      parameters: Object.fromEntries(Road.fields.map(({ key, unit }) => [key, { value: params[key], unit }]))
    };
  }

  function valid(f, value) {
    if (f.options) return typeof value === "string" && Object.hasOwn(f.options, value);
    const steps = (value - f.min) / f.step;
    return Number.isFinite(value) && value >= f.min && value <= f.max &&
      Math.abs(steps - Math.round(steps)) < 1e-7;
  }

  function decode(data) {
    const resolution = data?.virtualResolution;
    const schema = data?.schemaVersion;
    const fields = schema === 1 ? legacyFields : schema === 2 ? second : schema === 3 ? third : Road.fields;
    if (![1, 2, 3, Road.schema].includes(schema) ||
        typeof data.prototypeVersion !== "string" || !data.prototypeVersion.trim() ||
        resolution?.width !== Road.screen.width || resolution.height !== Road.screen.height ||
        resolution.unit !== "px" || Object.keys(data.parameters ?? {}).length !== fields.length) {
      throw new Error("Versión, resolución o parámetros incompatibles.");
    }
    const params = {};
    for (const f of fields) {
      const item = data.parameters[f.key];
      if (item?.unit !== f.unit || !valid(f, item.value)) {
        throw new Error("Revisá el valor y la unidad de «" + f.label + "».");
      }
      params[f.key] = item.value;
    }
    for (const order of Road.speedOrders) {
      if (order.some((key, i) => i && params[key] < params[order[i - 1]])) {
        throw new Error("Revisá el orden de las velocidades.");
      }
    }
    const name = Object.hasOwn(data, "presetName") ? presetName(data.presetName) : "";
    if (schema === Road.schema) return { params, name, migrated: false };
    const current = { ...Road.defaults };
    for (const key of schema === 1 ? shared : Object.keys(params)) {
      if (key !== "lateral") current[key] = params[key];
    }
    if (schema < 3) current.mouseSpeed = current.keySpeed = current.stickSpeed = params.lateral;
    return { params: current, name, migrated: true, from: schema };
  }

  function presets() {
    const list = JSON.parse(localStorage.getItem(presetsKey) ?? "[]");
    if (!Array.isArray(list)) throw new Error("Lista de presets inválida.");
    return list.map(original => ({ ...decode(original), original }));
  }

  function savePresets(list) {
    localStorage.setItem(presetsKey, JSON.stringify(list.map(item => item.original ?? encode(item.params, item.name))));
  }

  function save(params, name) {
    localStorage.setItem(savedKey, JSON.stringify(encode(params, name)));
  }

  function load() {
    const json = localStorage.getItem(savedKey);
    if (!json) throw new Error("Todavía no hay una configuración guardada.");
    return decode(JSON.parse(json));
  }

  return { encode, decode, valid, presetName, presets, savePresets, save, load };
})();

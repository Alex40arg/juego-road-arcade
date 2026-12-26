// Version: v0.1
"use strict";

Road.storage = (() => {
  const savedKey = "road-arcade.dev.v1";
  const presetsKey = "road-arcade.presets.v1";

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
    const steps = (value - f.min) / f.step;
    return Number.isFinite(value) && value >= f.min && value <= f.max &&
      Math.abs(steps - Math.round(steps)) < 1e-7;
  }

  function decode(data) {
    const resolution = data?.virtualResolution;
    if (data?.schemaVersion !== Road.schema || data.prototypeVersion !== Road.version ||
        resolution?.width !== Road.screen.width || resolution.height !== Road.screen.height ||
        resolution.unit !== "px" || Object.keys(data.parameters ?? {}).length !== Road.fields.length) {
      throw new Error("Versión, resolución o parámetros incompatibles.");
    }
    const params = {};
    for (const f of Road.fields) {
      const item = data.parameters[f.key];
      if (item?.unit !== f.unit || !valid(f, item.value)) {
        throw new Error("Revisá el valor y la unidad de «" + f.label + "».");
      }
      params[f.key] = item.value;
    }
    if (params.minSpeed > params.maxSpeed) throw new Error("La velocidad mínima supera la máxima.");
    return { params, name: Object.hasOwn(data, "presetName") ? presetName(data.presetName) : "" };
  }

  function presets() {
    const list = JSON.parse(localStorage.getItem(presetsKey) ?? "[]");
    if (!Array.isArray(list)) throw new Error("Lista de presets inválida.");
    return list.map(decode);
  }

  function savePresets(list) {
    localStorage.setItem(presetsKey, JSON.stringify(list.map(item => encode(item.params, item.name))));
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

import { validateSave } from "./validate.js";
export const modes = [
  "bench",
  "learn",
  "scope",
  "body",
  "eco",
  "dissect",
  "challenge",
];
export const fresh = () => ({
  version: 2,
  mode: "bench",
  lang: "zh",
  seconds: 0,
  rate: 1,
  paused: false,
  modules: {},
  records: [],
  uncertainty: 0,
});
export function migrate(raw) {
  const v = JSON.parse(raw);
  if (v.version === 1) {
    v.seconds = v.elapsed ?? 0;
    v.version = 2;
  }
  if (
    v.version !== 2 ||
    !modes.includes(v.mode) ||
    !Number.isFinite(v.seconds) ||
    v.seconds < 0 ||
    !Array.isArray(v.records) ||
    !v.modules ||
    Array.isArray(v.modules) ||
    typeof v.modules !== "object" ||
    !v.records.every((r) => Number.isFinite(r.time) && Number.isFinite(r.value))
  )
    throw Error("Invalid save");
  const state = { ...fresh(), ...v };
  if (
    ![0.25, 0.5, 1, 2, 5, 10].includes(state.rate) ||
    !Number.isFinite(state.uncertainty) ||
    state.uncertainty < 0 ||
    !["en", "zh"].includes(state.lang) ||
    typeof state.paused !== "boolean"
  )
    throw Error("Invalid controls");
  for (const r of state.records) {
    r.error ??= 0;
    if (!Number.isFinite(r.error) || r.error < 0)
      throw Error("Invalid measurement");
  }
  return validateSave(state);
}
export function storageEngine(store, key = "bio-atlas-v2") {
  let base = store.getItem(key),
    recovered = false;
  function read() {
    if (base === null) return fresh();
    try {
      return migrate(base);
    } catch {
      const backup = store.getItem(key + ".bak");
      if (backup === null) throw Error("Invalid save");
      recovered = true;
      return migrate(backup);
    }
  }
  function save(state) {
    const json = JSON.stringify(state);
    if (base !== store.getItem(key)) return "conflict";
    if (json === base) return "saved";
    if (base && !recovered) store.setItem(key + ".bak", base);
    store.setItem(key, json);
    base = json;
    recovered = false;
    return "saved";
  }
  return {
    read,
    save,
    get recovered() {
      return recovered;
    },
  };
}
export function stats(rows) {
  if (!rows.length) return null;
  const n = rows.length,
    mean = rows.reduce((a, r) => a + r.value, 0) / n,
    x = rows.reduce((a, r) => a + r.time, 0) / n;
  const xx = rows.reduce((a, r) => a + (r.time - x) ** 2, 0),
    yy = rows.reduce((a, r) => a + (r.value - mean) ** 2, 0);
  const xy = rows.reduce((a, r) => a + (r.time - x) * (r.value - mean), 0);
  const slope = xx ? xy / xx : null;
  return {
    mean,
    sd: n > 1 ? Math.sqrt(yy / (n - 1)) : null,
    slope,
    intercept: xx ? mean - x * slope : null,
    r2: xx && yy ? (xy * xy) / (xx * yy) : null,
  };
}
export function clock(get) {
  const callbacks = new Set();
  function step(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    const s = get();
    s.seconds += dt;
    for (const fn of [...callbacks]) fn(dt);
  }
  return {
    step,
    tick(dt) {
      const s = get();
      if (!s.paused) step(dt * s.rate);
    },
    onTick(fn) {
      callbacks.add(fn);
      return () => callbacks.delete(fn);
    },
    clear() {
      callbacks.clear();
    },
  };
}

import { validMeadow, baseline } from "./life.js";
import { samples as slides } from "./scope-data.js";
import { catalog } from "./benchModel.js";
import { validate } from "./learn.js";
export function validateSave(state) {
  const reject = () => {
    throw Error("Damaged or unsupported save");
  };
  const check = (obj, depth = 0) => {
    if (depth > 24) reject();
    if (typeof obj === "number" && !Number.isFinite(obj)) reject();
    if (typeof obj === "string" && /[<>\u0000-\u0008]/.test(obj)) reject();
    if (obj && typeof obj === "object") {
      for (const [key, v] of Object.entries(obj)) {
        if (
          ["__proto__", "prototype", "constructor"].includes(key) ||
          /[<>]/.test(key)
        )
          reject();
        check(v, depth + 1);
      }
    }
  };
  // User text fields are escaped by their respective renderers.
  const validateItem = (a) => {
    if (
      !Object.hasOwn(catalog, a.id) ||
      ![a.x, a.y, a.angle, a.uid, a.volume, a.stock].every(Number.isFinite) ||
      (a.load && !Object.hasOwn(catalog, a.load)) ||
      (a.color && !/^#[0-9a-f]{6}$/i.test(a.color))
    )
      reject();
  };
  const { bench, learn, eco } = state.modules;
  if (bench) {
    if (
      !Array.isArray(bench.items) ||
      !Array.isArray(bench.closed) ||
      !Array.isArray(bench.favorites)
    )
      reject();
    bench.items.forEach((a) => {
      validateItem(a);
      if (
        a.volume < 0 ||
        !Number.isFinite(a.monoSugar ?? 0) ||
        (a.monoSugar ?? 0) < 0 ||
        !Number.isFinite(a.oilVolume ?? 0) ||
        (a.oilVolume ?? 0) < 0 ||
        (a.oilVolume ?? 0) > a.volume + 1e-7 ||
        !a.mix ||
        !a.activity ||
        ![...Object.values(a.mix), ...Object.values(a.activity)].every(
          (v) => Number.isFinite(v) && v >= 0,
        )
      )
        reject();
    });
    check(bench);
  }
  if (learn?.custom && !learn.custom.every(validate)) reject();
  if (eco && !validMeadow(eco)) reject();
  const { body, scope, challenge } = state.modules;
  if (scope) {
    const inside = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
    const point = (p) =>
      p && inside(p.x, -10000, 10000) && inside(p.y, -10000, 10000);
    if (
      !slides.some((m) => m.id === scope.sample) ||
      ![4, 10, 40, 100].includes(scope.objective) ||
      !inside(scope.light, 0, 100) ||
      !inside(scope.coarse, -20, 20) ||
      !inside(scope.fine, -10, 10) ||
      ![0, 1, 2].includes(scope.stain) ||
      !point(scope) ||
      (scope.a != null && !point(scope.a)) ||
      (scope.b != null && (!point(scope.a) || !point(scope.b)))
    )
      reject();
  }
  if (
    challenge &&
    ["weight", "target"].some(
      (k) =>
        challenge[k] != null &&
        (!Number.isFinite(challenge[k]) ||
          challenge[k] < 0 ||
          challenge[k] > 100),
    )
  )
    reject();
  if (
    body &&
    Object.keys(baseline()).some(
      (k) =>
        !Number.isFinite(body[k]) ||
        body[k] < 0 ||
        body[k] > (k === "pulse" ? 300 : 100) ||
        (["pulse", "resp", "adh", "hydration"].includes(k) && body[k] < 0.01),
    )
  )
    reject();
  for (const r of state.records)
    if (r.scene) {
      check(r.scene);
      r.scene.forEach(validateItem);
    }
  return state;
}

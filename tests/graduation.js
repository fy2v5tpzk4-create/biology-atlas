import test from "node:test";
import assert from "node:assert/strict";
import { experiments } from "../src/learnModels.js";
import { guides } from "../src/learnGuides.js";
import { samples } from "../src/dissectData.js";
import { geometry, renderMesh } from "../src/local3d.js";
import {
  baseline,
  physiology,
  meadow,
  validMeadow,
  nextDay,
  mass,
  energyPyramid,
} from "../src/life.js";
import { migrate, fresh } from "../src/core.js";
import { advance, create, materials } from "../src/benchModel.js";

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, `${x} vs ${y}`);

test("45 numerical anchors, bilingual questions and interpretations, all stated guide settings", () => {
  // Hand-chosen unit conversions, special cases and analytic checkpoints.
  const cases = [
    [20, 400, 50],
    [40, 100, 2.5],
    [5, 50, 0.6],
    [2, 60, 120],
    [20, 4, 500],
    [0.35, 10, 0],
    [100, 25, -247.88191],
    [12, 80, 40],
    [20, 40, 20],
    [43, 100, 50 * 2 ** 0.8],
    [2, 10, 50],
    [5, 20, 50],
    [2, 2, 100 - 100 / Math.E],
    [10, 80, 16],
    [2, 1, 0.2],
    [10, 3, 100 / Math.E],
    [25, 10, 0],
    [15, 20, 15],
    [70, 20, 56],
    [50, 10, 10 / Math.PI],
    [10, 2, 20],
    [20, 0.5, 5 * Math.PI],
    [100, 22, 0],
    [25, 30, 95 * (1 - 1 / Math.E) ** 2],
    [50, 8, 40 - 40 / Math.E],
    [5, 10, 0.15],
    [35, 50, 0.7],
    [30, 80, 8],
    [500, 12, 4.2],
    [2, 20, 70 + 20 / Math.E],
    [50, 50, 10],
    [99, 180, 1.8],
    [20, 100, 5 + 3 / Math.E],
    [1, 1, 75],
    [1, 0, 50],
    [2, 2, 37.5],
    [50, 1000, 250],
    [50, 80, 62.5],
    [30, 100, 4 / 3],
    [60, 10, 6],
    [10, 50, 200],
    [0, 400, 20],
    [2, 10, 100],
    [25, 3, 0.75],
    [20, 10, 0],
  ];
  assert.equal(guides.length, cases.length);
  for (const [i, [x, z, value]] of cases.entries()) {
    const e = experiments[i],
      g = guides[i];
    close(e.predict(x, z), value);
    for (const text of [g.question, g.interpretation])
      assert.equal(text.split("|").filter((x) => x.trim()).length, 2);
    for (const [v, range] of [
      ...g.inputs.map((x) => [x, e.x]),
      [g.fixed, e.z],
    ]) {
      assert.ok(v >= range.min && v <= range.max, e.title);
      const n = (v - range.min) / range.step;
      close(n, Math.round(n));
    }
  }
});
test("Biological trends and constraints across lessons, bench gases and body inputs", () => {
  const y = (id, x, z) => experiments[id - 1].predict(x, z);
  assert.ok(y(6, 0, 10) > 0 && y(6, 1, 10) < 0);
  assert.ok(y(10, 35, 100) > y(10, 70, 100) && y(11, 2, 10) > y(11, 7, 10));
  assert.ok(y(12, 5, 10) < y(12, 0, 10));
  assert.ok(y(17, 0, 4) < 0 && y(17, 50, 4) > 0 && y(18, 0, 100) === 0);
  for (const d of materials.filter((d) => d.area)) {
    const plant = create(d.id, 1, 0, 0);
    Object.assign(plant, { temp: 22, light: 0, humidity: 100 });
    advance([plant], 10);
    close(plant.oxygen, -plant.consumed);
    close(plant.carbon, plant.consumed);
    close(plant.uptake, 0);
    plant.light = 12000;
    plant.humidity = 50;
    advance([plant], 60);
    close(plant.carbon, -plant.oxygen);
    assert.ok(plant.oxygen > 0 && plant.uptake > 0);
  }
  for (const effort of [0, 100])
    for (const air of [55, 100]) {
      const b = physiology(
        {
          ...baseline(),
          air,
          effort,
          meal: 100,
          water: 100,
          challenge: 100,
          stress: 100,
        },
        3600,
      );
      assert.ok(Object.values(b).every((v) => Number.isFinite(v) && v >= 0));
      assert.ok(
        b.oxygen <= 1.05 &&
          b.glucose <= 2 &&
          b.hydration <= 1.5 &&
          b.power <= 1,
      );
      assert.deepEqual(
        migrate(JSON.stringify({ ...fresh(), modules: { body: b } })).modules
          .body,
        b,
      );
    }
  assert.throws(() => physiology(baseline(), -1));
});
test("Independent trophic exercise agrees with lesson 43, no nutrient creation", () => {
  for (const pct of [5, 10, 20, 30]) {
    const values = energyPyramid(pct);
    values.forEach((v, i) => {
      close(v, experiments[42].predict(i, pct));
      if (i) assert.ok(v < values[i - 1]);
    });
  }
  assert.throws(() => energyPyramid(110));
  const s = meadow(),
    original = mass(s);
  nextDay(s);
  close(mass(s), original);
  close(s.litter, 30 - s.flux.recycle + s.flux.mortality + 0.7 * s.flux.intake);
  close(s.mineral, 340 + s.flux.recycle - s.flux.growth);
  assert.ok(validMeadow(s));
});
test("Legacy ecology state and resumed drought sequence, reject malformed data before loading", () => {
  const save = (s) =>
    migrate(JSON.stringify({ ...fresh(), modules: { eco: s } })).modules.eco;
  const s = save(meadow());
  for (let i = 0; i < 200; i++) nextDay(s);
  const resumed = save(s);
  for (let i = 0; i < 365; i++) {
    nextDay(s);
    nextDay(resumed);
  }
  assert.deepEqual(s, resumed);
  for (const damage of [
    (x) => x.history[0].push(0),
    (x) => (x.light = -10),
    (x) => (x.species[2].food = [0, 0]),
    (x) => (x.species[2].food = [2]),
    (x) => (x.species[0].food = [1]),
    (x) => (x.litter = -1),
    (x) => (x.species[0].n = null),
    (x) => (x.species[1].opt = 500),
  ]) {
    const bad = structuredClone(s);
    damage(bad);
    assert.throws(() => save(bad));
  }
});
test("Visible 3D parts correspond to anatomical labels, rotation and isolation obey depth", () => {
  const frame = {
    width: 320,
    height: 240,
    data: new Uint8ClampedArray(320 * 240 * 4),
  };
  for (const id of ["eye", "stem"]) {
    const mesh = geometry(id),
      m = samples.find((x) => x.id === id);
    const camera = {
      zoom: 1,
      yaw: id === "eye" ? -0.24 : 0.16,
      pitch: id === "eye" ? 0.13 : 0.87,
      active: -1,
    };
    const ids = renderMesh(mesh, frame, camera);
    assert.notDeepEqual(ids, renderMesh(mesh, frame, { ...camera, yaw: 2 }));
    for (const [active, p] of m.parts.entries()) {
      assert.ok(ids.filter((x) => x === active).length > 35, p.name);
      const solo = renderMesh(mesh, frame, { ...camera, solo: true, active });
      assert.deepEqual(new Set(solo), new Set([-1, active]));
      assert.ok(ids.every((v, i) => v !== active || solo[i] === active));
    }
  }
});

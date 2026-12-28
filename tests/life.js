import test from "node:test";
import assert from "node:assert/strict";
import { baseline, physiology, meadow, nextDay, mass } from "../src/life.js";
test("Rest is stationary. First-order immune signal matches independent exponential solution", () => {
  let s = physiology(baseline(), 120);
  for (const [k, v] of Object.entries(baseline()))
    if (!["beat", "breath"].includes(k)) assert.equal(s[k], v);
  s.challenge = 100;
  physiology(s, 25);
  assert.ok(Math.abs(s.defence - (1 - 1 / Math.E)) < 1e-12);
});
test("Exercise and water retention, neural, endocrine and respiratory feedback", () => {
  const s = physiology({ ...baseline(), effort: 90 }, 90);
  assert.ok(
    s.pulse > 100 &&
      s.resp > 20 &&
      s.power > 0 &&
      s.co2 > 1 &&
      s.adh > 1 &&
      s.urine < 1 &&
      s.alert > 0,
  );
  const fed = physiology({ ...baseline(), meal: 100, water: 100 }, 100);
  assert.ok(
    fed.glucose > 1 && fed.glucose < 1.8 && fed.insulin > 1 && fed.urine > 1,
  );
  s.effort = 0;
  physiology(s, 200);
  assert.ok(Math.abs(s.pulse - 70) < 0.1);
});
test("No drift over 10,000 days including extinction, recycling and random droughts", () => {
  const s = meadow();
  assert.equal(mass(s), 641);
  for (let i = 0; i < 10000; i++) {
    nextDay(s);
    assert.ok(
      Math.abs(mass(s) - 641) < 1e-8 &&
        s.litter >= 0 &&
        s.mineral >= 0 &&
        s.species.every((x) => x.n >= 0 && x.tolerant >= 0 && x.tolerant <= 1),
    );
  }
  assert.ok(
    s.last > 0 && s.species.some((x) => !x.n) && s.species.some((x) => x.n),
  );
  assert.equal(s.history.length, 180);
});
test("Selection, seed reproducibility and no spontaneous recolonization", () => {
  const a = meadow(),
    b = meadow();
  a.pollution = b.pollution = 100;
  for (let i = 0; i < 20; i++) {
    nextDay(a);
    nextDay(b);
  }
  assert.deepEqual(a, b);
  assert.ok(a.species[0].tolerant > 0.1);
  a.light = 0;
  for (let i = 0; i < 500; i++) nextDay(a);
  assert.ok(a.species.every((x) => x.n === 0));
  a.light = 85;
  a.pollution = 0;
  for (let i = 0; i < 100; i++) nextDay(a);
  assert.ok(a.species.every((x) => x.n === 0));
});
test("Mineral competition lowers production after one day of depletion", () => {
  let a = meadow(),
    b = meadow();
  a.species = a.species.slice(0, 2);
  b.species = b.species.slice(0, 1);
  for (let i = 0; i < 10; i++) {
    nextDay(a);
    nextDay(b);
  }
  assert.ok(a.species[0].n < b.species[0].n);
});

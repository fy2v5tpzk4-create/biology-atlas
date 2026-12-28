import test from "node:test";
import assert from "node:assert/strict";
import { experiments as all, punnett, choose } from "../src/learnModels.js";
import { validate } from "../src/learn.js";
const y = (id, x, z) => all[id - 1].predict(x, z);
test("45 distinct bilingual lessons with finite outputs over sampled ranges", () => {
  assert.equal(all.length, 45);
  assert.equal(new Set(all.map((e) => e.title)).size, 45);
  for (const e of all) {
    for (const field of [
      e.title,
      e.principle,
      e.x.label,
      e.z.label,
      e.tools,
      e.output,
    ])
      assert.equal(field.split("|").filter(Boolean).length, 2);
    const values = new Set();
    for (const z of [e.z.min, e.z.initial, e.z.max]) {
      for (let i = 0; i <= Math.round((e.x.max - e.x.min) / e.x.step); i++) {
        const r = e.predict(e.x.min + i * e.x.step, z);
        assert.ok(Number.isFinite(r), e.title);
        values.add(r);
      }
    }
    assert.ok(values.size > 1);
  }
});
test("independent dimensions, rates, populations and limiting cases", () => {
  assert.equal(y(1, 20, 400), 50);
  assert.equal(y(3, 2, 100), 3);
  assert.equal(y(4, 1, 120), 120);
  assert.equal(y(5, 10, 20), 50);
  assert.equal(y(6, 0.35, 30), 0);
  assert.ok(Math.abs(y(7, 100, 25) + 247.88) < 0.1);
  assert.equal(y(9, 20, 50), 25);
  assert.equal(y(17, 25, 10), 0);
  assert.equal(y(23, 100, 24), 0);
  assert.equal(y(28, 30, 80), 8);
  assert.equal(y(29, 500, 12), 4.2);
  assert.equal(y(37, 50, 1000), 250);
  assert.equal(y(39, 25, 100), 0);
  assert.equal(y(42, 0, 250), 20);
  assert.equal(y(44, 25, 3), 0.75);
  assert.equal(y(45, 20, 10), 0);
});
test("allele segregation agrees with direct enumeration including multi-locus crosses", () => {
  for (let a = 0; a <= 2; a++)
    for (let b = 0; b <= 2; b++) {
      const grid = punnett(a, b).flat();
      assert.equal(y(34, a, b), 25 * grid.filter((g) => g !== "aa").length);
      assert.equal(y(35, a, b), 25 * grid.filter((g) => g === "Aa").length);
    }
  for (let z = 2; z <= 6; z++) {
    const bins = Array(2 * z + 1).fill(0);
    for (let j = 0; j < 4 ** z; j++)
      bins[j.toString(2).split("1").length - 1]++;
    bins.forEach((n, i) => assert.equal(choose(2 * z, i), n));
  }
});
test("custom protocols must have reachable targets on the input grid", () => {
  for (const e of all) {
    const c = {
      model: e.id,
      name: "Test",
      low: e.x.min,
      high: e.x.max,
      fixed: e.z.initial,
      target: e.predict(e.x.initial, e.z.initial),
      tolerance: 0,
    };
    assert.ok(validate(c), e.title);
    assert.ok(!validate({ ...c, target: -1e12 }));
    assert.ok(!validate({ ...c, fixed: e.z.max + 1 }));
  }
});

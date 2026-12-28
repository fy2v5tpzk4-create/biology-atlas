import { test } from "node:test";
import assert from "node:assert/strict";
import { samples, distance, bar, field } from "../src/scope.js";
import { plate } from "../src/scope-art.js";
test("50 labelled, distinct microscope illustrations", () => {
  assert.equal(samples.length, 50);
  for (const prop of ["id", "zh", "en", "cn", "note"])
    assert.equal(new Set(samples.map((x) => x[prop])).size, 50);
  const plates = samples.map((x) => plate(x.id));
  assert.equal(new Set(plates).size, 50);
  for (const svg of plates) assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
});
test("18 mm field number; metric conversion, scale bars and distance", () => {
  assert.deepEqual([4, 10, 40, 100].map(field), [4500, 1800, 450, 180]);
  assert.deepEqual([4, 10, 40, 100].map(bar), [1000, 200, 100, 40]);
  assert.equal(distance({ x: -30, y: 0 }, { x: 0, y: 40 }), 50);
});

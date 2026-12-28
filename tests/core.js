import test from "node:test";
import assert from "node:assert/strict";
import { clock, fresh, stats, migrate, storageEngine } from "../src/core.js";
import { chart, csv, word } from "../src/report.js";
import { unzipSync, strFromU8 } from "fflate";
test("Time scales, pause, step and unsubscribe", () => {
  const s = fresh(),
    c = clock(() => s);
  let observed = 0;
  const off = c.onTick((dt) => (observed += dt));
  s.rate = 5;
  c.tick(0.2);
  s.paused = true;
  c.tick(10);
  c.step(1);
  off();
  c.step(1);
  assert.equal(observed, 2);
  assert.equal(s.seconds, 3);
});
test("Conflict protection, backup recovery and migration", () => {
  const map = new Map(),
    db = {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
    };
  const a = storageEngine(db, "x"),
    b = storageEngine(db, "x");
  const state = a.read();
  state.seconds = 42;
  a.save(state);
  assert.equal(b.save(b.read()), "conflict");
  state.seconds = 43;
  a.save(state);
  map.set("x", "broken");
  const c = storageEngine(db, "x");
  assert.equal(c.read().seconds, 42);
  assert.ok(c.recovered);
  c.save(c.read());
  assert.equal(storageEngine(db, "x").read().seconds, 42);
  assert.equal(
    migrate(JSON.stringify({ ...state, version: 1, elapsed: 7 })).seconds,
    7,
  );
  assert.throws(() => migrate('{"version":99}'));
});
test("Least squares and uncertainty at equal and distinct times", () => {
  const rows = [
    { value: 3, time: 0, error: 1 },
    { value: 5, time: 1, error: 1 },
    { value: 7, time: 2, error: 1 },
  ];
  assert.deepEqual(stats(rows), {
    mean: 5,
    sd: 2,
    slope: 2,
    intercept: 3,
    r2: 1,
  });
  assert.equal(stats([rows[0], rows[0]]).slope, null);
  assert.doesNotMatch(chart(rows), /NaN|Infinity/);
});
test("Word and CSV preserve numeric negatives and protect spreadsheet strings", () => {
  const table = [
    ["x", "µm"],
    ["=12&<>", -3],
  ];
  assert.ok(csv(table).includes(`"'=12&<>","-3"`));
  const xml = strFromU8(unzipSync(word(table, "Summary"))["word/document.xml"]);
  assert.match(xml, /=12&amp;&lt;&gt;/);
  assert.match(xml, />-3</);
});
test("Damaged controls, negative inventories and unknown scene items reject", () => {
  for (const fields of [
    { rate: 1e90 },
    { uncertainty: -2 },
    { modules: { eco: { species: [{ n: -1 }] } } },
    { records: [{ time: 1, value: 0, scene: [{ id: "missing" }] }] },
  ])
    assert.throws(() => migrate(JSON.stringify({ ...fresh(), ...fields })));
});

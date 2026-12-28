import { test } from "node:test";
import assert from "node:assert/strict";
import { samples, start, score, operate } from "../src/dissect.js";
import { samples as slides } from "../src/scope-data.js";
test("Each dissection has an associated slide and original labelled sections", () => {
  assert.equal(samples.length, 15);
  for (const key of ["outline", "id", "en", "zh"])
    assert.equal(new Set(samples.map((x) => x[key])).size, 15);
  for (const m of samples) {
    assert.ok(
      slides.some((x) => x.id === m.id),
      m.id,
    );
    assert.ok(m.parts.length >= 3);
    for (const p of m.parts) {
      for (const v of [p.name, p.fn]) assert.match(v, /^[^|]+\|[^|]+$/);
      assert.ok(p.d.length > 18);
    }
  }
});
test("All specimens support guided, free, timed and identification sessions", () => {
  for (const m of samples)
    for (let mode = 0; mode < 4; mode++) {
      const s = start(m.id, mode);
      if (mode !== 2)
        for (let i = 0; i < 3; i++) {
          assert.equal(s.stage, i);
          if (mode !== 1) s.tool = i;
          operate(s, -1, 0);
        }
      assert.equal(s.stage, 3);
      s.tool = 3;
      for (const j of s.order) operate(s, j, 5);
      assert.equal(s.seen.length, m.parts.length);
      if (mode >= 2) {
        assert.equal(s.done, true);
        assert.equal(score(s), 100);
      }
    }
});
test("Assessment errors and timeout cannot increase scores", () => {
  const s = start("heart", 3, 5);
  s.tool = 1;
  operate(s, -1, 7);
  assert.equal(s.stage, 0);
  for (let i = 0; i < 3; i++) {
    s.tool = i;
    operate(s, -1, 9);
  }
  s.tool = 3;
  operate(s, 0, 10);
  operate(s, 1, 11);
  assert.equal(s.errors, 2);
  assert.equal(score(s), 14);
  operate(s, 2, 95);
  operate(s, 2, 96);
  assert.equal(s.done, true);
  assert.equal(score(s), 14);
});

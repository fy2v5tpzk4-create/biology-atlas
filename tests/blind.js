import test from "node:test";
import assert from "node:assert/strict";
import { newRound, restore, assess, ready } from "../src/blindModel.js";
import { samples } from "../src/scope-data.js";
test("Both permutations use existing slides and start at low power", () => {
  for (const [n, expected] of [
    [0, ["onion", "cheek"]],
    [0.99, ["cheek", "onion"]],
  ]) {
    const r = newRound(() => n);
    assert.deepEqual(
      r.slides.map((s) => s.view.sample),
      expected,
    );
    for (const s of r.slides) {
      assert.ok(samples.some((x) => x.id === s.view.sample));
      assert.equal(s.view.objective, 10);
      assert.equal(assess(s), "incomplete");
    }
    assert.deepEqual(restore(JSON.stringify(r)), r);
  }
});
test("Identification requires actual structure and non-colour evidence", () => {
  const [a, b] = newRound(() => 0).slides;
  for (const [s, guess, reason] of [
    [a, "onion", "rows"],
    [b, "cheek", "irregular"],
  ]) {
    Object.assign(s, { guess, reason });
    assert.equal(ready(s), false);
    for (const hit of ["miss", "unclear", "tiny", "correct"]) {
      s.pin = { hit };
      assert.equal(assess(s), hit);
    }
    for (const wrong of ["nucleus", "colour", s === a ? "irregular" : "rows"]) {
      s.reason = wrong;
      assert.equal(assess(s), "reason");
    }
    s.guess = s === a ? "cheek" : "onion";
    assert.equal(assess(s), "identity");
  }
});
test("Insufficient evidence is a separate outcome with no required mark", () => {
  const [s] = newRound().slides;
  s.guess = "unknown";
  assert.equal(ready(s), false);
  for (const reason of ["tooSmall", "unclear", "partial"]) {
    s.reason = reason;
    assert.equal(assess(s), "inconclusive");
  }
});
test("Bad session data must not reveal results or break the lab", () => {
  const r = newRound();
  r.submitted = true;
  assert.throws(() => restore(JSON.stringify(r)));
  r.submitted = false;
  r.slides[0].view.sample = "leaf";
  assert.throws(() => restore(JSON.stringify(r)));
});

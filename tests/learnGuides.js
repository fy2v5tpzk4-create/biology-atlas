import test from "node:test";
import assert from "node:assert/strict";
import { experiments } from "../src/learnModels.js";
import { guides } from "../src/learnGuides.js";
test("each guided comparison has bilingual analysis, distinct data and legal settings", () => {
  assert.equal(guides.length, 45);
  assert.equal(new Set(guides.map((g) => g.question)).size, 45);
  const fits = (v, x) =>
    x >= v.min &&
    x <= v.max &&
    Math.abs(Math.round((x - v.min) / v.step) - (x - v.min) / v.step) < 1e-7;
  guides.forEach(({ fixed, inputs, question, interpretation }, i) => {
    const e = experiments[i];
    assert.ok(fits(e.z, fixed), e.title);
    assert.ok(
      inputs.every((x) => fits(e.x, x)),
      e.title,
    );
    assert.ok(
      new Set(inputs.map((x) => e.predict(x, fixed))).size >= 2,
      e.title,
    );
    for (const v of [question, interpretation])
      assert.match(v, /[\u4e00-\u9fff].*\|.*[a-z]/);
  });
});

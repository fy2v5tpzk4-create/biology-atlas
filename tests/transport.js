import test from "node:test";
import assert from "node:assert/strict";
import { create, connect, advance } from "../src/benchModel.js";
import { experiments } from "../src/learnModels.js";
import { deficit } from "../src/transport.js";
test("Potato in pure water agrees across free and guided models", () => {
  const cup = create("beaker", 1, 0, 0),
    potato = create("potato", 2, 0, 0);
  cup.volume = 40;
  connect(potato, cup);
  advance([cup, potato], 120);
  const pct = 100 * (potato.mass / 5 - 1);
  assert.ok(Math.abs(pct - experiments[5].predict(0, 2)) < 1e-10);
  assert.ok(Math.abs(pct - 11.46) < 0.02);
  assert.ok(Math.abs(deficit(25, 50) - 1.584) < 0.001);
});

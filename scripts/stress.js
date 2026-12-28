// Multi-year numerical stress, not a prediction of actual populations.
import assert from "node:assert/strict";
import { meadow, mass, nextDay, validMeadow } from "../src/life.js";

const setups = {
  default: () => {},
  steady: (s) => (s.events = false),
  dark: (s) => (s.light = 0),
  drought: (s) => (s.water = 0),
  pollution: (s) => (s.pollution = 100),
  hot: (s) => (s.temp = 45),
  cold: (s) => (s.temp = -5),
  depleted: (s) => (s.litter = s.mineral = 0),
  noPlants: (s) => {
    s.species[0].n = s.species[1].n = 0;
  },
  noDiet: (s) => s.species.forEach((x) => (x.food = [])),
  crowded: (s) => {
    s.species[0].n = 5000;
    s.species[1].n = 2500;
    s.mineral = 1;
    s.litter = 0;
    s.species.forEach((x) => (x.rate = 1));
    for (let i = 0; i < 3; i++)
      s.species.push({ ...s.species[4], food: [0, 1], n: 900 });
  },
};
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8);
console.log(
  "regime | days | initial u | max absolute drift u | first extinction | final species u | mineral | litter",
);
for (const [name, init] of Object.entries(setups)) {
  const s = meadow();
  init(s);
  assert.ok(validMeadow(s));
  const initial = mass(s);
  let drift = 0,
    extinct = null;
  for (let i = 0; i < 50000; i++) {
    const mineral = s.mineral,
      litter = s.litter,
      previous = s.species.map((x) => x.n);
    nextDay(s);
    const f = s.flux;
    close(s.mineral, mineral + f.recycle - f.growth);
    close(s.litter, litter - f.recycle + 0.7 * f.intake + f.mortality);
    if (!s.light || !s.water || mineral + litter === 0)
      assert.equal(f.growth, 0);
    assert.ok(
      s.mineral >= 0 &&
        s.litter >= 0 &&
        s.history.length === Math.min(i + 1, 180),
    );
    s.species.forEach((x, j) => {
      assert.ok(
        x.n >= 0 && x.n <= initial + 1e-8 && x.tolerant >= 0 && x.tolerant <= 1,
      );
      if (!previous[j]) assert.equal(x.n, 0);
      if (x.producer ? !f.growth : !x.food.some((k) => previous[k] > 0))
        assert.ok(x.n <= previous[j] + 1e-10);
      if (previous[j] && !x.n) extinct ??= s.day;
    });
    drift = Math.max(drift, Math.abs(mass(s) - initial));
    close(mass(s), initial);
  }
  assert.ok(validMeadow(s));
  console.log(
    [
      name,
      s.day,
      initial,
      drift.toExponential(3),
      extinct ?? "—",
      s.species.map((x) => x.n.toFixed(3)).join(", "),
      s.mineral.toFixed(3),
      s.litter.toFixed(3),
    ].join(" | "),
  );
}

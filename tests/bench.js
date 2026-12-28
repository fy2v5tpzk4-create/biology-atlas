import test from "node:test";
import assert from "node:assert/strict";
import {
  tools,
  materials,
  create,
  connect,
  advance,
  reading,
  hue,
  catalog,
  compatible,
  osmolarity,
} from "../src/benchModel.js";
import { art } from "../src/benchArt.js";
import { samples as scope } from "../src/scope-data.js";
import { samples as dissect } from "../src/dissectData.js";
const make = (...ids) => ids.map((id, i) => create(id, i + 1, 0, 0));
test("bench catalog, artwork and observation routes", () => {
  assert.equal(tools.length, 40);
  assert.equal(materials.length, 84);
  assert.equal(Object.keys(catalog).length, 124);
  for (const d of [...tools, ...materials]) {
    assert.doesNotMatch(art(d.id), /undefined|NaN/);
    assert.ok(d.zh && d.en);
    if (d.group === 5)
      for (const db of [scope, dissect])
        assert.ok(
          db.some((x) => x.id === d.id),
          d.id,
        );
  }
});
test("every reagent dispenses, transfers conserve stock and reject overflow", () => {
  for (const d of materials.filter((x) => x.solute)) {
    for (const tool of tools.filter((t) => t.dose)) {
      const [source, pipette, cup] = make(d.id, tool.id, "beaker");
      assert.ok(connect(pipette, source));
      assert.ok(!connect(pipette, source));
      assert.ok(connect(pipette, cup));
      assert.equal(source.stock + cup.volume, 100);
    }
  }
  const [src, pip, cup] = make("water", "syringe", "cuvette");
  connect(pip, src);
  assert.ok(!connect(pip, cup));
  assert.equal(pip.load, "water");
});
test("each tool controls, transfers, measures or navigates", () => {
  for (const d of tools) {
    const [device, plant, potato, pip, water] = make(
      d.id,
      "mint",
      "potato",
      "pipette",
      "water",
    );
    if (d.cap) {
      connect(pip, water);
      assert.ok(connect(pip, device));
      assert.equal(device.volume, 1);
    }
    if (d.key) {
      const subject = [potato, plant, create("beaker", 6)].find((x) =>
        compatible(d, catalog[x.id]),
      );
      assert.ok(connect(device, subject));
      advance([device, subject], 1);
      assert.ok(Number.isFinite(reading(subject, d.key)));
    }
  }
});
test("osmosis conserves total mass and changes direction", () => {
  for (const d of materials.filter((x) => x.group === 7)) {
    const [cup, pip, water, food, iodine] = make(
      "flask",
      "syringe",
      "water",
      d.id,
      "iodine",
    );
    connect(pip, water);
    connect(pip, cup);
    connect(food, cup);
    advance([food, cup], 30);
    assert.ok(Math.abs(food.mass + cup.volume - 10) < 1e-8);
    if (d.iso) assert.ok(food.mass > 5);
    connect(pip, iodine);
    connect(pip, cup);
    assert.equal(hue(cup) === "#262443", d.starch > 0);
  }
  const [cup, pip, src, food] = make("tube", "syringe", "strong", "potato");
  connect(pip, src);
  connect(pip, cup);
  connect(food, cup);
  advance([cup, food], 30);
  assert.ok(food.mass < 5);
});
test("photosynthesis turns into net respiration in darkness for every plant", () => {
  for (const d of materials.filter((x) => x.area)) {
    const [plant] = make(d.id);
    advance([plant], 60);
    const day = plant.oxygen;
    plant.light = 0;
    advance([plant], 60);
    assert.ok(day > 0 && plant.oxygen < day && plant.uptake > 0);
  }
});
test("amylase substrate half-life at optimum, initial enzyme dilution 1:2", () => {
  const [cup, pip, substrate, enzyme] = make(
    "beaker",
    "pipette",
    "starch",
    "amylase",
  );
  for (const src of [substrate, enzyme]) {
    connect(pip, src);
    connect(pip, cup);
  }
  cup.temp = 37;
  advance([cup], 20 * Math.LN2);
  assert.ok(Math.abs(reading(cup, "starch") - 5) < 1e-8);
});
test("sensors reject incompatible subjects, low protein does not trigger biuret", () => {
  const [cup, apple, egg, biuret, pip, meter] = make(
    "beaker",
    "apple",
    "egg",
    "biuret",
    "pipette",
    "glucose",
  );
  assert.ok(!connect(meter, egg));
  connect(pip, biuret);
  connect(pip, cup);
  connect(apple, cup);
  assert.equal(hue(cup), "#318ac9");
  cup.sample = null;
  connect(egg, cup);
  assert.equal(hue(cup), "#8445b1");
});

test("Osmotic particles track glucose, fructose, disaccharides and ideal salt separately from oil", () => {
  const vessel = (id) => {
    const [cup, pip, source] = make("beaker", "pipette", id);
    assert.ok(connect(pip, source) && connect(pip, cup));
    return cup;
  };
  for (const [id, value] of [
    ["water", 0],
    ["saline", 18 / 58.44],
    ["sucrose", 0.5],
    ["dextrose", 50 / 180],
    ["honey", 100 / 180],
    ["lactose", 25 / 342],
    ["maltose", 60 / 342],
    ["fructose", 40 / 180],
  ]) {
    const cup = vessel(id);
    assert.ok(Math.abs(osmolarity(cup) - value) < 1e-9, id);
  }
  const cup = vessel("oil"),
    food = create("potato", 11, 0, 0);
  assert.equal(osmolarity(cup), null);
  connect(food, cup);
  const before = food.mass;
  advance([cup, food], 120);
  assert.equal(food.mass, before);
  const syrup = vessel("sucrose");
  syrup.activity.invertase = 1;
  syrup.ph = 4.5;
  advance([syrup], 720);
  assert.ok(osmolarity(syrup) > 0.99 && osmolarity(syrup) <= 1.0000001);
});

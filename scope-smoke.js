// Standalone offline microscopy acceptance, invoked with node scope-smoke.js.
import { build } from "esbuild";
import { chromium, webkit } from "playwright-core";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { samples } from "./src/scope.js";
const { outputFiles } = await build({
  entryPoints: ["src/scope.js"],
  bundle: true,
  write: false,
  format: "iife",
  globalName: "scope",
});
const wk = process.env.ENGINE === "webkit";
const browser = await (wk ? webkit : chromium).launch({
  executablePath:
    !wk && existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.setContent('<div id="lab"></div>');
  await page.addStyleTag({ path: "src/app.css" });
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.evaluate(() => {
    window.results = [];
    window.model = {};
    scope.mount(document.querySelector("#lab"), {
      t: (a, b) => b,
      state: model,
      record: (...args) => results.push(args),
    });
  });
  for (const sample of samples) {
    await page.selectOption("[data-set=sample]", sample.id);
    const drawn = await page.evaluate(() => {
      const box = document.querySelector(".tissue").getBBox();
      return [model.sample, box.width, box.height];
    });
    assert.equal(drawn[0], sample.id);
    assert.ok(drawn[1] > 50 && drawn[2] > 10, sample.id);
  }
  await page.tap("[data-set=slide]");
  assert.equal(await page.isEnabled("[data-action=measure]"), false);
  await page.tap("[data-set=slide]");
  await page.tap("[data-set=cover]");
  await page.selectOption("[data-set=stain]", "1");
  await page.tap("[data-set=graticule]");
  await page.evaluate(() => {
    for (const [key, value] of [
      ["fine", 2],
      ["coarse", 1],
      ["light", 95],
    ]) {
      const input = document.querySelector("[data-set=" + key + "]");
      input.value = value;
      input.dispatchEvent(new Event("input"));
    }
  });
  for (const [obj, expected] of [
    [4, 2250],
    [10, 900],
    [40, 225],
    [100, 90],
  ]) {
    await page.tap('[data-obj="' + obj + '"]');
    await page.tap("[data-action=measure]");
    const box = await page.locator(".field").boundingBox();
    for (const x of [0.25, 0.75])
      await page.touchscreen.tap(box.x + box.width * x, box.y + box.height / 2);
    await page.tap("[data-action=save]");
    const [, length, unit, details] = await page.evaluate(() => results.at(-1));
    assert.equal(unit, "µm");
    assert.equal(details.objective, obj);
    assert.equal(details.stain, 1);
    assert.equal(details.fine, 2);
    assert.equal(details.coarse, 1);
    assert.equal(details.light, 95);
    assert.equal(details.graticule, true);
    assert.ok(Math.abs(length - expected) < expected * 0.012, String(length));
  }
  await page.tap("[data-action=move]");
  const box = await page.locator(".field").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2);
  await page.mouse.up();
  assert.ok(Math.abs((await page.evaluate(() => model.x)) - 45) < 1);
  assert.deepEqual(errors, []);
  console.log(
    "Microscope: 50 fields, 4 calibrated touch measurements, slide, cover, tint, focus, light, pan passed",
  );
} finally {
  await browser.close();
}

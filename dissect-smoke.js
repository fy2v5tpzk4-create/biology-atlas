import { existsSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { samples } from "./src/dissect.js";
const { outputFiles } = await build({
  entryPoints: ["src/dissect.js"],
  bundle: true,
  write: false,
  format: "iife",
  globalName: "lab",
});
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (x) => errors.push(x.message));
  page.on("console", (x) => {
    if (x.type() === "error") errors.push(x.text());
  });
  await page.setContent(
    "<style>" +
      readFileSync("src/app.css", "utf8") +
      '</style><div id="lab" style="height:760px"></div>',
  );
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.evaluate(() => {
    window.s = {};
    lab.mount(document.getElementById("lab"), {
      t: (a, b) => b,
      record: () => {},
      state: s,
    });
  });
  for (const m of samples) {
    await page.selectOption("[data-sample]", m.id);
    await page.selectOption("[data-mode]", "1");
    for (let i = 0; i < 3; i++) await page.tap(".dscene");
    assert.equal(await page.evaluate(() => s.stage), 3, m.id);
    assert.equal(await page.locator("[data-part]").count(), m.parts.length);
    for (let i = 0; i < m.parts.length; i++) {
      await page.tap('[data-part="' + i + '"]');
      await page.tap('[data-act="detach"]');
      await page.tap('[data-act="restore"]');
    }
    assert.equal(await page.evaluate(() => s.seen.length), m.parts.length);
    await page.selectOption("[data-mode]", "2");
    const coordinates = await page.evaluate(() => {
      const result = {};
      const scene = document.querySelector(".dscene");
      const r = scene.getBoundingClientRect();
      for (let y = Math.ceil(r.y); y < r.bottom; y += 6)
        for (let x = Math.ceil(r.x); x < r.right; x += 6) {
          const node = document.elementFromPoint(x, y)?.closest("[data-i]");
          if (
            node &&
            [
              [1, 0],
              [0, 1],
              [-1, 0],
              [0, -1],
            ].every(
              ([dx, dy]) =>
                document
                  .elementFromPoint(x + dx, y + dy)
                  ?.closest("[data-i]") === node,
            )
          )
            result[node.dataset.i] ??= [x, y];
        }
      return result;
    });
    for (const i of await page.evaluate(() => s.order)) {
      assert.ok(coordinates[i], m.id + " " + i);
      await page.touchscreen.tap(...coordinates[i]);
    }
    assert.ok(await page.evaluate(() => s.done && s.errors === 0), m.id);
  }
  assert.deepEqual(errors, []);
  console.log(
    "15 guided sessions, 61 structure selection, separation and replacement cycles passed",
  );
} finally {
  await browser.close();
}

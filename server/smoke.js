import { experiments } from "../src/learnModels.js";
import { existsSync } from "node:fs";
// Run with node server/smoke.js from the project root, Chromium in PATH.
import { serve } from "./race.js";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const srv = serve();
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--no-sandbox"],
});
const errors = [];
try {
  const result = await build({
    entryPoints: ["src/challenge.js"],
    bundle: true,
    format: "iife",
    globalName: "game",
    write: false,
  });
  const page = await browser.newPage({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
  });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(e));
  await page.setContent("<main></main>");
  await page.addScriptTag({ content: result.outputFiles[0].text });
  await page.evaluate(() => {
    window.logs = [];
    window.closeGame = game.mount(document.querySelector("main"), {
      state: {},
      t: (_, en) => en,
      record: (...args) => window.logs.push(args),
    });
  });
  const click = (id) => page.locator('[data-act="' + id + '"]').tap();
  await click("pick0");
  await click("next");
  await click("lab");
  const before = await page.evaluate(() => window.logs.length);
  await click("submit");
  assert.equal(await page.evaluate(() => window.logs.length), before);
  await page.selectOption("#ch-run", "2");
  await click("submit");
  assert.equal(await page.evaluate(() => window.logs.length), before);
  await page.selectOption("#ch-pred", "-1");
  await click("submit");
  assert.match(await page.locator("article h2").innerText(), /^0 \/ 100/);
  for (let i = 0; i < 45; i++) {
    await page.selectOption("#ch-lab", String(i));
    await page.selectOption("#ch-run", "1");
    const e = experiments[i],
      z = e.z.initial;
    const final = e.predict(e.x.initial === e.x.max ? e.x.min : e.x.max, z);
    await page.selectOption(
      "#ch-pred",
      String(Math.sign(final - e.predict(e.x.initial, z))),
    );
    await click("submit");
    assert.match(await page.locator("article h2").innerText(), /^100 \/ 100/);
  }
  await click("race");
  await click("start");
  for (let i = 0; i < 10; i++) await click("pick0");
  await click("log0");
  await click("online");
  await page.fill("#ch-url", "http://127.0.0.1:" + srv.address().port);
  await click("create");
  await click("launch");
  page.setDefaultTimeout(10000);
  for (let i = 0; i < 10; i++) {
    await page.locator('[data-act="pick0"]').waitFor();
    await page.waitForTimeout(250);
    await click("pick0");
    if (i < 9)
      await page
        .getByText("#1 · " + (i + 1) + "/10", { exact: true })
        .waitFor();
  }
  await click("log0");
  assert.equal(await page.evaluate(() => window.logs.length), 49);
  assert.deepEqual(errors, []);
  await page.evaluate(() => window.closeGame());
  console.log(
    "Touch smoke passed, empty rejected, wrong retried, 45 full marks, local and HTTP rounds with replay",
  );
} finally {
  await browser.close();
  srv.close();
}

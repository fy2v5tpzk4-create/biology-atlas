import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, webkit } from "playwright-core";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const wk = process.env.ENGINE === "webkit";
const engine = wk ? "webkit" : "chromium";
const browser = await (wk ? webkit : chromium).launch({
  executablePath: wk
    ? webkit.executablePath()
    : existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
});
try {
  const p = await browser.newPage({
    offline: true,
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.setDefaultTimeout(6000);
  // Reproducible permutations without changing the production sampler.
  await p.addInitScript(() => {
    let draws = localStorage.getItem("bio-atlas-blind-v1") ? [0.9, 0.1] : [0];
    Math.random = () => draws.shift() ?? 0.1;
  });
  if (wk) await p.goto(new URL("./dist/index.html", import.meta.url).href);
  else {
    await p.route("http://atlas.test/index.html", (r) =>
      r.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
    await p.goto("http://atlas.test/index.html");
  }
  const tap = (q) => p.locator(q).tap();
  const pick = (q, v) => p.selectOption(q, v);
  const ss = async (tag) => {
    if (process.env.SCREENSHOTS)
      await p.screenshot({
        path: join(tmpdir(), "ab-" + engine + "-" + tag + ".png"),
      });
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("bio-atlas-blind-v1")));
  const others = () =>
    p.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(
          ([key]) => key !== "bio-atlas-blind-v1",
        ),
      ),
    );
  const order = async () => (await state()).slides.map((s) => s.view.sample);
  const choose = async (guess, reason) => {
    await pick("#bi-guess", guess);
    await pick("#bi-reason", reason);
  };
  const slide = (n) => tap('#panel [data-slide="' + n + '"]');
  const zoom = (n) => tap('#panel [data-obj="' + n + '"]');
  const results = async () =>
    p
      .locator("[data-result]")
      .evaluateAll((items) => items.map((node) => node.dataset.result));
  const pin = async (selector, where = "centre") => {
    await tap("#bi-mark");
    const coords = await p
      .locator("#panel .tissue " + selector)
      .first()
      .evaluate((node, where) => {
        const box = node.getBBox();
        const pt =
          where === "centre"
            ? new DOMPoint(box.x + box.width * 0.5, box.y + box.height * 0.5)
            : node.getPointAtLength(node.getTotalLength() * 0.15);
        const { x, y } = pt.matrixTransform(node.getScreenCTM());
        return [x, y];
      }, where);
    await p.touchscreen.tap(...coords);
    assert.equal(await p.locator("[data-blind-pin]").count(), 1);
  };
  const hidden = async () => {
    assert.equal(
      await p
        .locator(
          "#panel [data-set=sample],#panel [data-onion-cell],#panel [data-target],#panel [data-result]",
        )
        .count(),
      0,
    );
    assert.doesNotMatch(
      await p.locator("#panel .status").innerText(),
      /洋葱|口腔|onion|cheek/i,
    );
    assert.ok(!(await p.locator(".bi-tip").isVisible()));
    assert.equal(await p.locator("#panel .note").textContent(), "");
  };
  await tap("#play");
  await tap("#tab-scope");
  await pick("#lab [data-set=sample]", "leaf");
  await tap('#lab [data-obj="100"]');
  await tap("#save");
  await tap("#snapshotSave");
  await tap("#closePanel");
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  const original = await others();
  await tap("#blind-start");
  await ss("start");
  assert.deepEqual(await order(), ["onion", "cheek"]);
  await hidden();
  await tap("#bi-hint");
  assert.ok(await p.locator(".bi-tip").isVisible());
  await tap("#bi-hint");
  await tap("#bi-submit");
  await hidden();
  await zoom(40);
  await tap("#bi-reset");
  assert.equal((await state()).slides[0].view.objective, 10);
  await zoom(40);
  await pin("g:nth-of-type(46) rect", "edge");
  await choose("cheek", "irregular");
  await slide(1);
  await hidden();
  await zoom(100);
  await pick("#bi-kind", "nucleus");
  await pin("ellipse");
  await choose("onion", "rows");
  await ss("draft");
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await tap("#bi-exit");
  await p.waitForTimeout(90);
  assert.deepEqual(await others(), original);
  await p.reload();
  await tap("#blind-start");
  assert.equal(await p.locator("#bi-guess").inputValue(), "onion");
  assert.equal(await p.locator("[data-blind-pin]").count(), 1);
  await hidden();
  await tap("#bi-submit");
  assert.deepEqual(await results(), ["identity", "identity"]);
  assert.equal(await p.locator(".bi-cards [data-blind-pin]").count(), 2);
  await ss("wrong");
  await tap("#bi-retry");
  assert.deepEqual(await order(), ["cheek", "onion"]);
  await hidden();
  assert.equal(await p.locator("#bi-guess").inputValue(), "");
  await tap("#bi-lang");
  await zoom(100);
  await pin("path", "edge");
  await choose("cheek", "irregular");
  await slide(1);
  await zoom(40);
  await pin("g:nth-of-type(46) rect", "edge");
  await choose("onion", "rows");
  await tap("#bi-submit");
  await ss("correct");
  assert.deepEqual(
    await results(),
    ["correct", "correct"],
    JSON.stringify(await state()),
  );
  await tap("#bi-retry");
  await choose("unknown", "tooSmall");
  await slide(1);
  await zoom(100);
  await pick("#bi-kind", "nucleus");
  await pin("ellipse");
  await choose("cheek", "colour");
  await tap("#bi-submit");
  assert.deepEqual(await results(), ["inconclusive", "reason"]);
  await tap("#bi-retry");
  await choose("onion", "rows");
  await zoom(40);
  await pin("ellipse:nth-of-type(46)");
  await slide(1);
  await choose("cheek", "irregular");
  await zoom(100);
  await pick("#bi-kind", "nucleus");
  await pin("ellipse");
  await tap("#bi-submit");
  assert.deepEqual(await results(), ["miss", "correct"]);
  await tap("#bi-exit");
  await p.waitForTimeout(100);
  await tap("#blind-start");
  assert.deepEqual(await results(), ["miss", "correct"]);
  await tap("#bi-exit");
  await p.waitForTimeout(100);
  assert.deepEqual(await others(), original);
  assert.equal(await p.locator("#lab [data-set=sample]").inputValue(), "leaf");
  assert.deepEqual(errors, []);
  console.log(
    engine,
    "Both A/B orders, masked labels, optional hint, real marks, wrong → retry, colour rejected, insufficient evidence, exit/reload and lab isolation passed.",
  );
} finally {
  await browser.close();
}

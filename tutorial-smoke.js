import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, webkit, firefox } from "playwright-core";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.env.ENGINE || "chromium";
const browser = await { chromium, webkit, firefox }[engine].launch({
  executablePath:
    engine === "webkit"
      ? webkit.executablePath()
      : engine === "chromium" && existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
});
try {
  const p = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    offline: true,
  });
  const touch =
    engine === "chromium" ? await p.context().newCDPSession(p) : null;
  const finger = async (type, x, y) =>
    touch.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.setDefaultTimeout(3500);
  const tap = (selector) => p.locator(selector).tap();
  const tid = "bio-atlas-tutorial-v1";
  const progress = () =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), tid);
  const formal = () =>
    p.evaluate(
      (k) =>
        Object.fromEntries(
          Object.entries(localStorage).filter(([key]) => key !== k),
        ),
      tid,
    );
  const step = async (n) =>
    assert.equal(
      await p.locator(".tu-content").getAttribute("data-step"),
      String(n),
      await p.locator(".tu-coach").innerText(),
    );
  const hint = async () =>
    assert.ok((await p.locator(".tu-hint").innerText()).length > 5);
  const obj = (v) => tap('#panel [data-obj="' + v + '"]');
  const start = async (k) => {
    await tap("#tutorial");
    await tap('[data-course="' + k + '"]');
  };
  const set = async (k, v) => {
    const input = p.locator('#panel [data-set="' + k + '"]');
    if (touch) {
      const r = await input.boundingBox();
      const fraction = k === "coarse" ? (v + 20) / 40 : (v + 10) / 20;
      // Native range thumbs have an inset. Finish precisely with the touch stepper.
      await p.touchscreen.tap(
        r.x + 18 + (r.width - 36) * fraction,
        r.y + r.height / 2,
      );
      for (let i = 0; i < 3; i++) {
        const actual = Number(await input.inputValue());
        if (Math.abs(actual - v) <= (k === "fine" ? 1 : 0)) return;
        await tap('[data-nudge="' + Math.sign(v - actual) + '"]');
      }
      return;
    }
    await input.focus();
    await p.keyboard.press("Home");
    const min = Number(await input.getAttribute("min"));
    for (let i = min; i < v; i++) await p.keyboard.press("ArrowRight");
  };
  const point = async (selector) => {
    const r = await p.locator(selector).boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const pan = async (fraction = 1) => {
    const [x, y] = await point("[data-target]");
    const [cx, cy] = await point("#panel .field");
    if (touch) {
      await finger("touchStart", x, y);
      for (let i = 1; i <= 8; i++)
        await finger(
          "touchMove",
          x + ((cx - x) * fraction * i) / 8,
          y + ((cy - y) * fraction * i) / 8,
        );
      await finger("touchEnd");
      return;
    }
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + (cx - x) * fraction, y + (cy - y) * fraction, {
      steps: 8,
    });
    await p.mouse.up();
  };
  const pic = async (name) => {
    if (process.env.SCREENSHOTS)
      await p.screenshot({
        path: join(tmpdir(), "" + engine + "-" + name + ".png"),
      });
  };
  if (engine === "chromium") {
    await p.route("http://atlas.test/index.html", (r) =>
      r.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
    await p.goto("http://atlas.test/index.html");
  } else await p.goto(new URL("dist/index.html", import.meta.url).href);
  await tap("#play");
  await tap("#tab-scope");
  await p.selectOption("#lab [data-set=sample]", "leaf");
  await tap('#lab [data-obj="100"]');
  await tap("#save");
  await tap("#snapshotSave");
  await tap("#closePanel");
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  const original = await formal();
  assert.ok(
    original["bio-atlas-v2"] &&
      Object.keys(original).some((k) => k.startsWith("atlas-slot-")),
  );
  await start("scope");
  await step(0);
  await obj(40);
  await step(0);
  await hint();
  await obj(10);
  await step(1);
  await pic("find");
  await pan(0.35);
  await step(1);
  await hint();
  await pan();
  await step(2);
  await obj(40);
  await step(2);
  await hint();
  await obj(10);
  await set("coarse", -3);
  await step(2);
  await hint();
  await set("coarse", 0);
  await step(3);
  await obj(40);
  await step(4);
  await set("fine", -10);
  await step(4);
  await hint();
  await tap("#tu-exit");
  await p.waitForTimeout(80);
  assert.deepEqual(await formal(), original);
  assert.equal(await p.locator("#lab [data-set=sample]").inputValue(), "leaf");
  await p.reload();
  await start("scope");
  await step(4);
  await tap("#tu-lang");
  await step(4);
  await set("fine", -6);
  await step(5);
  await pic("mark");
  const [x, y] = await point("#panel [data-onion-nucleus]");
  await p.touchscreen.tap(x + 65, y);
  await step(5);
  await hint();
  await p.touchscreen.tap(x, y);
  await step(6);
  await pic("note");
  assert.equal(await p.locator("[data-pin]").count(), 1);
  await p.selectOption("#tu-shape", "0");
  await tap("#tu-log");
  await step(6);
  await hint();
  await p.selectOption("#tu-shape", "1");
  await p.selectOption("#tu-place", "1");
  await tap("#tu-log");
  await step(6);
  await hint();
  await p.selectOption("#tu-place", "0");
  await p.fill("#tu-note", "Elongated cells & purple nuclei.");
  await tap("#tu-lang");
  assert.equal(await p.locator("#tu-place").inputValue(), "0");
  await tap("#tu-log");
  await step(7);
  await p.selectOption("#tu-cause", "0");
  await tap("#tu-explain");
  await step(7);
  await hint();
  await p.selectOption("#tu-cause", "1");
  await p.selectOption("#tu-effect", "1");
  await tap("#tu-explain");
  await step(7);
  await hint();
  await p.selectOption("#tu-effect", "0");
  await tap("#tu-explain");
  await step(8);
  assert.equal((await progress()).scope.observation.objective, 40);
  assert.equal((await progress()).scope.explanation.cause, "widerField");
  assert.match(await p.locator(".tu-log").innerText(), /purple nuclei/);
  assert.equal((await progress()).flower.step, 0);
  const beforeBlind = await progress();
  await tap("#tu-blind");
  await tap("#bi-exit");
  await p.waitForTimeout(100);
  assert.deepEqual(await progress(), beforeBlind);
  const { ["bio-atlas-blind-v1"]: separate, ...otherKeys } = await formal();
  assert.ok(separate);
  assert.deepEqual(otherKeys, original);
  original["bio-atlas-blind-v1"] = separate;
  await start("scope");
  await step(8);
  await tap("#tu-done");
  await p.setViewportSize({ width: 768, height: 1024 });
  await tap("[data-course=flower]");
  await step(0);
  await tap(".tu-flower-svg");
  await step(0);
  await hint();
  await tap('[data-layer="3"]');
  await step(1);
  await pic("flower");
  const selectPart = async (i) => {
    const hit = await p.locator(".tu-flower-svg").evaluate((svg, i) => {
      const r = svg.getBoundingClientRect();
      for (let y = r.top + 6; y < r.bottom; y += 4)
        for (let x = r.left + 6; x < r.right; x += 4) {
          if (
            [
              [0, 0],
              [3, 3],
              [-3, -3],
            ].every(
              ([a, b]) =>
                document.elementFromPoint(x + a, y + b)?.closest("[data-i]")
                  ?.dataset.i === String(i),
            )
          )
            return [x, y];
        }
    }, i);
    assert.ok(hit, "missing part " + i);
    await p.touchscreen.tap(...hit);
  };
  await selectPart(2);
  await step(1);
  await hint();
  await selectPart(0);
  await step(1);
  await selectPart(0);
  await step(1);
  await hint();
  await tap('[data-layer="0"]');
  await tap(".tu-flower-svg");
  await step(1);
  await hint();
  await tap('[data-layer="3"]');
  await selectPart(1);
  await step(2);
  await tap('[data-answer="2"]');
  await step(2);
  await hint();
  await tap("#tu-lang");
  await tap('[data-answer="1"]');
  await step(3);
  assert.deepEqual((await progress()).flower.seen, [0, 1]);
  await tap("#tu-replay");
  await step(0);
  await tap("#tu-exit");
  await p.waitForTimeout(100);
  assert.deepEqual(await formal(), original);
  await start("scope");
  await step(8);
  await tap("#tu-replay");
  await step(0);
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  assert.deepEqual(await formal(), original);
  await start("scope");
  await step(0);
  assert.equal(await p.locator("#tu-blind").count(), 0);
  await tap("#tu-exit");
  await p.waitForTimeout(80);
  assert.deepEqual(errors, []);
  console.log(
    engine,
    "tutorials passed: low/high optics, corrective feedback, real pin, log, explanation, flower layers and hit tests, replay, exit, isolated saves",
  );
} finally {
  await browser.close();
}

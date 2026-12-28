import { chromium, webkit, firefox } from "playwright-core";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { modes } from "./src/core.js";
import { samples } from "./src/dissectData.js";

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
    offline: true,
    hasTouch: true,
    viewport: { width: 1024, height: 820 },
  });
  p.setDefaultTimeout(8000);
  const errors = [],
    external = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url()) && r.url() !== "http://atlas.test/index.html")
      external.push(r.url());
  });
  if (engine === "chromium") {
    const url = "http://atlas.test/index.html";
    await p.route(url, (r) =>
      r.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
    await p.goto(url);
  } else await p.goto(new URL("dist/index.html", import.meta.url).href);
  const tap = (q) => p.locator(q).first().tap();
  const change = (q, v) => p.selectOption(q, v);
  const tab = (m) => tap("#tab-" + m);
  const visible = (q) => p.locator(q).isVisible();
  await tap("#play");
  for (const mode of modes) {
    await tab(mode);
    const unnamed = await p.evaluate(() =>
      [...document.querySelectorAll("button,input,select,textarea")]
        .filter(
          (n) =>
            n.getClientRects().length &&
            !n.title &&
            !n.getAttribute("aria-label") &&
            !n.getAttribute("aria-labelledby") &&
            !n.labels?.length &&
            !(n.tagName === "BUTTON" && n.textContent.trim()),
        )
        .map((n) => n.outerHTML.slice(0, 65)),
    );
    assert.deepEqual(unnamed, [], mode + " control labels " + unnamed);
  }
  await tab("dissect");
  await change("[data-mode]", "2");
  assert.equal(
    await p
      .locator("[data-act=model-eye],.observe-start,[data-act=scope]")
      .count(),
    0,
  );
  await change("[data-mode]", "0");
  for (const m of samples) {
    await change("[data-sample]", m.id);
    await tap("[data-act=scope]");
    assert.equal(await p.inputValue("[data-set=sample]"), m.id);
    assert.equal(await visible("[data-related=body]"), !!m.body);
    await tap("[data-related=dissect]");
    assert.equal(await p.inputValue("[data-sample]"), m.id);
  }
  for (const id of ["eye", "stem"]) {
    const btn = "[data-act=model-" + id + "]";
    await tap(btn);
    const cv = p.locator(".atlas-model canvas");
    const hash = () => cv.evaluate((c) => c.toDataURL());
    const before = await hash();
    // The centre of each initial projection contains retina or pith respectively.
    await cv.tap();
    assert.equal(
      await p.locator("[data-structure][aria-pressed=true]").count(),
      1,
    );
    await tap("[data-solo]");
    assert.equal(await p.getAttribute("[data-solo]", "aria-pressed"), "true");
    await tap("[data-reset]");
    assert.ok((await hash()) === before);
    await cv.press("ArrowRight");
    await cv.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
    assert.ok((await hash()) !== before);
    const box = await cv.boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + 40);
    const rotated = await hash();
    await p.mouse.down();
    await p.mouse.move(box.x + 135, box.y + 130, { steps: 6 });
    await p.mouse.up();
    await cv.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
    assert.ok((await hash()) !== rotated);
    await p.locator(".atlas-model input").press("ArrowRight");
    assert.equal(await p.inputValue(".atlas-model input"), "105");
    for (const [i, part] of samples.find((m) => m.id === id).parts.entries()) {
      await tap('[data-structure="' + i + '"]');
      assert.ok(
        (await p.innerText(".atlas-model [role=status]")).includes(
          part.fn.split("|")[id === "eye" ? 0 : 1],
        ),
      );
    }
    await tap("[data-reset]");
    const times = await cv.evaluate(async (c) => {
      const ms = [];
      for (let i = 0; i < 26; i++) {
        const start = performance.now();
        c.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
        await new Promise((r) => requestAnimationFrame(r));
        if (i >= 2) ms.push(performance.now() - start);
      }
      return ms.sort((a, b) => a - b);
    });
    console.log(
      engine,
      browser.version(),
      id,
      "640x480 input to draw (24 frames) median/p95 ms",
      ((times[11] + times[12]) / 2).toFixed(1),
      times[22].toFixed(1),
    );
    await p.keyboard.press("Escape");
    await p.locator(".atlas-model").waitFor({ state: "hidden" });
    await tap(btn);
    await tap("[data-slide-link]");
    assert.equal(await p.inputValue("[data-set=sample]"), id);
    const old = await p.getAttribute(".tissue", "transform");
    await p.locator(".field").press("ArrowLeft");
    assert.notEqual(await p.getAttribute(".tissue", "transform"), old);
    await tap("[data-related=dissect]");
    if (id === "eye") await tap("#lang");
  }
  await tab("body");
  for (const organ of [
    "lung",
    "brain",
    "heart",
    "intestine",
    "kidney",
    "muscle",
  ]) {
    await tap('[data-id="' + organ + '"]');
    assert.equal(await visible("#lfDissect"), organ !== "muscle");
    await tap("#lfScope");
    assert.equal(await p.inputValue("[data-set=sample]"), organ);
    await tap("[data-related=body]");
    assert.equal(await p.getAttribute("#lfSystems .active", "data-id"), organ);
  }
  await tab("eco");
  await tap("#step");
  assert.ok((await p.innerText("#flux")).includes("Uptake"));
  await p.locator("#efficiency").press("End");
  assert.match(await p.innerText("#pyramid"), /270 kJ/);
  await tab("learn");
  await tap("#lEdit");
  const protocol = {
    model: 1,
    name: "Class A",
    low: 10,
    high: 30,
    fixed: 400,
    target: 25,
    tolerance: 0,
  };
  await p.fill("#lJson", JSON.stringify({ ...protocol, target: 1000 }));
  await tap("#lCreate");
  assert.ok((await p.innerText("#lError")).length);
  await p.fill("#lJson", JSON.stringify(protocol));
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    tap("#lExport"),
  ]);
  assert.deepEqual(JSON.parse(readFileSync(await file.path())), protocol);
  await p.fill("#lJson", "");
  await p.setInputFiles("#lFile", {
    name: "protocol.json",
    mimeType: "application/json",
    buffer: readFileSync(await file.path()),
  });
  await p.waitForFunction(() =>
    document.querySelector("#lJson").value.includes("Class A"),
  );
  await tap("#lCreate");
  assert.equal(await p.inputValue("#lSelect"), "46");
  assert.ok(await p.locator("#lz").isDisabled());
  await tap("#lRead");
  await tap("#analysis");
  assert.ok((await p.innerText("article")).includes("Simulation"));
  const [report] = await Promise.all([
    p.waitForEvent("download"),
    p.getByRole("button", { name: "JSON", exact: true }).tap(),
  ]);
  const rows = JSON.parse(readFileSync(await report.path()));
  assert.ok(rows.every((row) => row.source.includes("simulation")));
  assert.ok(rows.some((row) => row.details.score === 100));
  await tap("#closePanel");
  await p.setViewportSize({ width: 390, height: 844 });
  await tab("dissect");
  await tap("[data-act=model-eye]");
  await tap('[data-structure="1"]');
  assert.ok(
    await p
      .locator(".atlas-model")
      .evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
  );
  await tap("[data-close]");
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(
    engine,
    "offline, seven landing control label check, 15 round trips, 6 organ links, mesh selection, 390px touch, ecology, teacher JSON cycle and assessed report passed",
  );
} finally {
  await browser.close();
}

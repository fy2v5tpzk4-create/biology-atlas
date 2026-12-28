import { chromium, webkit, firefox } from "playwright-core";
import { readFile } from "node:fs/promises";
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
  const errors = [];
  const open = async () => {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1180, height: 820 },
      hasTouch: true,
      acceptDownloads: true,
    });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => errors.push(e.message));
    if (engine === "chromium") {
      const url = "http://atlas.test/index.html";
      await p.route(url, (r) =>
        r.fulfill({ path: "dist/index.html", contentType: "text/html" }),
      );
      await p.goto(url);
    } else await p.goto(new URL("dist/index.html", import.meta.url).href);
    await p.tap("#play");
    await p.tap("#tab-scope");
    return p;
  };
  let p = await open();
  const tap = (sel) => p.locator(sel).first().tap();
  const act = (a) => tap('[data-ob="' + a + '"]');
  const entry = (k) => p.locator('[data-entry="' + k + '"]');
  const set = (key, v) => entry(key).fill(v);
  const select = (key, v) => p.selectOption("#ob-" + key, String(v));
  const launch = () => tap(".observe-start");
  const point = async (sel, x, y) => {
    const el = p.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const r = await el.boundingBox();
    return [r.x + r.width * x, r.y + r.height * y];
  };
  const spot = async (x, y, sel = ".ob-field") =>
    p.touchscreen.tap(...(await point(sel, x, y)));
  const download = async (action) => {
    const [d] = await Promise.all([p.waitForEvent("download"), act(action)]);
    return (await readFile(await d.path())).toString();
  };
  const ruler = async () =>
    Number(
      (await p.locator(".ob-tag").first().textContent()).trim().split(/\s+/)[1],
    );
  const assertPrivate = (data) =>
    assert.ok(
      !/SECRET_|onion|洋葱|细胞壁|花药|花粉|criterion|targets|teacher-arrow/i.test(
        data,
      ),
      "Hidden content leaked",
    );
  const restore = async () => {
    await p.waitForTimeout(3150);
    await p.reload();
    await launch();
  };

  await tap("[data-action=measure]");
  await spot(0.46, 0.5, ".field");
  await spot(0.54, 0.5, ".field");
  const oldLength = await p.locator(".length").textContent();
  await tap('[data-obj="40"]');
  assert.equal(await p.locator(".length").textContent(), oldLength);
  assert.match(oldLength, /µm.*mm/);
  await launch();
  assert.ok(Math.abs((await ruler()) - 144) < 7);
  await act("undoMark");
  await act("ruler");
  await spot(0.4, 0.5);
  await spot(0.6, 0.5);
  const um = await ruler();
  assert.ok(Math.abs(um - 90) < 3, String(um));
  const displayed = () =>
    p
      .locator(".ob-ink g>path")
      .first()
      .evaluate((path) => path.getTotalLength());
  const segment = await displayed();
  for (const zoom of [2, 4, 1.5, 1]) {
    await select("zoom0", zoom);
    assert.equal(await ruler(), um);
    assert.ok(Math.abs((await displayed()) - segment * zoom) < 0.01);
    if (zoom === 2) {
      await spot(0.3, 0.5);
      await spot(0.7, 0.5);
      const second = Number(
        (await p.locator(".ob-tag").nth(1).textContent())
          .trim()
          .split(/\s+/)[1],
      );
      assert.ok(Math.abs(second - um) < 2);
      console.log(
        engine,
        "PASS independent second placement at 200%",
        second,
        "µm. Scaled SVG line and stored distance checked.",
      );
      await act("undoMark");
    }
  }
  await select("obj0", 10);
  assert.equal(await ruler(), um);
  await select("unit", "mm");
  assert.ok(Math.abs((await ruler()) - um / 1000) < 1e-8);
  await select("unit", "µm");
  await act("compare");
  assert.equal(await p.locator(".ob-field").count(), 2);
  const low = await p.locator(".ob-tissue").first().getAttribute("transform");
  await select("obj2", 100);
  await select("zoom2", 1.5);
  assert.equal(
    await p.locator(".ob-tissue").first().getAttribute("transform"),
    low,
  );
  await act("pan");
  const pt = await point('[data-pane="2"]', 0.5, 0.5);
  await p.mouse.move(...pt);
  await p.mouse.down();
  await p.mouse.move(pt[0] + 31, pt[1] + 12, { steps: 5 });
  await p.mouse.up();
  assert.equal(
    await p.locator(".ob-tissue").first().getAttribute("transform"),
    low,
  );
  await act("align");
  await act("arrow");
  await set("label", "My-arrow");
  await spot(0.3, 0.3);
  await spot(0.5, 0.5);
  await set("title", "A <cell>");
  await set("notes", "Observations & notes");
  await set("labels", "My-label");
  await set("scale", "40 µm");
  await set("evidence", "patterns");
  const pen = await point(".ob-paper", 0.2, 0.3);
  await p.mouse.move(...pen);
  await p.mouse.down();
  await p.mouse.move(pen[0] + 65, pen[1] + 39, { steps: 12 });
  await p.mouse.up();
  assert.equal(await p.locator(".ob-paper path").count(), 1);
  await restore();
  assert.equal(await ruler(), um);
  assert.equal(await p.locator(".ob-paper path").count(), 1);
  assert.equal(await p.locator(".ob-field").count(), 2);
  assert.equal(await entry("evidence").inputValue(), "patterns");
  const marked = await download("export"),
    clean = await download("clean");
  assert.match(marked, /My-arrow/);
  assert.match(marked, /My-label/);
  assert.match(marked, /A &lt;cell&gt;/);
  assert.doesNotMatch(clean, /My-arrow|My-label|#a43b1b|#00675e/);
  assert.match(clean, /Observations &amp; notes/);
  for (const action of ["demo0", "demo1"]) {
    await act(action);
    assert.equal(await p.locator(".ob-field").count(), 2);
    assert.ok(await entry("evidence").inputValue());
  }
  await act("free");
  assert.equal(await entry("title").inputValue(), "A <cell>");
  console.log(
    engine,
    "PASS ruler",
    um,
    "µm =",
    Number((um / 1000).toFixed(6)),
    "mm, 4 zoom settings, objective, two fields, pen, reload, examples, both HTML reports",
  );
  await select("image", "diagram/flower");
  assert.ok(await p.locator('[data-ob="ruler"]').isDisabled());
  assert.equal(
    await p.locator("#ob-unit,#ob-obj0,[data-ob=compare]").count(),
    0,
  );
  await select("zoom0", 2);
  await act("arrow");
  await set("label", "Part 1");
  await spot(0.22, 0.28);
  await spot(0.5, 0.5);
  const diagram = await download("export");
  assert.match(diagram, /仅供观察，不可测实际尺寸/);
  assert.doesNotMatch(diagram, /µm|\bmm\b/);
  await act("teacher");
  await select("part", 1);
  await set("prompt", "Name two parts");
  await set("name", "SECRET_TARGET");
  await set("criterion", "SECRET_CRITERIA");
  await p.fill("#ob-points", "3");
  await tap('[data-ob="reference"]');
  await spot(0.5, 0.45);
  await act("add");
  await set("name", "SECRET_SECOND");
  await set("criterion", "SECRET_SECOND_CRITERIA");
  await spot(0.52, 0.62);
  await restore();
  await act("teacher");
  assert.equal(await entry("name").inputValue(), "SECRET_TARGET");
  assert.equal(await p.locator(".ob-tag").count(), 2);
  const key = await download("key"),
    file = await download("send");
  assert.match(key, /SECRET_CRITERIA/);
  assert.match(key, /SECRET_SECOND/);
  assertPrivate(file);
  assert.deepEqual(JSON.parse(file).points, [3, 1]);
  await act("preview");
  assertPrivate(await p.locator("#panel").innerHTML);
  await act("free");
  await act("teacher");
  await tap("#ob-hide");
  await act("preview");
  assert.match(await p.locator(".ob-guide").innerText(), /花药/);
  await act("exit");
  await tap("#tab-dissect");
  await launch();
  assert.ok(await p.locator('[data-ob="ruler"]').isDisabled());
  console.log(
    engine,
    "PASS 2D diagram protection, two target task, teacher restore, visible labels and hidden preview, separate key",
  );
  await p.context().close();

  p = await open();
  await launch();
  const upload = (buffer) =>
    p.setInputFiles("#ob-file", {
      name: "task.json",
      mimeType: "application/json",
      buffer: Buffer.from(buffer),
    });
  await upload("{}");
  await p.locator("#ob-msg:not(:empty)").waitFor();
  await upload(file);
  await p.locator('[data-unsure="0"]').waitFor();
  assertPrivate(await p.locator("#panel").innerHTML);
  await tap('[data-unsure="0"]');
  await act("export");
  assert.ok(await p.locator("#ob-msg").innerText());
  await set("reason0", "Insufficient detail");
  await set("answer1", "Student choice");
  await set("reason1", "Visible outline");
  await restore();
  await act("continue");
  assert.equal(await entry("reason0").inputValue(), "Insufficient detail");
  for (const action of ["export", "clean"]) {
    const answer = await download(action);
    assertPrivate(answer);
    assert.match(answer, /证据不足/);
    assert.match(answer, /Student choice/);
    assert.match(answer, /Insufficient detail/);
    assert.doesNotMatch(answer, /µm|\bmm\b/);
  }
  await act("lang");
  assert.match(await p.locator("#panel").innerText(), /Insufficient evidence/);
  await p.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await p
      .locator(".ob-layout")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await act("exit");
  const state = await p.evaluate(() =>
    JSON.stringify(
      Object.entries(localStorage).filter(
        ([k]) => k.startsWith("bio-atlas-v2") || k.includes("teacher/"),
      ),
    ),
  );
  assert.doesNotMatch(
    state,
    /SECRET_|Student choice|Insufficient detail|teacher\//,
  );
  assert.deepEqual(errors, []);
  console.log(
    engine,
    "PASS new offline profile, invalid & valid task import, reason required, answer reload, both student files inspected, English & narrow viewport",
  );
} finally {
  await browser.close();
}

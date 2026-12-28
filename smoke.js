import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, webkit, firefox } from "playwright-core";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import assert from "node:assert/strict";
import { modes } from "./src/core.js";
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
  const ctx = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    offline: true,
    acceptDownloads: true,
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on("pageerror", (err) => {
    console.error(err.message.slice(0, 240));
    errors.push(err.message);
  });
  p.on("console", (msg) => {
    if (msg.type() === "error") {
      console.error(msg.text().slice(0, 220));
      errors.push(msg.text());
    }
  });
  const tap = (sel) => p.locator(sel).first().tap();
  if (engine === "chromium") {
    await p.route("http://atlas.test/index.html", (route) =>
      route.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
    await p.goto("http://atlas.test/index.html");
  } else await p.goto(new URL("dist/index.html", import.meta.url).href);
  await tap("#play");
  for (const mode of modes) {
    await tap("#tab-" + mode);
    assert.ok(
      await p
        .locator("#lab")
        .innerText()
        .then((x) => x.length > 25),
      mode,
    );
    if (process.env.SHOTS)
      await p.screenshot({
        path: join(tmpdir(), "" + engine + "-" + mode + ".png"),
      });
    console.log(
      engine,
      mode,
      await p
        .locator("#lab")
        .evaluate((e) => [e.clientWidth, e.scrollWidth, e.scrollHeight]),
    );
  }
  await tap("#tab-bench");
  for (const side of [0, 1]) await tap('[data-fold="' + side + '"]');
  assert.equal(await p.locator(".ba aside:visible").count(), 0);
  for (const side of [0, 1]) await tap('.ba-info [data-act="' + side + '"]');
  assert.equal(await p.locator(".ba aside:visible").count(), 2);
  await tap("[data-act=demo]");
  await tap("[data-act=record]");
  await tap("[data-act=sample]");
  for (let n = 0; n < 5; n++) await tap("#step");
  await tap("#analysis");
  assert.equal(await p.locator("article tr").count(), 3);
  assert.ok((await p.locator("article figure").count()) === 2);
  await tap("#closePanel");
  await tap("#tab-scope");
  await tap('[data-obj="10"]');
  await tap("[data-action=measure]");
  const field = await p.locator(".field").boundingBox();
  for (const f of [1 / 6, 5 / 6])
    await p.touchscreen.tap(
      field.x + field.width * f,
      field.y + field.height / 2,
    );
  await tap("[data-action=save]");
  await tap("#analysis");
  const measured = Number(await p.locator("#panel td").nth(3).innerText());
  assert.ok(Math.abs(measured - 1200) < 10, "measurement " + measured);
  for (const format of ["CSV", "JSON", "HTML", "Word"]) {
    const [d] = await Promise.all([
      p.waitForEvent("download"),
      p.getByRole("button", { name: format, exact: true }).tap(),
    ]);
    const bytes = await readFile(await d.path());
    const value =
      format === "Word"
        ? strFromU8(unzipSync(bytes)["word/document.xml"])
        : bytes.toString();
    assert.ok(value.includes(String(measured)), format);
  }
  await tap("#closePanel");
  await tap("#save");
  await tap("#snapshotSave");
  await tap("#closePanel");
  await tap("#tab-eco");
  await tap("#step");
  await tap("#snapshot");
  await tap("#records");
  assert.ok((await p.locator("#panel tr").count()) > 3);
  await tap("#closePanel");
  await tap("#save");
  await tap("#slots button");
  assert.equal(
    await p.locator("#tab-scope").getAttribute("aria-current"),
    "true",
  );
  await tap("#lang");
  for (const mode of modes) await tap("#tab-" + mode);
  await p.waitForTimeout(3200);
  await p.reload();
  assert.equal(await p.locator("html").getAttribute("lang"), "en");
  await tap("#records");
  assert.equal(await p.locator("#panel tr").count(), 4);
  assert.deepEqual(errors, []);
  console.log(
    "Offline bilingual navigation, touch measurement, reports, save and restore passed.",
    measured,
  );
} finally {
  await browser.close();
}

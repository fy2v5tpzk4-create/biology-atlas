import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { experiments } from "./src/learnModels.js";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const context = await browser.newContext({
    offline: true,
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
  });
  const errors = [];
  context.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
  context.setDefaultTimeout(6000);
  const url = "http://atlas.test/index.html";
  await context.route(url, (r) =>
    r.fulfill({ path: "dist/index.html", contentType: "text/html" }),
  );
  const page = await context.newPage();
  await page.goto(url);
  await page.tap("#play");
  await page.tap("#tab-learn");
  for (const e of experiments) {
    await page.selectOption("#lSelect", String(e.id));
    await page.locator("#lRead").tap();
  }
  await page.tap("#records");
  assert.equal(await page.locator("#panel tr").count(), 46);
  const actual = await page
    .locator("#panel tr td:nth-child(4)")
    .allTextContents();
  experiments.forEach((e, i) =>
    assert.ok(
      Math.abs(Number(actual[i]) - e.predict(e.x.initial, e.z.initial)) < 1e-10,
      e.title,
    ),
  );
  const printed = await page.pdf({ format: "A4" });
  const pdf = execFileSync("pdftotext", ["-layout", "-", "-"], {
    input: printed,
    encoding: "utf8",
  });
  assert.match(pdf, /Biology Atlas/);
  for (const e of experiments)
    assert.ok(
      pdf.includes('"model":' + e.id + ",") ||
        pdf.replace(/\s/g, "").includes('"model":' + e.id + ","),
      e.title,
    );
  await page.tap("#closePanel");
  console.log(
    "All 45 lesson UI measurements match recorded values, printed PDF",
  );
  await page.tap("#tab-challenge");
  await page.tap("[data-act=online]");
  await page.tap("[data-act=create]");
  await page.getByText(/连接失败/).waitFor();
  await page.tap("[data-act=race]");
  await page.getByText(/120/).first().waitFor();
  console.log("Failed network request → local race");
  await page.tap("#tab-eco");
  await page.waitForTimeout(3100);
  const tab = await context.newPage();
  await tab.goto(url);
  await tab.tap("#tab-body");
  await tab.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await page.waitForFunction(
    () => document.querySelector("#save").style.background !== "",
  );
  await page.tap("#tab-dissect");
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  const saved = await tab.evaluate(() =>
    JSON.parse(localStorage.getItem("bio-atlas-v2")),
  );
  assert.equal(saved.mode, "body");
  assert.equal(saved.records.length, 45);
  await page.close();
  await tab.evaluate(() => localStorage.setItem("bio-atlas-v2", "invalid"));
  await tab.reload();
  await tab.tap("#records");
  assert.equal(await tab.locator("#panel tr").count(), 46);
  console.log(
    "Multi-tab conflict protected, malformed primary recovered from backup",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

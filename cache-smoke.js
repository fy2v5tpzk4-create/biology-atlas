import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { chromium, webkit } from "playwright-core";
import assert from "node:assert/strict";
const srv = createServer((req, res) => {
  const sw = req.url === "/sw.js";
  res.setHeader("content-type", sw ? "application/javascript" : "text/html");
  res.end(readFileSync(sw ? "dist/sw.js" : "dist/index.html"));
});
await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
const wk = process.env.ENGINE === "webkit";
const b = await (wk ? webkit : chromium).launch({
  executablePath: wk
    ? webkit.executablePath()
    : existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
});
try {
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:" + srv.address().port + "/");
  await p.waitForFunction(
    () =>
      navigator.serviceWorker.controller &&
      document.documentElement.dataset.offline === "ready",
    null,
    { timeout: 10000 },
  );
  srv.close();
  await p.context().setOffline(true);
  const result = await p.reload();
  assert.ok(result.fromServiceWorker());
  await p.click("#tab-dissect");
  assert.ok(await p.locator(".dlab").isVisible());
  console.log("Offline reload after server shutdown", b.version());
} finally {
  srv.close();
  await b.close();
}

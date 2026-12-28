import { inventory } from "./inventory.js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, lstatSync, readdirSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { formulas } from "./formulas.js";
import { manifest, notices } from "./notices.js";
const read = (path) => readFileSync(path, "utf8");
const sha = (data, format = "hex") =>
  createHash("sha256").update(data).digest(format);
const pkg = JSON.parse(read("package.json"));
const lock = JSON.parse(read("package-lock.json"));
assert.equal(pkg.version, lock.version);
assert.equal(pkg.version, lock.packages[""].version);
assert.ok(pkg.private);
assert.deepEqual(JSON.parse(read("docs/dependencies.json")), manifest);
for (const p of manifest) {
  assert.match(p.url, /^https:\/\/registry\.npmjs\.org\//);
  assert.match(p.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
  assert.ok(p.license);
}
assert.equal(read("THIRD_PARTY"), notices);
assert.equal(read("docs/FORMULAS.md"), formulas);
assert.equal(read("docs/ASSETS.md"),inventory);
const html = read("dist/index.html");
assert.ok(html.includes(pkg.version));
const code = html.match(/<script>([\s\S]+)<\/script>/)[1];
assert.ok(html.includes("'sha256-" + sha(code, "base64") + "'"));
assert.ok(read("dist/sw.js").includes(sha(html)));
assert.doesNotMatch(
  html,
  /<(?:script|link|img|iframe)\b[^>]*\s(?:src|href)=["']https?:/i,
);
const license = html
  .split('<template id="licenses">')[1]
  .split("</template>")[0]
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&amp;", "&");
for (const text of [notices, read("LICENSE")])
  assert.ok(license.includes(text));
const catalog = read("dist/catalog.json");
assert.equal(
  sha(catalog),
  "d05aec85fe010838fec0a0a1ba88251cedb998e2d1fea16728aff32140025787",
  "Review catalog changes against rc.3 before updating the baseline",
);
console.log(
  "PASS lock metadata, inventory, formulas, notices, script CSP, offline cache revision, rc.3 catalog",
);
const dist = ["dist/index.html", "dist/sw.js", "dist/catalog.json"];
function list(root = "") {
  return readdirSync(root || ".", { withFileTypes: true }).flatMap((entry) => {
    const path = root + entry.name;
    if ([".git", "dist", "node_modules", "release"].includes(path)) return [];
    return entry.isDirectory() ? list(path + "/") : [path];
  });
}
const files = list();
const forbidden = [
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\b(?:gh[pousr]_|github_pat_|sk-|xox[baprs]-)[a-zA-Z0-9_-]{20,}/,
  /(?:api[_-]?key|secret|password|auth[_-]?token)\s*[:=]\s*["'][^"']{8,}/i,
  /https?:\/\/[^\/\s"']+:[^\/\s"']+@/i,
  /\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /(?:\/(?:home|Users|workspace|tmp|mnt\/data)\/|[a-z]:\\Users\\)/i,
  /https?:\/\/(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/,
];
for (const path of [...files, ...dist]) {
  assert.ok(lstatSync(path).isFile(), path);
  assert.ok(
    !/(^|\/)(?:node_modules|\.git|\.env|\.npmrc|coverage|\.DS_Store|__pycache__)(?:\.|\/|$)/.test(
      path,
    ),
    path,
  );
  assert.match(
    path,
    /(?:\.(?:js|json|css|md|yml|txt|py|sh|html)|^LICENSE|^THIRD_PARTY|^\.gitignore)$/,
  );
  const data = read(path);
  assert.ok(!data.includes("\0"), path);
  for (const reg of forbidden)
    if (reg.test(data))
      throw Error(
        "Review potential sensitive content in " +
          path +
          " (rule " +
          forbidden.indexOf(reg) +
          ")",
      );
  if (path.endsWith(".md"))
    for (const [, dest] of data.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|#)/.test(dest)) continue;
      const target = relative(
        ".",
        resolve(dirname(path), dest.split("#")[0]),
      ).replaceAll("\\", "/");
      assert.ok(files.includes(target), path + " missing link " + dest);
    }
}
for (const required of [
  "README.md",
  "README.zh-CN.md",
  ".github/workflows/test.yml",
  "SECURITY.md",
  "CONTRIBUTING.md",
  "CODE_OF_CONDUCT.md",
  "docs/SCIENCE.md",
  "docs/COVERAGE.md",
  "docs/TEACHING.md",
  "docs/BUILD.md",
  "CHANGELOG.md",
  "PUBLIC-MANIFEST.md",
  "LICENSE",
  "THIRD_PARTY",
])
  assert.ok(files.includes(required), required);
console.log(
  "PASS file types, local document links, sensitive pattern and text-only inventory checks for " +
    files.length +
    " source files and 3 build products",
);
assert.deepEqual(
  files.sort(),
  read("scripts/source-files.txt").trimEnd().split(/\r?\n/),
  "Check the source file inventory and review additions before packaging",
);

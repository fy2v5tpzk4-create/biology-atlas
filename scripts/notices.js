import { readFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const packages = JSON.parse(read("package-lock.json")).packages;
export const runtime = Object.keys(packages).filter(
  (k) => k && !packages[k].dev,
);
export const notices = runtime
  .map((k) =>
    [
      k.slice("node_modules/".length) +
        " " +
        packages[k].version +
        " — " +
        packages[k].resolved,
      read(k + "/LICENSE").trimEnd() + "\n",
    ].join("\n\n"),
  )
  .join("\n");
export const manifest = Object.entries(packages)
  .filter(([k]) => k)
  .map(([k, p]) => ({
    name: k.slice("node_modules/".length),
    version: p.version,
    scope: p.optional
      ? "optional development platform"
      : p.dev
        ? "development"
        : "bundled",
    license:
      k === "node_modules/lucide" ? "ISC AND MIT (Feather subset)" : p.license,
    url: p.resolved,
    integrity: p.integrity,
  }));

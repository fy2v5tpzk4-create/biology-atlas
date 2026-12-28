import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { notices, runtime } from "./scripts/notices.js";
if (readFileSync("THIRD_PARTY", "utf8") !== notices)
  throw Error("Review THIRD_PARTY against installed licenses");
const licenses = (
  "Biology Atlas original code and documentation — MIT. Third-party terms follow.\n" +
  readFileSync("LICENSE", "utf8") +
  "\n" +
  notices
)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");
const result = await build({
  entryPoints: ["src/app.js"],
  bundle: true,
  metafile: true,
  write: false,
  format: "iife",
  target: "safari15.4",
  legalComments: "inline",
  minify: true,
});
const used = Object.keys(
  Object.values(result.metafile.outputs)[0].inputs,
).filter((k) => k.startsWith("node_modules/"));
if (
  used.some((k) => !runtime.some((root) => k.startsWith(root + "/"))) ||
  runtime.some((root) => !used.some((k) => k.startsWith(root + "/")))
)
  throw Error("Review the runtime dependency inventory");
const script = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const hash = createHash("sha256").update(script).digest("base64");
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  `<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self' https: http://localhost:* http://127.0.0.1:*; worker-src 'self'; base-uri 'none'; form-action 'none'"><title>Biology Atlas</title><style>${readFileSync("src/app.css", "utf8")}</style></head><body><header id="bar"></header><nav id="tabs"></nav><main id="lab"></main><dialog id="panel"></dialog><output id="toast" role="status"></output><script>${script}</script><template id="licenses">${licenses}</template></body></html>`,
);
const version = createHash("sha256")
  .update(readFileSync("dist/index.html"))
  .digest("hex");
writeFileSync(
  "dist/sw.js",
  `
const prefix='biology-atlas-'+self.registration.scope+'-'
const key=prefix+'${version}'
const page=new URL('index.html',self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.add(new Request(page,{cache:'reload'}))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||event.request.mode!=='navigate')return
 const url=new URL(event.request.url)
 url.search=''
 url.hash=''
 if(url.href===page||url.href===self.registration.scope)event.respondWith(caches.open(key).then(cache=>cache.match(page)).then(html=>html||fetch(event.request)))
})
`,
);

import { tools, materials } from "./src/benchModel.js";
import { samples as slides } from "./src/scope-data.js";
import { samples as dissections } from "./src/dissectData.js";
import { experiments } from "./src/learnModels.js";
import { guides } from "./src/learnGuides.js";
import { cards } from "./src/challengeDeck.js";
writeFileSync(
  "dist/catalog.json",
  JSON.stringify(
    {
      tools,
      materials,
      slides,
      dissections,
      experiments: experiments.map((e, i) => ({ ...e, guide: guides[i] })),
      cards,
    },
    null,
    2,
  ),
);

import { fragment } from "./scope-art.js";
import { diagram, start } from "./dissect.js";
import { esc } from "./report.js";
import { length, span, project } from "./observationModel.js";

export const warning = (t) =>
  t(
    "仅供观察，不可测实际尺寸",
    "Observation only. Actual dimensions cannot be measured.",
  );
export const number = (n, unit) =>
  Number(n.toFixed(unit === "mm" ? 6 : 3)) + " " + unit;
export function scaleBar(image, v, unit) {
  if (!image.calibrated) return null;
  const width = span(image, v);
  const value = [1, 2, 5, 10, 20, 40, 50, 100, 200, 500, 1000]
    .filter((n) => n <= width / 4)
    .pop();
  return {
    px: (600 * value) / width,
    label: number(unit === "mm" ? value / 1000 : value, unit),
  };
}
export const markText = (image, m, unit) =>
  m.type === "arrow" ? m.label : number(length(image, m.a, m.b, unit), unit);
export function overlay(image, v, marks, unit) {
  const bar = scaleBar(image, v, unit);
  const scale = bar
    ? `<g transform="translate(300 552)" fill="white"><rect x="-100" y="-26" width="200" height="53" rx="10" fill="#102e40"/><path d="M${-bar.px / 2} 12h${bar.px}" stroke="white" stroke-width="4"/><text text-anchor="middle" font-size="22">${bar.label}</text></g>`
    : "";
  return (
    marks
      .map((m, i) => {
        const a = project(image, v, m.a),
          b = project(image, v, m.b);
        const arrow = m.type === "arrow",
          color = arrow ? "#a43b1b" : "#00675e";
        const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const end = arrow
          ? '<path d="M0 0L-19 -9L-16 0L-19 9Z"/>'
          : '<path d="M0 -11V11" fill="none"/>';
        return `<g stroke="${color}" fill="${color}" stroke-width="4">
 <path stroke="white" stroke-width="7" d="M${a.x} ${a.y}L${b.x} ${b.y}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>
 <g transform="translate(${b.x} ${b.y}) rotate(${angle})">${end}</g>
 <circle cx="${a.x}" cy="${a.y}" r="15" stroke="white" stroke-width="2"/>
 <text x="${a.x}" y="${a.y + 7}" fill="white" stroke="none" text-anchor="middle" font-size="20" font-weight="bold">${i + 1}</text></g>`;
      })
      .join("") + scale
  );
}
export function transform(image, v) {
  const factor = 600 / span(image, v);
  return (
    `translate(${300 - v.x * factor} ${300 - v.y * factor}) scale(${factor}) ` +
    (image.calibrated
      ? "scale(" + image.item.width / 100 + ")"
      : "translate(-160 -160)")
  );
}
export function scene(image, v, marks, unit, index) {
  const drawing = image.calibrated
    ? fragment(image.item.id)
        .replace(/ data-onion-(cell|nucleus)/g, "")
        .replaceAll("micro-focus", "obFocus" + index)
    : diagram(image.item, start(image.item.id, 2), () => String())
        .replace(/<title>.*?<\/title>| data-i="\d+"/g, "")
        .replace(/(id="|url\(#)d/g, "$1ob" + index + "d");
  return `<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" class="ob-field" data-pane="${index}" style="background:${image.calibrated ? "#fffdf0" : "#173548"};overflow:hidden">
 <g class="ob-tissue" stroke="${image.calibrated ? "#624e59" : "none"}" stroke-linejoin="round" transform="${transform(image, v)}">${drawing}</g>
 <g class="ob-ink" font-family="sans-serif">${overlay(image, v, marks, unit)}</g></svg>`;
}
export const sketchPaths = (lines) =>
  lines
    .map(
      (line) =>
        `<path d="M${line.map((p) => p.x + " " + p.y).join(" L")}l.1 .1"/>`,
    )
    .join("");
export const sketch = (lines) =>
  `<svg class="ob-paper" viewBox="0 0 600 360" xmlns="http://www.w3.org/2000/svg" stroke="#193a50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${sketchPaths(lines)}</svg>`;
export const indexList = (b) => (b.compare ? [1, 2] : [0]);
export function caption(image, v, i, t) {
  return image.calibrated
    ? [t("单视野", "Field"), t("低倍", "Low"), t("高倍", "High")][i] +
        " · " +
        v.objective +
        "× " +
        t("物镜", "objective") +
        " · Ø " +
        number(span(image, v), "µm")
    : warning(t);
}
// A static report assembled from the public prompt and visible learner fields only.
export function reportHTML(image, b, t, marked, sheet = null, teacher = null) {
  const title = teacher
    ? t("教师参考答案 · 请单独保存", "Teacher key · keep private")
    : b.title || t("观察记录", "Observation record");
  const line = (k, s) => `<p><b>${esc(k)}</b>　${esc(s)}</p>`;
  const marks = marked ? b.marks : [];
  const heading = sheet?.hide
    ? t("课堂图像", "Class image")
    : t(image.item.zh, image.item.en);
  const prompt = teacher || sheet;
  return `<!doctype html><html lang="${t("zh", "en")}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'"><title>${esc(title)}</title>
 <style>body{font:16px/1.55 system-ui;color:#15334a;max-width:850px;margin:auto;padding:22px}small,b{color:#07695e}h1,p,li{white-space:pre-wrap;overflow-wrap:anywhere}section{display:flex;gap:16px;flex-wrap:wrap}figure{flex:1 1 265px;max-width:530px;margin:0 auto;break-inside:avoid}svg{display:block;width:100%;border:1px solid #abc2c7;print-color-adjust:exact;-webkit-print-color-adjust:exact}.ob-paper{max-width:550px}li{padding:4px}</style>
 <small>Biology Atlas　/　${t("模拟教学图","Simulated diagram")}　/　${esc(heading)}</small><h1>${esc(title)}</h1>
 ${prompt ? line(t("题目", "Prompt"), prompt.prompt) : ""}
 <section>${indexList(b)
   .map(
     (i) =>
       `<figure>${scene(image, b.views[i], marks, b.unit, i)}<figcaption>${caption(image, b.views[i], i, t)} · ${b.views[i].zoom}× ${t("画面缩放", "display zoom")}</figcaption></figure>`,
   )
   .join("")}</section>
 ${image.calibrated ? line(t("标定", "Calibration"), t("教学模型 · 视场数 18 mm · 目镜 10×", "Teaching model · FN 18 mm · ocular 10×")) : ""}
 ${marks.length ? "<ol>" + marks.map((m) => "<li>" + esc(markText(image, m, b.unit)) + "</li>").join("") + "</ol>" : ""}
 ${
   teacher
     ? teacher.targets
         .map((r, i) =>
           line(
             i +
               1 +
               ". " +
               r.name +
               " (" +
               r.points +
               " " +
               t("分", "pts") +
               ")",
             r.criterion,
           ),
         )
         .join("")
     : line(t("观察笔记", "Notes"), b.notes) +
       (sheet
         ? b.answers
             .map(
               (a, i) =>
                 line(
                   i + 1 + " (" + sheet.points[i] + " " + t("分", "pts") + ")",
                   a.unknown ? t("证据不足", "Insufficient evidence") : a.text,
                 ) + line(t("理由", "Reason"), a.reason),
             )
             .join("")
         : "") +
       "<h2>" +
       t("手绘观察", "Observation sketch") +
       "</h2>" +
       sketch(b.strokes) +
       (marked ? line(t("标签", "Labels"), b.labels) : "") +
       line(
         t("手绘比例尺", "Sketch scale"),
         image.calibrated ? b.scale : warning(t),
       ) +
       line(t("证据", "Evidence"), b.evidence)
 }
 </html>`;
}

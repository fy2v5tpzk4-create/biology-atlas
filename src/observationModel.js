import { samples as slides, field, distance } from "./scope.js";
import { samples as diagrams } from "./dissectData.js";

// The source catalog alone determines calibration. Diagram coordinates have no unit.
export const images = [
  ...slides.map((item) => ({
    item,
    key: "slide/" + item.id,
    calibrated: Number.isFinite(item.width) && item.width > 0,
  })),
  ...diagrams.map((item) => ({
    item,
    key: "diagram/" + item.id,
    calibrated: false,
  })),
];
export const findImage = (key) => images.find((image) => image.key === key);
export const pointOK = (p) =>
  p && [p.x, p.y].every((x) => Number.isFinite(x) && Math.abs(x) < 1e5);
export function length(image, a, b, unit = "µm") {
  if (
    !image?.calibrated ||
    !pointOK(a) ||
    !pointOK(b) ||
    !["µm", "mm"].includes(unit)
  )
    return null;
  return distance(a, b) / (unit === "mm" ? 1000 : 1);
}
export function span(image, view) {
  return (image.calibrated ? field(view.objective) : 380) / view.zoom;
}
// SVG viewBox is 600 square. Endpoints always stay in specimen coordinates.
export function project(image, view, p, inverse = false) {
  const factor = 600 / span(image, view);
  const axis = (k) =>
    inverse ? view[k] + (p[k] - 300) / factor : 300 + (p[k] - view[k]) * factor;
  return { x: axis("x"), y: axis("y") };
}
export const view = (objective, x = 0, y = 0) => ({ objective, x, y, zoom: 1 });
export function viewsFor(image, live) {
  const { width } = image.item;
  const objective =
    live?.objective ??
    (width > 900 ? 4 : width > 260 ? 10 : width > 80 ? 40 : 100);
  const x = -live?.x || 0,
    y = -live?.y || 0;
  return [
    view(objective, x, y),
    view(width > 900 ? 4 : 10, x, y),
    view(width > 120 ? 40 : 100, x, y),
  ];
}
export const validView = (v, choices) =>
  pointOK(v) &&
  choices.includes(v.objective) &&
  [1, 1.5, 2, 3, 4].includes(v.zoom);
export const blankTarget = () => ({
  name: "",
  criterion: "",
  points: 1,
  arrow: null,
});
export function notebook(image, live) {
  const marks = [];
  if (live?.slide && live.cover && length(image, live.a, live.b) > 0)
    marks.push({ type: "ruler", a: live.a, b: live.b });
  return {
    views: viewsFor(image, live),
    compare: false,
    marks,
    unit: "µm",
    title: "",
    notes: "",
    labels: "",
    scale: "",
    evidence: "",
    strokes: [],
    answers: [],
  };
}
export const blankLesson = (image) => ({
  image: image.key,
  hide: true,
  prompt: "",
  targets: [blankTarget()],
  view: viewsFor(image)[0],
});
export const answer = () => ({ unknown: false, text: "", reason: "" });
export const lineOK = (mark) =>
  pointOK(mark?.a) && pointOK(mark?.b) && distance(mark.a, mark.b) > 0;
const text = (s, n = 1500) => typeof s === "string" && s.length <= n;
const pointsOK = (n) => Number.isInteger(n) && n >= 1 && n <= 100;
const allViews = [4, 10, 40, 100];
export function validLesson(l) {
  return (
    !!findImage(l?.image) &&
    typeof l.hide === "boolean" &&
    text(l.prompt, 500) &&
    validView(l.view, allViews) &&
    Array.isArray(l.targets) &&
    l.targets.length >= 1 &&
    l.targets.length <= 10 &&
    l.targets.every(
      (r) =>
        r &&
        text(r.name, 80) &&
        text(r.criterion, 500) &&
        pointsOK(r.points) &&
        (!r.arrow || lineOK(r.arrow)),
    )
  );
}
export function readyLesson(l) {
  return (
    validLesson(l) &&
    l.targets.every((r) => r.name.trim() && r.criterion.trim() && r.arrow)
  );
}
// Allow-list the *entire* transfer. Never serialize a teacher document for a student.
export function worksheet(l) {
  if (!readyLesson(l)) throw Error("Incomplete task");
  const { objective, x, y, zoom } = l.view;
  return {
    format: "atlas-observation-1",
    image: images.findIndex((i) => i.key === l.image),
    hide: l.hide,
    prompt: l.prompt,
    view: { objective, x, y, zoom },
    points: l.targets.map((r) => r.points),
  };
}
export function parseSheet(raw) {
  const s = JSON.parse(raw);
  if (
    s?.format !== "atlas-observation-1" ||
    !Number.isInteger(s.image) ||
    !images[s.image] ||
    typeof s.hide !== "boolean" ||
    !text(s.prompt, 500) ||
    !validView(s.view, allViews) ||
    !Array.isArray(s.points) ||
    s.points.length < 1 ||
    s.points.length > 10 ||
    !s.points.every(pointsOK)
  )
    throw Error("Invalid worksheet");
  const { objective, x, y, zoom } = s.view;
  return {
    format: s.format,
    image: s.image,
    hide: s.hide,
    prompt: s.prompt,
    view: { objective, x, y, zoom },
    points: s.points,
  };
}
export function validBook(book, image, n = 0) {
  return (
    book &&
    Array.isArray(book.views) &&
    book.views.length === 3 &&
    book.views.every((v, i) =>
      validView(v, [allViews, [4, 10], [40, 100]][i]),
    ) &&
    typeof book.compare === "boolean" &&
    (!book.compare || image.calibrated) &&
    ["µm", "mm"].includes(book.unit) &&
    ["notes", "labels", "title", "scale", "evidence"].every((k) =>
      text(book[k]),
    ) &&
    Array.isArray(book.marks) &&
    book.marks.length <= 100 &&
    book.marks.every(
      (m) =>
        lineOK(m) &&
        ((m.type === "arrow" && text(m.label, 80)) ||
          (m.type === "ruler" && image.calibrated)),
    ) &&
    Array.isArray(book.strokes) &&
    book.strokes.length <= 150 &&
    book.strokes.every(
      (s) =>
        Array.isArray(s) &&
        s.length > 0 &&
        s.length <= 2500 &&
        s.every(pointOK),
    ) &&
    Array.isArray(book.answers) &&
    book.answers.length === n &&
    book.answers.every(
      (a) =>
        a && typeof a.unknown === "boolean" && text(a.text) && text(a.reason),
    )
  );
}
export function answered(book) {
  return book.answers.every(
    (a) => (a.unknown || a.text.trim()) && a.reason.trim(),
  );
}
export function demo(key, t) {
  const onion = key === "slide/onion";
  const image = findImage(key),
    b = notebook(image);
  b.compare = true;
  b.title = t(image.item.zh, image.item.en);
  b.labels = onion ? t("细胞壁", "Cell wall") : t("细胞核", "Nucleus");
  b.marks.push({
    type: "arrow",
    label: b.labels,
    a: onion ? { x: -90, y: -118 } : { x: -36, y: -41 },
    b: onion ? { x: 0, y: -51 } : { x: 1.95, y: 0.65 },
  });
  b.scale = onion ? "100 µm" : "40 µm";
  b.evidence = onion
    ? t(
        "相邻细胞有连续的直边，呈多排长方形。",
        "Adjacent cells share straight boundaries in rows.",
      )
    : t(
        "可见单个不规则轮廓，内部有深色椭圆形结构。",
        "One irregular outline encloses a darker oval.",
      );
  b.notes = t(
    "比较两种倍率，区分整体排列与局部细节。",
    "Compare the overall arrangement and local detail at the two powers.",
  );
  return b;
}

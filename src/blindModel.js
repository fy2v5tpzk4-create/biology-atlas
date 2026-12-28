// Decisions use the two existing drawings, not general diagnostic criteria.
export const key = "bio-atlas-blind-v1";
export const samples = ["onion", "cheek"];
export const evidence = { onion: "rows", cheek: "irregular" };
export function optics(sample) {
  return {
    sample,
    objective: 10,
    x: 35,
    y: -22,
    light: 88,
    coarse: 0,
    fine: 0,
    stain: 0,
    slide: true,
    cover: true,
    graticule: false,
  };
}
export function newRound(random = Math.random) {
  const order = random() < 0.5 ? samples : samples.slice().reverse();
  return {
    index: 0,
    submitted: false,
    slides: order.map((id) => ({
      view: optics(id),
      pin: null,
      guess: "",
      reason: "",
      kind: "edge",
    })),
  };
}
export function ready(slide) {
  return slide.guess === "unknown"
    ? ["tooSmall", "partial", "unclear"].includes(slide.reason)
    : samples.includes(slide.guess) &&
        !!slide.pin &&
        ["rows", "irregular", "nucleus", "colour"].includes(slide.reason);
}
export function assess(s) {
  if (!ready(s)) return "incomplete";
  if (s.guess === "unknown") return "inconclusive";
  if (s.guess !== s.view.sample) return "identity";
  if (s.reason !== evidence[s.view.sample]) return "reason";
  return s.pin.hit;
}
export function restore(json) {
  const r = JSON.parse(json);
  if (
    ![0, 1].includes(r?.index) ||
    typeof r.submitted !== "boolean" ||
    r.slides?.length !== 2 ||
    !samples.every((id) => r.slides.some((s) => s.view.sample === id))
  )
    throw Error("Invalid pair");
  for (const s of r.slides) {
    const v = s.view;
    if (
      ![4, 10, 40, 100].includes(v.objective) ||
      ![v.x, v.y, v.light, v.coarse, v.fine].every(Number.isFinite) ||
      !v.slide ||
      !v.cover ||
      v.stain !== 0 ||
      v.measure ||
      v.a ||
      v.b ||
      v.graticule ||
      !["edge", "nucleus"].includes(s.kind) ||
      !["", "unknown", ...samples].includes(s.guess) ||
      ![
        "",
        "tooSmall",
        "partial",
        "unclear",
        "nucleus",
        "rows",
        "irregular",
        "colour",
      ].includes(s.reason)
    )
      throw Error("Invalid slide");
    if (
      s.pin &&
      (![
        s.pin.x,
        s.pin.y,
        s.pin.cx,
        s.pin.cy,
        s.pin.objective,
        s.pin.blur,
        s.pin.light,
      ].every(Number.isFinite) ||
        !["edge", "nucleus"].includes(s.pin.kind) ||
        !["correct", "miss", "unclear", "tiny"].includes(s.pin.hit))
    )
      throw Error("Invalid marker");
    if (r.submitted && !ready(s)) throw Error("Incomplete answers");
  }
  return r;
}

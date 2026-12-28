import test from "node:test";
import assert from "node:assert/strict";
import {
  images,
  findImage,
  view,
  span,
  project,
  length,
  notebook,
  blankLesson,
  validBook,
  worksheet,
  parseSheet,
  demo,
  answered,
} from "../src/observationModel.js";
import { scene, reportHTML, scaleBar } from "../src/observationArt.js";

const en = (_, s) => s;
const slide = findImage("slide/onion"),
  diagram = findImage("diagram/onion");
const a = { x: -15, y: -20 },
  b = { x: 15, y: 20 };
test("Specimen distance survives all objectives, independent pan, digital zoom and unit conversion", () => {
  for (const image of images.filter((i) => i.calibrated)) {
    for (const objective of [4, 10, 40, 100])
      for (const zoom of [1, 1.5, 2, 3, 4]) {
        const v = { ...view(objective, 11.75, -5), zoom };
        const fromPixel = (p) => project(image, v, project(image, v, p), true);
        assert.ok(
          Math.abs(length(image, fromPixel(a), fromPixel(b)) - 50) < 1e-9,
        );
        assert.equal(length(image, a, b, "mm"), 0.05);
        const scale = scaleBar(image, v, "mm");
        assert.ok(
          Math.abs(
            parseFloat(scale.label) * 1000 - (scale.px * span(image, v)) / 600,
          ) < 1e-8,
        );
      }
  }
  assert.equal(length(slide, { x: 0, y: 0 }, { x: 1000, y: 0 }, "mm"), 1);
});
test("Catalog provenance gates all 15 diagram views, even for a shared slide id", () => {
  assert.equal(images.length, 65);
  assert.equal(images.filter((i) => i.calibrated).length, 50);
  for (const image of images.filter((i) => !i.calibrated)) {
    const m = notebook(image);
    assert.equal(length(image, a, b), null);
    assert.equal(scaleBar(image, m.views[0], "µm"), null);
    const page = reportHTML(image, m, en, true);
    assert.match(page, /Observation only/);
    assert.doesNotMatch(page, /µm|\bmm\b/);
    m.marks.push({ type: "ruler", a, b });
    assert.equal(validBook(m, image), false);
  }
  assert.equal(length(diagram, a, b), null);
});
test("Public files contain only public task fields and learner drawings. Teacher keys remain separate", () => {
  const key = blankLesson(slide);
  key.prompt = "find <one> structure";
  key.targets = [
    {
      name: "teacher-target",
      criterion: "private-rubric",
      points: 3,
      arrow: { a, b },
    },
  ];
  const task = worksheet(key);
  assert.deepEqual(Object.keys(task), [
    "format",
    "image",
    "hide",
    "prompt",
    "view",
    "points",
  ]);
  assert.deepEqual(
    parseSheet(
      JSON.stringify({
        ...task,
        targets: key.targets,
        view: { ...task.view, criterion: "secret" },
      }),
    ),
    task,
  );
  assert.throws(() => parseSheet(JSON.stringify({ ...task, image: 66 })));
  assert.throws(() => parseSheet(JSON.stringify({ ...task, points: [-1] })));
  const m = notebook(slide);
  m.answers = [{ unknown: true, text: "stale", reason: "" }];
  assert.equal(answered(m), false);
  m.answers[0].reason = "Only a fragment";
  assert.equal(answered(m), true);
  m.notes = "<script>alert(1)</script>";
  m.marks.push({ type: "arrow", label: "my arrow", a, b });
  m.labels = "my sketch label";
  const page = reportHTML(slide, m, en, true, task);
  assert.match(page, /my arrow/);
  assert.match(page, /Insufficient evidence/);
  assert.match(page, /Only a fragment/);
  assert.doesNotMatch(
    page + JSON.stringify(task),
    /onion|private-rubric|teacher-target|stale|<script/i,
  );
  assert.doesNotMatch(
    reportHTML(slide, m, en, false, task),
    /my arrow|my sketch label/,
  );
  assert.match(reportHTML(slide, m, en, true, null, key), /private-rubric/);
});
test("Saved drawings reject invalid geometry and the original examples render two independent fields", () => {
  for (const id of ["slide/cheek", "slide/onion"]) {
    const image = findImage(id),
      m = demo(id, en);
    assert.ok(validBook(JSON.parse(JSON.stringify(m)), image));
    assert.ok(m.compare);
    assert.notEqual(m.views[1], m.views[2]);
    assert.match(reportHTML(image, m, en, true), /data-pane="2"/);
    m.marks[0].a.x = Infinity;
    assert.equal(validBook(m, image), false);
  }
  for (const image of images)
    assert.doesNotMatch(
      scene(image, view(10), [], "µm", 0),
      /NaN|undefined|data-onion|<title>/,
    );
});

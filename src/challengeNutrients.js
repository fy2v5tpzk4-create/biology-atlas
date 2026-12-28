import { create, connect, catalog, advance, hue } from "./benchModel.js";

// Controls are separate virtual aliquots. Never infer test response from the name.
export const controls = {
  iodine: "starch",
  benedict: "dextrose",
  biuret: "albumin",
  sudan: "oil",
};
export const assays = Object.keys(controls);
export const suspects = ["water", ...Object.values(controls), "milk"];

export function probe(sample, test) {
  if (!suspects.includes(sample) || !assays.includes(test))
    throw new RangeError("Invalid sample or assay");
  let serial = 0;
  const make = (id) => create(id, ++serial, 0, 0);
  const tube = make("tube");
  for (const id of [sample, test]) {
    const transfer = make("pipette");
    if (!connect(transfer, make(id)) || !connect(transfer, tube))
      throw Error("Transfer failed");
  }
  if (test === "benedict") {
    const bath = make("bath");
    bath.temp = 80;
    connect(bath, tube);
    advance([bath, tube], 1);
  }
  return hue(tube);
}
export function evidence(sample, tests) {
  const observations = [...new Set(tests)].map((test) => ({
    test,
    blank: probe("water", test),
    positive: probe(controls[test], test),
    observed: probe(sample, test),
  }));
  const matches = suspects.filter((id) =>
    observations.every((o) => probe(id, o.test) === o.observed),
  );
  return { observations, matches };
}
export function identify(sample, tests, guess) {
  if (!suspects.includes(guess) || !tests.length)
    throw new RangeError("Missing identification or evidence");
  const { observations, matches } = evidence(sample, tests);
  return {
    guess,
    sample,
    observations,
    matches,
    score: (sample === guess ? 70 : 0) + (matches.length === 1 ? 30 : 0),
  };
}
const colors = {
  "#262443": ["蓝黑", "Blue-black"],
  "#a55719": ["棕", "Brown"],
  "#8445b1": ["紫", "Violet"],
  "#318ac9": ["蓝", "Blue"],
  "#d44c26": ["砖红", "Brick red"],
  "#20a5d2": ["蓝", "Blue"],
  "#bf331b": ["深红", "Deep red"],
  "#eeac86": ["浅橙", "Pale orange"],
};
function tube(color, t) {
  return `<div style="display:grid;justify-items:center;align-content:start;text-align:center">
 <svg width="40" height="70" viewBox="0 0 40 70" aria-hidden="true"><path fill="#f3fbff" stroke="#799cad" stroke-width="2" d="M8 5v49a12 12 0 0 0 24 0V5M4 5H36"/>
 <path fill="${color}" d="M10 25q10 4 20 0v29a10 10 0 0 1-20 0Z"/>
 <path stroke="#fff" stroke-width="3" stroke-opacity=".48" d="M14 10v45"/></svg>
 ${colors[color] ? t(...colors[color]) : color}</div>`;
}
export function mysteryLab(s, t, b, record) {
  function reset() {
    const previous = s.unknown?.sample;
    const options = suspects.filter((v) => v !== previous);
    s.unknown = {
      sample: options[Math.floor(Math.random() * options.length)],
      tests: [],
      guess: null,
    };
  }
  if (
    !suspects.includes(s.unknown?.sample) ||
    !Array.isArray(s.unknown.tests) ||
    !s.unknown.tests.every((v) => assays.includes(v)) ||
    (s.unknown.guess && !suspects.includes(s.unknown.guess))
  )
    reset();
  const name = (id) => t(catalog[id].zh, catalog[id].en);
  const title = t("营养侦探", "Nutrient detective");
  function click(act) {
    const m = s.unknown;
    if (act === "another") reset();
    else if (!m.guess && act.startsWith("test-")) {
      const key = act.slice(5);
      if (assays.includes(key) && !m.tests.includes(key)) m.tests.push(key);
    } else if (!m.guess && act.startsWith("guess-") && m.tests.length) {
      m.guess = act.slice(6);
      const report = identify(m.sample, m.tests, m.guess);
      record(title, report.score, "%", report);
    }
  }
  function panel() {
    const { sample, tests, guess } = s.unknown;
    const { observations, matches } = evidence(sample, tests);
    const buttons = assays
      .map((test) =>
        b(
          "test-" + test,
          (tests.includes(test) ? "✓ " : "") +
            name(test) +
            (test === "benedict" ? t("（含虚拟水浴）", " (virtual bath)") : ""),
          tests.includes(test),
        ),
      )
      .join("");
    const results = observations
      .map(
        ({ test, blank, positive, observed }) =>
          `<div style="margin:1rem 0;padding:10px;border:1px solid #c6d7de;border-radius:12px"><b>${name(test)}</b><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:5px"><small>${t("空白", "Blank")}</small><small>${t("阳性", "Positive")} · ${name(controls[test])}</small><strong>${t("未知", "Unknown")} X</strong>${tube(blank, t)}${tube(positive, t)}${tube(observed, t)}</div></div>`,
      )
      .join("");
    const choices = suspects
      .map((id) =>
        tests.length
          ? b("guess-" + id, name(id))
          : "<span>" + name(id) + "</span>",
      )
      .join(" ");
    const conclusion = guess
      ? `<h2>${identify(sample, tests, guess).score} / 100</h2><p>${t("你的判断", "Your choice")} · ${name(guess)}　X = ${name(sample)}</p><p>${t("与证据一致的样本", "Consistent with your evidence")} · ${matches.map(name).join(", ")}</p>${b("another", t("新样本", "Next sample"), true)}`
      : `<h3>${tests.length ? t("点击候选项提交判断", "Select a candidate to submit") : t("候选样本", "Candidates")}</h3>${choices}`;
    return `<h2>${title}</h2><p>${t("选择检验，将未知样本 X 与蒸馏水和阳性参照比较。每次使用独立虚拟样品。仅在下列六个候选样本中判断，正确识别 70 分，证据能排除其他所有候选项 30 分。", "Choose tests and compare X with water and a positive reference. Each test uses a separate virtual portion. Consider only these six candidates. Earn 70 points for identification and 30 for evidence excluding every alternative.")}</p>${guess ? "" : buttons}${results}${conclusion}`;
  }
  return { panel, click };
}

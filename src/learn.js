import { guides } from "./learnGuides.js";
import { experiments, punnett, choose } from "./learnModels.js";
const fmt = (n) => Number(n.toPrecision(5));
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const near = (x, y) => Math.abs(x - y) < 1e-6;
const aligned = (x, v) =>
  near((x - v.min) / v.step, Math.round((x - v.min) / v.step));
export function validate(c) {
  const e = experiments[c?.model - 1];
  if (
    !e ||
    e.id !== c.model ||
    typeof c.name !== "string" ||
    !c.name.trim() ||
    c.name.length > 80 ||
    ![c.low, c.high, c.fixed, c.target, c.tolerance].every(Number.isFinite) ||
    c.low < e.x.min ||
    c.high > e.x.max ||
    c.low >= c.high ||
    ![c.low, c.high].every((n) => aligned(n, e.x)) ||
    c.fixed < e.z.min ||
    c.fixed > e.z.max ||
    !aligned(c.fixed, e.z) ||
    c.tolerance < 0
  )
    return false;
  for (let n = c.low; n <= c.high + 1e-8; n += e.x.step)
    if (Math.abs(e.predict(fmt(n), c.fixed) - c.target) <= c.tolerance + 1e-9)
      return true;
  return false;
}
function genome(e, x, z, tr) {
  if (e.id === 36) {
    const weights = Array.from(
      { length: 2 * z + 1 },
      (_, k) => choose(2 * z, k) / 4 ** z,
    );
    return (
      '<div class="lHist">' +
      weights
        .map(
          (p, k) =>
            '<span style="height:' +
            p * 225 +
            "px;background:" +
            (x === k ? "#eea448" : "#7bc5bf") +
            '">' +
            k +
            "</span>",
        )
        .join("") +
      "</div>" +
      tr(
        "增效拷贝数 · 各柱高度为概率",
        "Increasing copies · column height shows probability",
      )
    );
  }
  if (![34, 35].includes(e.id)) return "";
  const a = ["aa", "Aa", "AA"][x],
    b = ["aa", "Aa", "AA"][z];
  return (
    '<div class="lGenome"><div>' +
    tr("同源染色体", "Homologous chromosomes") +
    "<br>" +
    [a, b]
      .map((pair) =>
        pair
          .split("")
          .map(
            (g) =>
              '<b style="background:' +
              (g === "A" ? "#0a756d" : "#9264a0") +
              '">' +
              g +
              "</b>",
          )
          .join(""),
      )
      .join(" × ") +
    "</div><table><tr><th>×</th><th>" +
    b[0] +
    "</th><th>" +
    b[1] +
    "</th></tr>" +
    punnett(x, z)
      .map(
        (row, i) =>
          "<tr><th>" +
          a[i] +
          "</th>" +
          row
            .map(
              (g) =>
                '<td style="background:' +
                (g === "aa" ? "#f0e1f3" : "#ddf6f1") +
                '">' +
                g +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table></div>" +
    tr("单基因 · 每格概率 25%", "Single locus · 25% per square")
  );
}
const style = `
.learn{max-width:1240px;margin:auto;padding:16px;display:grid;gap:14px;grid-template-columns:minmax(260px,1fr) minmax(0,1.4fr)}
.learn>section,.learn>details{background:white;padding:18px;border-radius:17px;box-shadow:0 2px 8px #19374809;min-width:0}
.learn header,.learn>details{grid-column:1/-1}
.learn header,.learn .lRow,.learn .lGenome{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.learn select{flex:1;min-width:200px}
.learn h2,.learn h3{margin:0 0 10px}
.learn p,.learn ol{margin:10px 0;font-size:14px}
.learn ol{padding-left:1.3em}
.learn small{color:#4a6576}
.learn .lResult{background:#103747;color:white;padding:14px 18px;border-radius:13px;margin:14px 0}
.learn .lResult button{color:#163748}
.learn strong{display:block;font-size:29px;color:#8df2cf;font-variant-numeric:tabular-nums}
.learn input[type=range]{width:100%;height:32px;margin:0;padding:0}
.learn input[type=number]{width:110px}
.learn label{display:block;margin-top:8px}
.learn .lAction{background:#00776d;border-color:#00776d;color:white}
.learn svg{width:100%;display:block}
.learn table{width:100%;text-align:center;font-variant-numeric:tabular-nums}
.learn th,.learn td{padding:6px;font-size:14px}
.learn .lGenome table{width:44%}
.learn .lGenome b{display:inline-block;padding:10px 4px;border-radius:16px;color:white;margin:4px}
.learn .lHist{display:flex;align-items:end;height:94px;gap:4px;margin-bottom:25px}
.learn .lHist span{flex:1;text-align:center;line-height:0;display:grid;align-items:end;padding-top:1px;transform:translateY(-10px)}
.learn .lHist span:before{content:'';height:32px}
.learn textarea{width:100%;height:13em;font:14px monospace}
.learn summary{cursor:pointer;font-weight:bold}
.learn .lNote{border-left:3px solid #e29e48;padding:8px 10px;background:#fffaef}
@media(max-width:780px){.learn{grid-template-columns:minmax(0,1fr);padding:8px}}
`;
function plot(e, z, x, lo, hi, rows) {
  const n = Math.round((hi - lo) / e.x.step),
    N = Math.min(n, 120);
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const a = fmt(lo + Math.round((n * i) / N) * e.x.step);
    return [a, e.predict(a, z)];
  });
  const seen = rows.filter((r) => r.z === z);
  const ys = [
    ...pts.map((p) => p[1]),
    ...seen.map((r) => r.y),
    e.predict(x, z),
  ];
  const bottom = Math.min(...ys),
    range = Math.max(...ys) - bottom || 1;
  const X = (a) => 76 + (424 * (a - lo)) / (hi - lo),
    Y = (b) => 189 - (160 * (b - bottom)) / range;
  const dot = (a, b, c, r) =>
    `<circle cx="${X(a)}" cy="${Y(b)}" r="${r}" fill="${c}" stroke="white" stroke-width="2"/>`;
  return `<svg viewBox="0 0 534 226" role="img" aria-label="Y(X)">
 <g fill="#547081" font-size="13">${seq(5, (i) => {
   let y = bottom + (range * i) / 4;
   return `<path d="M76 ${Y(y)}h424" stroke="#dce7ec"/><text x="68" y="${Y(y) + 4}" text-anchor="end">${fmt(y)}</text>`;
 })}${seq(Math.min(4, n) + 1, (i) => {
   const a = fmt(lo + ((hi - lo) * i) / Math.min(4, n));
   return `<text x="${X(a)}" y="215" text-anchor="middle">${a}</text>`;
 })}</g>
 ${[34, 35, 36, 44].includes(e.id) ? pts.map(([a, b]) => dot(a, b, "#0a887b", 5)).join("") : `<polyline points="${pts.map(([a, b]) => X(a) + "," + Y(b)).join(" ")}" stroke="#0a887b" stroke-width="3" fill="none"/>`}
 ${seen.map((r) => dot(r.x, r.y, "#12384a", 6)).join("")}${dot(x, e.predict(x, z), "#f4a13c", 8)}</svg>`;
}
export function mount(el, ctx) {
  const { t, state: s } = ctx,
    lang = (a) => t(...a.split("|")),
    label = (v) => lang(v.label) + (v.unit ? " (" + v.unit + ")" : "");
  const $ = (id) => el.querySelector("#l" + id);
  if (!s.data) s.data = {};
  if (!Array.isArray(s.custom)) s.custom = [];
  if (ctx.id && experiments[+ctx.id - 1]) s.selection = +ctx.id;
  let sweep = null;
  function render() {
    sweep = null;
    const custom = s.custom[s.selection - 46];
    const c = validate(custom) ? custom : null;
    const e = experiments[(c?.model || s.selection) - 1] || experiments[0];
    const guide = guides[e.id - 1];
    const key = c ? s.selection : e.id;
    const lo = c?.low ?? e.x.min,
      hi = c?.high ?? e.x.max;
    const d = (s.data[key] ??= {
      x: c ? lo : e.x.initial,
      z: c?.fixed ?? e.z.initial,
      rows: [],
    });
    const names = [
      "",
      t("细胞与运输", "Cells & transport"),
      t("酶与食物", "Enzymes & food"),
      t("植物与呼吸", "Plants & respiration"),
      t("生理学", "Physiology"),
      t("遗传", "Inheritance"),
      t("生态", "Ecology"),
    ];
    const options = [1, 9, 17, 28, 34, 40, 46]
      .map((start, i, a) =>
        i === 6
          ? ""
          : '<optgroup label="' +
            names[i + 1] +
            '">' +
            experiments
              .slice(start - 1, a[i + 1] - 1)
              .map(
                (k) =>
                  '<option value="' +
                  k.id +
                  '">' +
                  String(k.id).padStart(2, "0") +
                  " · " +
                  lang(k.title) +
                  "</option>",
              )
              .join("") +
            "</optgroup>",
      )
      .join("");
    const out = lang(e.output) + " " + e.unit;
    const title = c ? c.name : lang(e.title);
    const control = (
      v,
      k,
      min,
      max,
    ) => `<label><small>${k === "x" ? t("自变量", "Independent") : t("控制变量", "Control")} · ${label(v)}</small>
 <div class="lRow"><input id="l${k}" type="range" min="${min}" max="${max}" step="${v.step}" value="${d[k]}" aria-label="${label(v)}" style="flex:1;min-width:75px" ${c && k === "z" ? "disabled" : ""}>
 <input type="number" id="l${k}n" aria-label="${label(v)}" min="${min}" max="${max}" step="${v.step}" value="${d[k]}" ${c && k === "z" ? "disabled" : ""}></div></label>`;
    const template = {
      name: title + " +",
      model: e.id,
      low: lo,
      high: hi,
      fixed: d.z,
      target: e.predict(d.x, d.z),
      tolerance: 0.05,
    };
    el.innerHTML = `<style>${style}</style><div class="learn">
 <header><b>${t("实验手册", "Practical guide")} · 45</b><select id="lSelect" aria-label="${t("实验", "Experiment")}">${options}${s.custom.map((c, i) => '<option value="' + (46 + i) + '">★ ' + esc(c.name) + "</option>").join("")}</select>
 <button id="lEdit">${t("设计实验", "Design")}</button></header>
 <section>
 <h2>${esc(title)}</h2>
 <p>${lang(e.principle)}</p><small>${t("教学模拟 · 在给定条件下比较模型预测值，无实测数据。", "Simulation · Compare predictions under the stated conditions. No empirical data.")}</small><br><small>${t("虚拟器材", "Virtual apparatus")} · ${lang(e.tools)}</small>
 <ol><li>${t("设定并固定", "Set and hold")} ${lang(e.z.label)}</li>
 <li>${t("改变", "Vary")} ${lang(e.x.label)} · ${lo} – ${hi}</li>
 <li>${t("测量至少两次，比较", "Measure twice or more and compare")} ${out}</li></ol>
 ${c ? `<p class="lNote">${t("目标范围内测量得 100 分，否则 0 分", "Measure inside target for 100 points, otherwise 0")} · ${c.target} ± ${c.tolerance}</p>` : ""}
 ${control(e.x, "x", lo, hi)}${control(e.z, "z", e.z.min, e.z.max)}
 <div class="lResult lRow"><div>${lang(e.output)}<strong id="lValue"></strong></div>
 <button id="lSweep">${t("自动采样", "Auto sample")}</button><button id="lRead">＋ ${t("测量", "Measure")}</button></div>
 <div id="lGenes"></div>
 <small>${t("理想化教学模型，参数仅作示例，不用于诊断。", "Idealised educational model with illustrative parameters. No diagnostic use.")}</small>
 </section>
 <section><h3>${out}</h3>
 <small>${t("绿 · 模型预测　橙 · 当前值　深蓝 · 同条件测量", "Green · model　Orange · current　Navy · matched observations")}</small>
 <div id="lPlot"></div>
 <center>${label(e.x)}</center>
 ${
   c
     ? ""
     : `<div class="lNote"><b>${t("引导对照", "Guided comparison")}</b> · ${label(e.z)} = ${guide.fixed}
 <p>${t("依次选择下列数值，然后分别点击测量。", "Choose each setting and press Measure after each selection.")} ${label(e.x)}</p>
 <div id="lSeries" class="lRow"></div>
 <p>${lang(guide.question)}</p>
 <details><summary>${t("解释结果", "Interpret results")}</summary><p>${lang(guide.interpretation)}</p></details></div>`
 }
 <p id="lDelta" class="lNote"></p>
 <div style="max-height:155px;overflow:auto"><table><thead><tr><th>${label(e.x)}</th><th>${label(e.z)}</th><th>${out}</th></tr></thead><tbody id="lRows"></tbody></table></div>
 <hr style="border:1px solid #edf3f6">
 <b>${t("预测测验", "Prediction quiz")}</b>
 <p id="lQuestion"></p>
 <div class="lRow"><input type="number" step="any" id="lAnswer" aria-label="${out}"><button id="lCheck" class="lAction">${t("验证", "Check")}</button><output id="lFeedback" aria-live="polite"></output></div>
 <small>${t("容差为 1% 或 0.001，取较大者。", "Tolerance 1% or 0.001, whichever is larger.")}</small></section>
 <details id="lEditor"><summary>${t("自定义方案 · 导入与导出", "Custom protocol · import & export")}</summary><p>${t("以当前实验为模板，编辑名称、模型编号、自变量上下限、固定控制值、测量目标及绝对容差。目标必须可达。", "Edit the name, model number, input bounds, fixed control, measurement target and absolute tolerance. Target must be reachable.")}</p>
 <textarea aria-label="${t("自定义方案", "Custom protocol")} JSON" id="lJson" spellcheck="false">${esc(JSON.stringify(c || template, null, 2))}</textarea>
 <div class="lRow"><input type="file" aria-label="${t("导入方案", "Import protocol")}" id="lFile" accept=".json"><button id="lExport">${t("导出", "Export")} JSON</button><button class="lAction" id="lCreate">${t("添加方案", "Add protocol")}</button></div>
 <output id="lError"></output></details></div>`;
    $("Select").value = key;
    $("Select").onchange = (event) => {
      s.selection = Number(event.target.value);
      render();
    };
    function update() {
      const { x, z, rows } = d;
      if (!c) {
        $("Series").innerHTML = guide.inputs
          .map(
            (a, i) =>
              '<button data-index="' +
              i +
              '" class="' +
              (a === x && z === guide.fixed ? "lAction" : "") +
              '">' +
              (rows.some((r) => r.x === a && r.z === guide.fixed) ? "✓ " : "") +
              a +
              "</button>",
          )
          .join("");
        $("Series").onclick = (event) => {
          const i = event.target.dataset.index;
          if (i == null) return;
          stopSweep();
          d.x = guide.inputs[i];
          d.z = guide.fixed;
          for (const k of ["x", "z"]) $(k).value = $(k + "n").value = d[k];
          update();
        };
      }
      $("Value").textContent = fmt(e.predict(x, z)) + " " + e.unit;
      $("Plot").innerHTML = plot(e, z, x, lo, hi, rows);
      $("Genes").innerHTML = genome(e, x, z, t);
      $("Rows").innerHTML = rows
        .slice(-30)
        .reverse()
        .map(
          (r) =>
            `<tr><td>${Number(r.x)}</td><td>${Number(r.z)}</td><td>${fmt(r.y)}</td></tr>`,
        )
        .join("");
      const matched = rows.filter((r) => r.z === z),
        last = matched[matched.length - 1],
        prior = matched
          .slice(0, -1)
          .reverse()
          .find((r) => r.x !== last.x);
      $("Delta").textContent =
        (c && last
          ? t("得分 ", "Score ") +
            (Math.abs(last.y - c.target) <= c.tolerance + 1e-9 ? 100 : 0) +
            " · "
          : "") +
        (prior
          ? t("同条件变化量", "Matched change") +
            " ΔX " +
            fmt(last.x - prior.x) +
            " · ΔY " +
            fmt(last.y - prior.y) +
            " " +
            e.unit
          : t(
              "保持控制变量不变，在两个不同自变量值处测量。",
              "Measure two different inputs with the control held constant.",
            ));
      $("Question").textContent =
        label(e.x) +
        " = " +
        (x === hi ? lo : hi) +
        " · " +
        label(e.z) +
        " = " +
        z +
        " → " +
        out +
        " ?";
      $("Feedback").textContent = "";
    }
    for (const k of ["x", "z"]) {
      $(k).oninput = () => {
        stopSweep();
        d[k] = Number($(k).value);
        $(k + "n").value = d[k];
        update();
      };
      $(k + "n").onchange = () => {
        if ($(k + "n").value && $(k + "n").checkValidity()) {
          $(k).value = $(k + "n").value;
          $(k).oninput();
        } else $(k + "n").value = d[k];
      };
    }
    function stopSweep() {
      sweep = null;
      $("Sweep").textContent = t("自动采样", "Auto sample");
    }
    $("Sweep").onclick = () => {
      if (sweep) {
        stopSweep();
        return;
      }
      const divisions = Math.round((hi - lo) / e.x.step),
        total = Math.min(10, divisions);
      let pending = 0,
        i = 0;
      $("Sweep").textContent = t("停止", "Stop");
      sweep = (dt) => {
        pending += dt;
        while (pending >= 1 && i <= total) {
          pending--;
          d.x = fmt(lo + Math.round((i * divisions) / total) * e.x.step);
          $("x").value = $("xn").value = d.x;
          $("Read").onclick();
          i++;
        }
        if (i > total) stopSweep();
      };
    };
    $("Read").onclick = () => {
      const { x, z } = d,
        y = e.predict(x, z);
      d.rows.push({ x, z, y });
      ctx.record(title, y, e.unit, {
        model: e.id,
        x,
        z,
        ...(c
          ? { score: Math.abs(y - c.target) <= c.tolerance + 1e-9 ? 100 : 0 }
          : {}),
      });
      update();
    };
    $("Check").onclick = () => {
      const x = d.x === hi ? lo : hi,
        correct = e.predict(x, d.z),
        answer = $("Answer").valueAsNumber;
      if (!Number.isFinite(answer)) return;
      const ok =
        Math.abs(answer - correct) <= Math.max(0.001, 0.01 * Math.abs(correct));
      $("Feedback").textContent =
        (ok ? "✓ " : "✗ ") + fmt(correct) + " " + e.unit;
      ctx.record(title + " · " + t("预测", "Prediction"), ok ? 100 : 0, "%", {
        x,
        z: d.z,
        answer,
        correct,
      });
    };
    $("Edit").onclick = () => {
      $("Editor").open = true;
      $("Json").scrollIntoView({ block: "center" });
    };
    $("File").onchange = async () => {
      const file = $("File").files[0];
      if (file && file.size <= 10000) $("Json").value = await file.text();
    };
    function parse() {
      try {
        const obj = JSON.parse($("Json").value);
        if (validate(obj)) return obj;
      } catch {}
      $("Error").textContent = t(
        "检查 JSON、步长、范围与目标可达性。",
        "Check JSON, step size, bounds and target feasibility.",
      );
    }
    $("Create").onclick = () => {
      const obj = parse();
      if (obj) {
        s.selection = 45 + s.custom.push(obj);
        render();
        $("Select").scrollIntoView({ block: "nearest" });
      }
    };
    $("Export").onclick = () => {
      const obj = parse();
      if (obj) {
        const a = document.createElement("a");
        a.download = "protocol.json";
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(obj)], { type: "application/json" }),
        );
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    };
    update();
  }
  render();
  return ctx.onTick((dt) => sweep?.(dt));
}

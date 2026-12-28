import { samples as sections } from "./dissectData.js";
import { samples } from "./scope-data.js";
import { fragment } from "./scope-art.js";
export { samples };

// FN 18 mm and a 10× ocular. All motion is in object space.
export const field = (objective) => 18000 / objective;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function bar(objective) {
  const diameter = field(objective);
  return [10, 20, 40, 50, 100, 200, 500, 1000]
    .filter((x) => x <= diameter / 4)
    .pop();
}
export function mount(
  el,
  { t, state: s, record, id, go, lesson, blindPractice, observe },
) {
  const anonymous = lesson?.anonymous;
  const lightId = lesson ? "practiceLight" : "scopeLight";
  const $ = (sel) => el.querySelector(sel);
  const reset = (sample) =>
    Object.assign(s, {
      sample: sample.id,
      objective:
        sample.width > 900
          ? 4
          : sample.width > 260
            ? 10
            : sample.width > 80
              ? 40
              : 100,
      x: 0,
      y: 0,
      light: 82,
      coarse: 0,
      fine: 0,
      slide: true,
      cover: true,
      stain: 0,
      graticule: false,
      measure: false,
      a: null,
      b: null,
    });
  const find = (key) => samples.find((o) => o.id === key);
  if (
    find(id) ||
    !find(s.sample) ||
    ![4, 10, 40, 100].includes(s.objective) ||
    !Number.isFinite(s.x) ||
    !Number.isFinite(s.y) ||
    !Number.isInteger(s.stain)
  )
    reset(find(id) || samples[0]);
  const name = (o) => t(o.zh, o.en);
  const option = (value, text) =>
    '<option value="' + value + '">' + text + "</option>";
  const toggle = (key, label) =>
    '<label><input type="checkbox" data-set="' +
    key +
    '"> ' +
    label +
    "</label>";
  const range = (key, label, min, max) =>
    "<label>" +
    label +
    ' <input data-set="' +
    key +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '"></label>';
  el.innerHTML = `<style>
 .microscope{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,300px);min-height:100%;background:#0d2233;color:#d7efec}
 .microscope aside{background:white;color:#173649;padding:18px;display:grid;align-content:start;gap:14px}
 .microscope aside label{display:flex;align-items:center;justify-content:space-between;gap:6px}
 .microscope input[type=checkbox]{height:19px;width:19px}
 .microscope aside input[type=range]{width:58%}
 .microscope .optics{align-self:center;display:grid;justify-items:center;gap:10px;padding:16px;min-width:0}
 .microscope .field{width:min(100%,63vh,780px);aspect-ratio:1;touch-action:none;cursor:grab;display:block;border-radius:50%;box-shadow:0 0 0 6px #344955,0 0 0 10px #081722,0 14px 42px #07131f}
 .microscope .actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px;justify-content:center}
 .microscope button{color:#173649}
 .microscope [aria-pressed=true]{background:#087869;color:white}
 .microscope .readout{font-variant-numeric:tabular-nums;font-size:14px;text-align:center;padding:6px;color:#a3d4cc}
 .microscope .note{padding:12px;border-left:3px solid #368978;background:#f0f6f6;font-size:14px}
 @media(max-width:700px){.microscope{grid-template-columns:100%}.microscope .optics{padding:20px}}
 </style>
 <div class="microscope"><div class="optics">
 <div class="readout status"></div>
 <svg class="field" role="img" aria-label="${t("虚拟显微视野", "Virtual field of view")}" viewBox="0 0 600 600">
 <defs>
 <radialGradient id="${lightId}"><stop stop-color="#fffef5"/><stop offset=".85" stop-color="#f0eee0"/><stop offset="1" stop-color="#bebea9"/></radialGradient>
 </defs>
 <circle cx="300" cy="300" r="300" fill="url(#${lightId})"/>
 <g class="optical"><g class="tissue" stroke="#624e59" stroke-linejoin="round"></g></g>
 <g class="overlay"></g></svg>
 <div class="readout length" aria-live="polite"></div>
 <div class="actions"><button data-action="move">${t("移动", "Pan")}</button><button data-action="measure">${t("测量", "Measure")}</button>
 <button data-action="save">${t("记录长度", "Record length")}</button><button data-action="reset">${t("复位", "Reset")}</button></div>
 </div>
 <aside>
 ${
   anonymous
     ? ""
     : `<strong>${t("模拟装片库", "Simulated slides")} · ${samples.length}</strong>
 <select aria-label="${t("样本", "Specimen")}" data-set="sample">${samples.map((o) => option(o.id, name(o))).join("")}</select>
 <div class="actions">${toggle("slide", t("载玻片", "Slide"))}${toggle("cover", t("盖玻片", "Coverslip"))}</div>`
 }
 <label>${t("虚拟染色", "Virtual tint")}<select data-set="stain">${[t("原色", "Native"), t("蓝紫", "Indigo"), t("琥珀", "Amber")].map((label, i) => option(i, label)).join("")}</select></label>
 <strong>${t("物镜", "Objective")} · ${t("目镜", "Ocular")} 10×</strong>
 <div class="actions">${[4, 10, 40, 100].map((v) => '<button data-obj="' + v + '">' + v + "×</button>").join("")}</div>
 ${range("coarse", t("粗调", "Coarse"), -20, 20)}
 ${range("fine", t("细调", "Fine"), -10, 10)}
 ${range("light", t("照明", "Light"), 0, 100)}
 ${toggle("graticule", t("目镜测微尺", "Graticule"))}
 <div class="calibration"></div>
 <div class="note"></div>
 <small>${t("100× 物镜模拟油浸。教学示意图，染色仅改变对比度与色调。视场数 18 mm，比例尺仅用于本模型。", "100× simulates immersion. Teaching diagrams. Tint adjusts hue and contrast only. FN 18 mm. Scale applies to this model only.")}</small>
 </aside></div>`;
  if (blindPractice && !lesson) {
    const launch = document.createElement("button");
    launch.id = "blind-start";
    launch.textContent = t("盲样鉴定 · A / B", "Blind identification · A / B");
    launch.onclick = () => blindPractice();
    $("aside").prepend(launch);
  }
  if (observe && !lesson) {
    const launch = document.createElement("button");
    launch.className = "observe-start";
    launch.textContent = t("显微观察与课堂标注", "Observation & annotation");
    launch.onclick = () => observe("slide/" + s.sample, s);
    $("aside").prepend(launch);
  }
  const svg = $(".field");
  if (go && !lesson) {
    const links = document.createElement("div");
    links.className = "actions";
    links.innerHTML = `<button data-related="dissect">${t("相关解剖图", "Anatomy")}</button><button data-related="body"></button>`;
    $("aside").append(links);
    svg.setAttribute("tabindex", "0");
    svg.setAttribute(
      "aria-label",
      t("模拟视野，方向键平移", "Simulated field, arrow keys to pan"),
    );
    svg.onkeydown = (e) => {
      const d = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      }[e.key];
      if (!d) return;
      e.preventDefault();
      const diameter = field(s.objective),
        bound = (diameter + find(s.sample).width) / 2;
      for (const [i, key] of ["x", "y"].entries())
        s[key] = Math.max(
          -bound,
          Math.min(bound, s[key] + (d[i] * diameter) / 20),
        );
      draw("pan");
    };
  }
  let previous;
  function draw(action) {
    const sample = find(s.sample);
    if (!sample) return;
    const scale = 600 / field(s.objective);
    const width = scale * sample.width;
    const factor = width / 100;
    const size = bar(s.objective);
    const ready = s.slide && s.cover;
    const valid = s.a && s.b && distance(s.a, s.b) > 0;
    el.querySelectorAll("[data-set]").forEach((input) => {
      const key = input.dataset.set;
      if (input.type === "checkbox") input.checked = s[key];
      else input.value = s[key];
      if (key === "cover") input.disabled = !s.slide;
    });
    el.querySelectorAll("[data-obj]").forEach((btn) =>
      btn.setAttribute("aria-pressed", Number(btn.dataset.obj) === s.objective),
    );
    for (const action of ["measure", "move"])
      $("[data-action=" + action + "]").setAttribute(
        "aria-pressed",
        action === "measure" ? s.measure : !s.measure,
      );
    $("[data-action=save]").disabled = !valid || !ready;
    $("[data-action=measure]").disabled = !ready;
    $(".status").textContent =
      (anonymous || name(sample)) +
      "  •  " +
      s.objective * 10 +
      "×  •  Ø " +
      field(s.objective) +
      " µm";
    $(".note").textContent = anonymous ? "" : t(sample.cn, sample.note);
    $(".length").textContent = !s.slide
      ? t("请放入载玻片", "Insert a slide")
      : !s.cover
        ? t("请加盖玻片", "Add a coverslip")
        : valid
          ? distance(s.a, s.b).toFixed(2) +
            " µm" +
            (lesson
              ? ""
              : " · " + (distance(s.a, s.b) / 1000).toFixed(5) + " mm")
          : s.measure
            ? t("拖动标尺，或轻触两点", "Drag a line or tap two points")
            : t(
                "拖动视野 · 切换物镜改变放大倍数",
                "Drag to pan · Switch objective to zoom",
              );
    const tissue = $(".tissue");
    if (previous !== s.sample) {
      if (go && !lesson) {
        const section = sections.find((o) => o.id === sample.id);
        const body =
          section?.body || (sample.id === "muscle" ? "muscle" : null);
        const anatomyBtn = $('[data-related="dissect"]'),
          bodyBtn = $('[data-related="body"]');
        anatomyBtn.hidden = !section;
        anatomyBtn.onclick = () => go("dissect", sample.id);
        bodyBtn.hidden = !body;
        bodyBtn.textContent =
          sample.id === "eye"
            ? t("人体系统 · 脑", "Physiology · Brain")
            : t("人体系统", "Physiology");
        bodyBtn.onclick = () => go("body", body);
      }
      tissue.innerHTML = fragment(sample.id);
      if (anonymous) {
        for (const node of tissue.querySelectorAll(
          "[data-onion-cell],[data-onion-nucleus]",
        )) {
          node.removeAttribute("data-onion-cell");
          node.removeAttribute("data-onion-nucleus");
        }
      }
      previous = s.sample;
    }
    tissue.setAttribute(
      "transform",
      `translate(${300 + s.x * scale} ${300 + s.y * scale}) scale(${factor})`,
    );
    tissue.style.display = ready ? "" : "none";
    const blur =
      Math.abs(s.coarse + s.fine / 10 + (lesson?.focusOffset() ?? 0)) *
      0.5 *
      Math.sqrt(s.objective / 10);
    $(".optical").style.filter =
      "blur(" +
      blur +
      "px) " +
      [
        "",
        "sepia(1) hue-rotate(189deg) contrast(1.25)",
        "sepia(1) saturate(2.2) contrast(1.12)",
      ][s.stain];
    svg.style.background = "#09121b";
    svg.style.cursor = s.measure ? "crosshair" : "grab";
    const pixel = (pt, axis) => 300 + (pt[axis] + s[axis]) * scale;
    const dot = (pt) =>
      `<circle cx="${pixel(pt, "x")}" cy="${pixel(pt, "y")}" r="5" fill="#007d7a" stroke="white" stroke-width="2"/>`;
    $(".calibration").hidden = !s.graticule;
    $(".calibration").textContent =
      t("每格 ", "One division = ") + field(s.objective) / 100 + " µm";
    const reticle = s.graticule
      ? '<g stroke="#283746" fill="#283746" opacity=".85">' +
        Array.from(
          { length: 81 },
          (_, i) =>
            '<path d="M' +
            (60 + i * 6) +
            " 300v-" +
            (i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 6) +
            '"/>' +
            (i % 10 === 0
              ? '<text x="' +
                (60 + i * 6) +
                '" y="278" text-anchor="middle" font-size="14" stroke="none">' +
                i +
                "</text>"
              : ""),
        ).join("") +
        '<path d="M60 300h480"/></g>'
      : "";
    $(".overlay").innerHTML =
      `<rect width="600" height="600" fill="#050c13" opacity="${(100 - s.light) / 100}"/>
 <g fill="#fff" transform="translate(300 531)"><rect x="-89" y="-23" width="178" height="49" rx="10" fill="#0b263ede"/>
 <path stroke="#fff" stroke-width="4" d="M${(-size * scale) / 2} 11h${size * scale}"/><text text-anchor="middle" font-size="18">${size} µm</text></g>` +
      reticle +
      (s.a ? dot(s.a) : "") +
      (s.b
        ? `<line x1="${pixel(s.a, "x")}" y1="${pixel(s.a, "y")}" x2="${pixel(s.b, "x")}" y2="${pixel(s.b, "y")}" stroke="#007d7a" stroke-width="3"/>` +
          dot(s.b)
        : "");
    lesson?.draw(action, svg, scale);
  }
  const clear = () => {
    s.a = s.b = null;
  };
  el.querySelectorAll("[data-set]").forEach(
    (input) =>
      (input.oninput = () => {
        const key = input.dataset.set;
        if (key === "sample") reset(find(input.value));
        else
          s[key] =
            input.type === "checkbox" ? input.checked : Number(input.value);
        if (!s.slide) s.cover = false;
        if (!s.cover) {
          clear();
          s.measure = false;
        }
        draw(key);
      }),
  );
  el.querySelectorAll("[data-obj]").forEach(
    (btn) =>
      (btn.onclick = () => {
        s.objective = +btn.dataset.obj;
        if (lesson || !s.b) clear();
        draw("objective");
      }),
  );
  el.querySelectorAll("[data-action]").forEach(
    (btn) =>
      (btn.onclick = () => {
        switch (btn.dataset.action) {
          case "reset":
            reset(find(s.sample));
            break;
          case "save":
            record(
              name(find(s.sample)) + " · " + t("长度", "Length"),
              distance(s.a, s.b),
              "µm",
              {
                sample: s.sample,
                objective: s.objective,
                a: s.a,
                b: s.b,
                stain: s.stain,
                graticule: s.graticule,
                light: s.light,
                coarse: s.coarse,
                fine: s.fine,
              },
            );
            break;
          default:
            clear();
            s.measure = btn.dataset.action === "measure";
        }
        draw();
      }),
  );
  let drag;
  const point = (event) => {
    const rect = svg.getBoundingClientRect();
    const k = field(s.objective) / rect.width;
    return {
      x: (event.clientX - rect.left - rect.width / 2) * k,
      y: (event.clientY - rect.top - rect.height / 2) * k,
    };
  };
  const world = (p) => ({ x: p.x - s.x, y: p.y - s.y });
  svg.onpointerdown = (event) => {
    if (drag || !s.cover) return;
    const p = point(event);
    if (Math.hypot(p.x, p.y) > field(s.objective) / 2) return;
    if (lesson?.mark(world(p))) {
      draw("mark");
      return;
    }
    svg.setPointerCapture(event.pointerId);
    drag = { p, id: event.pointerId, x: s.x, y: s.y };
    if (s.measure) {
      if (!s.a || s.b) {
        clear();
        s.a = world(p);
      } else s.b = world(p);
      draw();
    }
  };
  svg.onpointermove = (event) => {
    if (drag?.id !== event.pointerId) return;
    const p = point(event);
    if (s.measure) {
      if (Math.hypot(p.x, p.y) > field(s.objective) / 2) return;
      if (distance(p, drag.p) > field(s.objective) / 500) s.b = world(p);
    } else {
      const bound = field(s.objective) / 2 + find(s.sample).width * 0.5;
      for (const key of ["x", "y"])
        s[key] = Math.max(
          -bound,
          Math.min(bound, drag[key] + p[key] - drag.p[key]),
        );
    }
    draw("moving");
  };
  svg.onlostpointercapture =
    svg.onpointercancel =
    svg.onpointerup =
      (event) => {
        if (drag?.id !== event.pointerId) return;
        drag = null;
        if (lesson) draw("pan");
      };
  draw();
}

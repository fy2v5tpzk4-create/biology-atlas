import { mount as microscope, samples as slides } from "./scope.js";
import { fragment } from "./scope-art.js";
import { samples, diagram, start, operate } from "./dissect.js";
import { esc } from "./report.js";

const flower = samples.find((m) => m.id === "flower");
const onion = slides.find((m) => m.id === "onion");
const key = "bio-atlas-tutorial-v1";
const initial = () => ({
  scope: {
    step: 0,
    optics: {
      sample: onion.id,
      objective: 4,
      x: 390,
      y: -295,
      light: 85,
      coarse: 7,
      fine: 0,
      slide: true,
      cover: true,
      stain: 0,
    },
    note: "",
  },
  flower: { step: 0, section: false, seen: [], selected: -1 },
});
const counts = { scope: 8, flower: 3 };
let memory = initial();
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) return memory;
    const o = saved.scope.optics,
      f = saved.flower;
    if (
      !Object.keys(counts).every(
        (k) =>
          Number.isInteger(saved[k].step) &&
          saved[k].step >= 0 &&
          saved[k].step <= counts[k],
      ) ||
      ![4, 10, 40].includes(o.objective) ||
      o.sample !== "onion" ||
      ![o.coarse, o.fine, o.x, o.y].every(Number.isFinite) ||
      (saved.scope.step >= 6 &&
        ![saved.scope.point?.x, saved.scope.point?.y].every(Number.isFinite)) ||
      (saved.scope.step >= 7 && saved.scope.observation?.objective !== 40) ||
      typeof saved.scope.note !== "string" ||
      !Array.isArray(f.seen) ||
      !f.seen.every((i) => [0, 1].includes(i)) ||
      ![-1, 0, 1, 2].includes(f.selected)
    )
      return initial();
    return saved;
  } catch {
    return memory;
  }
}
function flowerArt(s, t) {
  // Keep paint servers unique even if a formal dissection is open underneath.
  return diagram(flower, s, (str) => t(...str.split("|")))
    .replaceAll('id="d', 'id="tut-d')
    .replaceAll("url(#d", "url(#tut-d");
}
function choice(id, text) {
  return '<button type="button" data-answer="' + id + '">' + text + "</button>";
}
export function openTutorial(panel, language, onExit, blindPractice) {
  let lang = language,
    course = null,
    progress = read();
  const t = (zh, en) => (lang === "zh" ? zh : en);
  const $ = (selector) => panel.querySelector(selector);
  function save() {
    memory = progress;
    try {
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      if ($(".tu-save"))
        $(".tu-save").textContent = t(
          "进度仅在本页保留",
          "Progress kept in this tab only",
        );
    }
  }
  function leave() {
    panel.classList.remove("tutorial");
    panel.removeAttribute("lang");
    panel.removeAttribute("aria-label");
    panel.replaceChildren();
    onExit();
  }
  panel.classList.add("tutorial");
  panel.addEventListener("close", leave, { once: true });
  panel.showModal();
  function show(next) {
    course = next;
    panel.lang = lang;
    panel.setAttribute("aria-label", t("新手教程", "Tutorials"));
    const title =
      course === "scope"
        ? t("洋葱表皮观察", "Onion epidermis")
        : course === "flower"
          ? t("花的结构", "Flower anatomy")
          : t("新手教程", "Tutorials");
    panel.innerHTML = `<div class="tu-head">${course ? '<button id="tu-list">' + t("‹ 课程", "‹ Lessons") + "</button>" : ""}<h2>${title}</h2><button id="tu-lang">${t("English", "中文")}</button><button id="tu-exit">${course && progress[course].step < counts[course] ? t("跳过并退出", "Skip & exit") : t("退出", "Exit")}</button></div><div class="tu-content"></div><div class="tu-footer"><small class="tu-save">${t("练习进度独立保存，退出后可继续。", "Practice is saved separately. Return to resume.")}</small>${course ? '<button id="tu-replay">' + t("从头重玩", "Replay") + "</button>" : ""}</div>`;
    $("#tu-exit").onclick = () => panel.close();
    $("#tu-lang").onclick = () => {
      lang = t("en", "zh");
      show(course);
    };
    const content = $(".tu-content");
    if (!course) {
      const preview = start("flower");
      preview.stage = 3;
      content.innerHTML = `<div class="tu-menu">${["scope", "flower"]
        .map((k, i) => {
          const done = progress[k].step === counts[k];
          const image = i
            ? flowerArt(preview, t)
            : '<g stroke="#624e59" transform="translate(160 160) scale(1.5)">' +
              fragment("onion") +
              "</g>";
          return `<section><svg viewBox="0 0 320 320" aria-hidden="true">${image}</svg>
 <b>${i ? t("选修 · 约 3 分钟", "Optional · ~3 min") : t("主课 · 5–8 分钟", "Main · 5–8 min")}</b>
 <h3>${i ? t("花的结构与功能", "Flower structure and function") : t("显微镜下的洋葱表皮", "Onion cells under the microscope")}</h3>
 <p>${i ? t("切换二维图层，辨认花瓣和花药。", "Switch 2D layers and identify petals and anthers.") : t("找到细胞、调焦，标注细胞核并记录观察。", "Find a cell, focus, mark the nucleus and log your observations.")}</p>
 <button class="tu-primary" data-course="${k}">${done ? t("已完成 · 查看", "Completed · Review") : progress[k].step ? t("继续", "Resume") : t("开始", "Start")} · ${progress[k].step}/${counts[k]}</button></section>`;
        })
        .join("")}</div>`;
      for (const btn of content.querySelectorAll("[data-course]"))
        btn.onclick = () => show(btn.dataset.course);
    } else {
      $("#tu-list").onclick = () => show(null);
      $("#tu-replay").onclick = () => {
        progress[course] = initial()[course];
        save();
        show(course);
      };
      const ctx = {
        t,
        save,
        finish: () => show(null),
        blindPractice:
          blindPractice &&
          (() => {
            panel.addEventListener("close", () => blindPractice(lang), {
              once: true,
            });
            panel.close();
          }),
      };
      if (course === "scope") scopeLesson(content, progress.scope, ctx);
      else flowerLesson(content, progress.flower, ctx);
    }
    panel.scrollTop = 0;
  }
  show(null);
}

function coach(node, n, max, title, instruction, extra = "") {
  node.innerHTML = `<div class="tu-meter"><progress max="${max}" value="${n}"></progress> ${n}/${max}</div><h3>${title}</h3><p>${instruction}</p><div class="tu-input">${extra}</div><div class="tu-hint" role="status"></div>`;
}
function scopeLesson(el, p, { t, save, finish, blindPractice }) {
  const o = p.optics;
  // Objective-specific fine trim. The high-power focal plane is slightly displaced.
  const offset = () => (o.objective === 40 ? 0.6 : -o.fine / 10);
  const error = () => o.coarse + o.fine / 10 + offset();
  const $ = (q) => el.querySelector(q);
  let guide,
    cell,
    nucleus,
    lastStep = -1,
    markError = false;
  const lessons = [
    [
      t("从低倍开始", "Start at low power"),
      t(
        "当前是 4× 概览。选 10× 物镜，配合 10× 目镜在洋葱表皮中找出目标细胞。",
        "Start from the 4× overview. Choose the 10× objective with the 10× eyepiece to find the target onion cell.",
      ),
    ],
    [
      t("把细胞移到中央", "Centre the cell"),
      t(
        "拖动视野，把橙框中心的小点放进中央圆圈，再松手。留意此时能看到多少相邻细胞。",
        "Drag the field until the orange dot inside the frame is in the centre ring. Release and notice how many neighbours are visible.",
      ),
    ],
    [
      t("低倍粗调", "Coarse focus"),
      t(
        "移动粗调滑块，比较细胞壁的清晰度。让相邻细胞的边界变成清楚的细线。",
        "Move the coarse slider and compare wall sharpness. Look for thin, distinct boundaries between cells.",
      ),
    ],
    [
      t("换高倍物镜", "Increase magnification"),
      t(
        "确认目标在中央，切换到 40×。比较视野直径和可见的细胞数量。",
        "With the target centred, switch to 40×. Compare the field diameter and the number of visible cells.",
      ),
    ],
    [
      t("高倍微调", "Fine focus"),
      t(
        "只移动细调滑块，让紫色椭圆的边缘清晰。观察细胞轮廓和椭圆的位置。",
        "Use only fine focus until the purple oval has a crisp edge. Observe its position and the cell outline.",
      ),
    ],
    [
      t("标注细胞核", "Mark the nucleus"),
      t(
        "直接点按橙框内的细胞核。它是细胞内呈紫色的小椭圆，内部有一个深色点。",
        "Tap the nucleus inside the framed cell. Look for a small purple oval containing a dark dot.",
      ),
    ],
    [
      t("记录你的观察", "Log your observation"),
      t(
        "根据视野填写记录。区分看到的形态和推测的功能。",
        "Describe what you see, keeping observations separate from inferred functions.",
      ),
    ],
    [
      t("为什么先用低倍？", "Why start at low power?"),
      t(
        "视野直径由 1,800 µm 变为 450 µm。选择原因和结果，完成解释。",
        "Field diameter changed from 1,800 µm to 450 µm. Complete the explanation with a cause and its effect.",
      ),
    ],
    [
      t("显微观察完成", "Observation complete"),
      t(
        "低倍视野更宽，容易找到并居中目标。高倍能看清细节，但视野较窄。",
        "Low power shows a wider area, making the target easier to find and centre. High power shows finer detail in a smaller field.",
      ),
    ],
  ];
  const select = (id, label, options) =>
    `<label>${label}<select id="${id}"><option value="">${t("请选择", "Choose")}</option>${options.map((v, i) => '<option value="' + i + '">' + v + "</option>").join("")}</select></label>`;
  function hint(message) {
    $(".tu-hint").textContent = message;
  }
  function updateGuide() {
    if (lastStep === p.step) return;
    lastStep = p.step;
    const n = p.step;
    let extra = "";
    if (n === 2 || n === 4)
      extra =
        '<div class="tu-adjust"><button data-nudge="-1" aria-label="' +
        t("向左调一格", "One step left") +
        '">−</button><span>' +
        t("逐格调焦", "Focus step") +
        ' · <b class="tu-focus"></b></span><button data-nudge="1" aria-label="' +
        t("向右调一格", "One step right") +
        '">+</button></div>';
    if (n === 6)
      extra =
        select("tu-shape", t("细胞形状", "Cell shape"), [
          t("圆形", "Round"),
          t("长方形", "Rectangular"),
        ]) +
        select("tu-place", t("核的位置", "Nucleus"), [
          t("靠近下侧长边", "Near the lower long side"),
          t("靠近上侧长边", "Near the upper long side"),
        ]) +
        `<label>${t("补充笔记（可选）", "Additional notes (optional)")}<textarea id="tu-note" rows="2" maxlength="250"></textarea></label><button class="tu-primary" id="tu-log">${t("保存观察", "Save observation")}</button>`;
    if (n >= 7)
      extra = `<div class="tu-log">${t("洋葱表皮 · 总放大倍数", "Onion epidermis · Total magnification")} ${p.observation.objective * 10}×<br>${t("细胞呈长方形，这个细胞的核靠近下侧长边。", "Rectangular cell. Its nucleus is near the lower long side.")}<br>${esc(p.note)}</div>`;
    if (n === 7)
      extra +=
        select("tu-cause", t("因为低倍时", "At low power"), [
          t("细节放得更大", "Detail is magnified more"),
          t("视野范围更大", "The field is wider"),
        ]) +
        select("tu-effect", t("所以", "So"), [
          t("容易找到并居中目标", "Finding and centring is easier"),
          t("无需调焦", "Focusing is unnecessary"),
        ]) +
        '<button class="tu-primary" id="tu-explain">' +
        t("提交解释", "Check explanation") +
        "</button>";
    if (n === 8)
      extra +=
        '<button class="tu-primary" id="tu-done">' +
        t("返回课程", "Back to lessons") +
        "</button>";
    coach(guide, n, 8, ...lessons[n], extra);
    el.dataset.step = n;
    for (const input of guide.querySelectorAll("select")) {
      input.value = p.draft?.[input.id] ?? "";
      input.onchange = () => {
        p.draft ??= {};
        p.draft[input.id] = input.value;
        save();
      };
    }
    for (const btn of guide.querySelectorAll("[data-nudge]"))
      btn.onclick = () => {
        const input = $(n === 2 ? "[data-set=coarse]" : "[data-set=fine]");
        if (input.disabled) return;
        input.value = Number(input.value) + Number(btn.dataset.nudge);
        input.dispatchEvent(new Event("input"));
      };
    if (n === 6) {
      $("#tu-note").value = p.note;
      $("#tu-note").oninput = (e) => {
        p.note = e.target.value;
        save();
      };
      $("#tu-log").onclick = () => {
        if ($("#tu-shape").value !== "1")
          return hint(
            t(
              "沿细胞壁看一圈，比较长边和短边。",
              "Trace the wall. Compare the long and short sides.",
            ),
          );
        if ($("#tu-place").value !== "0")
          return hint(
            t(
              "以橙框为准，比较标记中心到上下两条长边的距离。",
              "Compare the distances from the pin to the two long edges of the orange frame.",
            ),
          );
        p.observation = {
          sample: o.sample,
          objective: o.objective,
          shape: "rectangular",
          nucleus: "nearLowerLongSide",
          point: p.point,
          coarse: o.coarse,
          fine: o.fine,
        };
        p.step = 7;
        save();
        updateGuide();
      };
    }
    if (n === 7)
      $("#tu-explain").onclick = () => {
        if ($("#tu-cause").value !== "1")
          return hint(
            t(
              "比较两个直径，哪一个能覆盖更多细胞？",
              "Compare the diameters. Which shows more cells?",
            ),
          );
        if ($("#tu-effect").value !== "0")
          return hint(
            t(
              "低倍也要调焦。想想目标偏离中心时，宽视野有什么好处。",
              "Low power still needs focusing. How does a wide view help with an off-centre target?",
            ),
          );
        p.explanation = { cause: "widerField", effect: "findAndCentre" };
        p.step = 8;
        save();
        updateGuide();
      };
    if (n === 8) {
      $("#tu-done").onclick = finish;
      if (blindPractice) {
        const next = document.createElement("button");
        next.id = "tu-blind";
        next.textContent = t(
          "盲样鉴定 · 选练",
          "Blind identification · Optional",
        );
        next.onclick = blindPractice;
        $("#tu-done").after(next);
      }
    }
  }
  function draw(action, svg, scale) {
    if (!guide) {
      guide = document.createElement("section");
      guide.className = "tu-coach";
      $("aside").prepend(guide);
      for (const sel of [
        '[data-obj="10"]',
        "[data-set=coarse]",
        "[data-set=fine]",
      ])
        $(sel).parentElement.classList.add("tu-keep");
      $('[data-obj="10"]').parentElement.previousElementSibling.classList.add(
        "tu-keep",
      );
      const box = $("[data-onion-cell]").getBBox();
      const left = $("[data-onion-cell]").transform.baseVal.getItem(0).matrix;
      const k = onion.width / 100;
      cell = {
        x: (left.e + box.width / 2) * k,
        y: (left.f + box.height / 2) * k,
        w: box.width * k,
        h: box.height * k,
      };
      const dot = $("[data-onion-nucleus]");
      nucleus = {
        x: dot.cx.baseVal.value * k,
        y: dot.cy.baseVal.value * k,
        rx: dot.rx.baseVal.value * k,
        ry: dot.ry.baseVal.value * k,
      };
    }
    const x = cell.x + o.x,
      y = cell.y + o.y,
      d = Math.hypot(x, y);
    const centred = d <= 60;
    const high = o.objective === 40;
    let feedback = "";
    if (action !== "moving" && p.step < 6) {
      if (!centred && p.step > 1) {
        p.step = 1;
        markError = false;
      }
      if (o.objective === 10) {
        if (p.step === 0 && action === "objective") p.step = 1;
        if (p.step === 1 && centred && action === "pan") p.step = 2;
        if (p.step >= 2) {
          if (o.coarse !== 0) p.step = 2;
          else if (p.step >= 3 || action === "coarse" || p.coarseAdjusted) {
            p.coarseAdjusted = true;
            p.step = 3;
          }
        }
      } else if (high && p.step >= 3 && centred && o.coarse === 0) {
        if (p.step === 3) p.step = 4;
        if (Math.abs(error()) > 0.11) p.step = 4;
        else if (action === "fine" || p.fineAdjusted) {
          p.fineAdjusted = true;
          p.step = 5;
        }
      }
      if (high && p.step < 3)
        feedback = t(
          "高倍视野太窄。先切回 10×，完成居中和粗调。",
          "High power has a narrow field. Return to 10× to centre and coarse focus.",
        );
      else if (p.step === 1 && action === "pan" && !centred)
        feedback =
          t("再向", "Move further ") +
          (x > 35 ? t("左", "left ") : x < -35 ? t("右", "right ") : "") +
          (y > 35 ? t("上", "up") : y < -35 ? t("下", "down") : "") +
          t("拖动橙框。", ".");
      else if (p.step === 2)
        feedback =
          o.coarse === 0
            ? t(
                "重新微移粗调滑块，比较边界最清晰的位置。",
                "Move coarse focus again to find the sharpest boundaries.",
              )
            : o.coarse > 0
              ? t(
                  "粗调向左，直到边界清晰。",
                  "Move coarse focus left until the edges sharpen.",
                )
              : t(
                  "已越过焦点，粗调往右回一点。",
                  "Past focus. Move coarse focus right.",
                );
      else if (p.step === 4)
        feedback =
          error() > 0
            ? t("细调向左移动一点。", "Move fine focus slightly left.")
            : t("越过焦点了，向右微调。", "Past focus. Move fine focus right.");
      else if (p.step === 5 && markError)
        feedback = t(
          "这里不是目标细胞的核。请点橙框内带深色点的紫色椭圆。",
          "That is outside the target nucleus. Tap the purple oval with a dark dot inside the frame.",
        );
      if (action) save();
    }
    updateGuide();
    if (p.step < 6) hint(feedback);
    for (const ctrl of el.querySelectorAll("[data-obj]"))
      ctrl.disabled = p.step >= 6;
    $("[data-set=coarse]").disabled = high || p.step < 2 || p.step >= 6;
    $("[data-set=fine]").disabled = p.step < 4 || p.step >= 6;
    for (const btn of guide.querySelectorAll("[data-nudge]"))
      btn.disabled = high && p.step === 2;
    const focus = guide.querySelector(".tu-focus");
    if (focus)
      focus.textContent = (p.step === 2 ? o.coarse : o.fine).toString();
    const px = 300 + x * scale,
      py = 300 + y * scale;
    const overlay = svg.querySelector(".overlay");
    overlay.insertAdjacentHTML(
      "beforeend",
      `<g pointer-events="none" fill="none" stroke-width="3"><rect data-target x="${px - (cell.w * scale) / 2}" y="${py - (cell.h * scale) / 2}" width="${cell.w * scale}" height="${cell.h * scale}" rx="6" stroke="#dc6812"/>${p.step <= 1 ? `<circle data-center cx="300" cy="300" r="${60 * scale}" stroke="#007d73"/><circle cx="${px}" cy="${py}" r="5" fill="#dc6812"/>` : ""}</g>`,
    );
    if (p.step >= 6) {
      const xx = 300 + (p.point.x + o.x) * scale,
        yy = 300 + (p.point.y + o.y) * scale;
      overlay.insertAdjacentHTML(
        "beforeend",
        `<g data-pin pointer-events="none"><circle cx="${xx}" cy="${yy}" r="25" fill="none" stroke="#00756b" stroke-width="4"/><path d="M${xx} ${yy - 25}v-65" stroke="#00756b" stroke-width="3"/><rect x="${xx - 60}" y="${yy - 120}" width="120" height="34" fill="#00756b" rx="8"/><text fill="white" text-anchor="middle" font-size="20" x="${xx}" y="${yy - 96}">${t("细胞核", "Nucleus")}</text></g>`,
      );
    }
  }
  microscope(el, {
    t,
    state: o,
    lesson: {
      draw,
      focusOffset: offset,
      mark(pt) {
        if (p.step < 5) return false;
        if (p.step === 5) {
          markError =
            Math.hypot(
              (pt.x - nucleus.x) / nucleus.rx,
              (pt.y - nucleus.y) / nucleus.ry,
            ) > 1;
          if (!markError) {
            p.point = pt;
            p.step = 6;
            save();
          }
        }
        return true;
      },
    },
  });
}

function flowerLesson(el, p, { t, save, finish }) {
  const s = start("flower");
  s.tool = 3;
  const tr = (str) => t(...str.split("|"));
  el.innerHTML = `<div class="tu-flower"><div class="tu-plate"><div class="tu-layers"><button data-layer="0">${t("外观", "Exterior")}</button><button data-layer="3">${t("剖面", "Section")}</button></div><svg class="tu-flower-svg" viewBox="-5 -5 330 330" aria-label="${t("花的教学示意图", "Flower model")}"></svg></div><section class="tu-coach"></section></div>`;
  const guide = el.querySelector(".tu-coach"),
    svg = el.querySelector("svg");
  function draw(message = "") {
    s.stage = p.section ? 3 : 0;
    s.selected = p.section ? p.selected : -1;
    s.seen = p.seen;
    svg.innerHTML = flowerArt(s, t);
    el.dataset.step = p.step;
    el.querySelectorAll("[data-layer]").forEach((btn) => {
      btn.setAttribute("aria-pressed", +btn.dataset.layer === s.stage);
      btn.disabled = p.step === 3;
    });
    const labels = [
      t("切换图层", "Switch layers"),
      t("点选两个结构", "Select two structures"),
      t("匹配结构和功能", "Match structure to function"),
      t("花朵观察完成", "Flower study complete"),
    ];
    const active = p.step === 3 ? 3 : !p.section ? 0 : p.step;
    const text = [
      t(
        "观察花的外形，再点「剖面」显示内部结构。这里只切换示意图的图层。",
        "Observe the outline, then choose Section to reveal internal structures on this diagram.",
      ),
      t(
        "直接点图中宽大的花瓣和围成一圈的黄色花药，顺序不限。",
        "Tap a broad petal and one of the yellow anthers arranged in a ring, in either order.",
      ),
      t("你观察过的花药有什么功能？", "What do the anthers you selected do?"),
      t(
        "花药产生花粉，柱头接收花粉。许多植物的花瓣能吸引传粉者。",
        "Anthers produce pollen and the stigma receives it. In many plants, petals attract pollinators.",
      ),
    ];
    let extra =
      '<div class="tu-tags">' +
      [0, 1]
        .map(
          (i) =>
            "<span>" +
            (p.seen.includes(i) ? "✓ " : "○ ") +
            tr(flower.parts[i].name) +
            "</span>",
        )
        .join("") +
      "</div>";
    if (p.selected >= 0 && p.section)
      extra +=
        "<p>" +
        t("已选择", "Selected") +
        " · " +
        tr(flower.parts[p.selected].name) +
        "</p>";
    if (active === 2)
      extra += [2, 1, 0].map((i) => choice(i, tr(flower.parts[i].fn))).join("");
    if (active === 3)
      extra +=
        '<button class="tu-primary" id="tu-done">' +
        t("返回课程", "Back to lessons") +
        "</button>";
    coach(guide, p.step, 3, labels[active], text[active], extra);
    const hint = guide.querySelector(".tu-hint");
    hint.textContent = message;
    for (const b of guide.querySelectorAll("[data-answer]"))
      b.onclick = () => {
        if (+b.dataset.answer !== 1) {
          hint.textContent =
            +b.dataset.answer === 2
              ? t(
                  "接收花粉的是柱头。再想一想花粉在哪里产生。",
                  "The stigma receives pollen. Where is pollen produced?",
                )
              : t(
                  "这是花瓣的作用。回想黄色花药和花粉的关系。",
                  "That describes petals. Think about the relationship between anthers and pollen.",
                );
          return;
        }
        p.step = 3;
        save();
        draw();
      };
    if (active === 3) guide.querySelector("#tu-done").onclick = finish;
  }
  for (const b of el.querySelectorAll("[data-layer]"))
    b.onclick = () => {
      p.section = b.dataset.layer === "3";
      if (p.section && p.step === 0) p.step = 1;
      save();
      draw();
    };
  svg.onclick = (e) => {
    if (p.step === 3) return;
    const node = e.target.closest("[data-i]");
    if (!p.section)
      return draw(
        t(
          "外观层没有可选的内部结构，请切换到剖面。",
          "Switch to Section to select structures.",
        ),
      );
    if (!node)
      return draw(
        t("请点花朵上的彩色结构。", "Tap a coloured part of the flower."),
      );
    const i = +node.dataset.i;
    const repeated = p.seen.includes(i);
    operate(s, i, 0);
    p.selected = s.selected;
    p.seen = s.seen.filter((v) => v === 0 || v === 1);
    if (p.seen.length === 2) p.step = 2;
    save();
    draw(
      i === 2
        ? t(
            "这是中央的柱头。花药在它周围，花瓣在更外侧。",
            "That is the central stigma. Anthers surround it, with petals farther out.",
          )
        : repeated && p.step === 1
          ? t(
              "这个结构已经选过了，请找另一个。",
              "Already selected. Find the other structure.",
            )
          : p.step === 1
            ? tr(flower.parts[i].fn)
            : "",
    );
  };
  draw();
}

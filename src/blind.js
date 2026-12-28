import { mount, field, samples as library } from "./scope.js";
import { fragment } from "./scope-art.js";
import { key, newRound, assess, ready, restore, optics } from "./blindModel.js";
const specimens = Object.fromEntries(library.map((s) => [s.id, s]));
const letters = ["A", "B"];
let session;
function load() {
  try {
    return session ?? restore(localStorage.getItem(key));
  } catch {
    return newRound();
  }
}

// Convert taps from specimen micrometres to the actual SVG drawing units.
// Sample the existing outline rather than accepting a whole bounding box.
function locate(svg, view, pt, kind) {
  const k = specimens[view.sample].width / 100;
  const x = pt.x / k,
    y = pt.y / k;
  const unit = (k * svg.getBoundingClientRect().width) / field(view.objective);
  const tissue = svg.querySelector(".tissue");
  const blur =
    Math.abs(view.coarse + view.fine / 10) *
    0.5 *
    Math.sqrt(view.objective / 10);
  const pin = {
    ...pt,
    kind,
    cx: view.x,
    cy: view.y,
    objective: view.objective,
    light: view.light,
    blur,
    hit: "miss",
  };
  if (blur > 1.6 || view.light < 35) return { ...pin, hit: "unclear" };
  if (kind === "nucleus") {
    const nuclei =
      view.sample === "cheek"
        ? [tissue.querySelector("ellipse")]
        : tissue.querySelectorAll("ellipse");
    for (const n of nuclei) {
      const rx = n.rx.baseVal.value,
        ry = n.ry.baseVal.value;
      if (2 * rx * unit < 8) return { ...pin, hit: "tiny" };
      if (
        Math.hypot(
          (x - n.cx.baseVal.value) / rx,
          (y - n.cy.baseVal.value) / ry,
        ) <= 1
      )
        return { ...pin, hit: "correct" };
    }
  } else {
    if (100 * unit < 22) return { ...pin, hit: "tiny" };
    const paths = tissue.querySelectorAll(
      ":scope > path, :scope > g > rect:first-child",
    );
    for (const path of paths) {
      const box = path.getBBox();
      const offset =
        path.parentNode === tissue
          ? null
          : path.parentNode.transform.baseVal.getItem(0).matrix;
      const u = x - (offset?.e || 0),
        v = y - (offset?.f || 0);
      const margin = Math.min(6 / unit, box.height * 0.2);
      if (
        u < box.x - margin ||
        u > box.x + box.width + margin ||
        v < box.y - margin ||
        v > box.y + box.height + margin
      )
        continue;
      const len = path.getTotalLength();
      for (let d = 0; d < len; d += margin * 0.7) {
        const q = path.getPointAtLength(d);
        if (Math.hypot(u - q.x, v - q.y) <= margin)
          return { ...pin, hit: "correct" };
      }
    }
  }
  return pin;
}
function pinArt(pin, view) {
  if (!pin) return "";
  const scale = 600 / field(view.objective),
    x = 300 + (pin.x + view.x) * scale,
    y = 300 + (pin.y + view.y) * scale;
  return `<g data-blind-pin pointer-events="none" transform="translate(${x} ${y})" stroke="#0a3343" stroke-width="2"><circle fill="none" stroke="#fff" stroke-width="6" r="14"/><circle fill="none" r="14"/><circle r="5" fill="#ffc55f"/></g>`;
}

export function openBlind(panel, language, onExit) {
  let r = load(),
    lang = language,
    tool = "pan",
    hint = false,
    unavailable = false;
  const t = (zh, en) => (lang === "zh" ? zh : en);
  const $ = (q) => panel.querySelector(q);
  const title = () => t("盲样鉴定", "Blind identification");
  const sample = (id) => t(specimens[id].zh, specimens[id].en);
  const names = () => ({
    onion: sample("onion"),
    cheek: sample("cheek"),
    unknown: t("证据不足", "Insufficient evidence"),
  });
  const kinds = () => ({
    edge: t("细胞外轮廓", "Cell outline"),
    nucleus: t("细胞核", "Nucleus"),
  });
  const reasons = () => ({
    rows: t(
      "相邻细胞呈长方形，成排排列",
      "Rows of adjoining rectangular cells",
    ),
    irregular: t(
      "单个细胞，外轮廓不规则",
      "An isolated cell with an irregular outline",
    ),
    nucleus: t("只看到了细胞核", "I only see a nucleus"),
    colour: t("只根据颜色或深浅", "Colour or brightness alone"),
    tooSmall: t("目标太小，看不清边界", "Too small to resolve the outline"),
    partial: t(
      "只有局部，无法判断排列",
      "Too little of the arrangement is visible",
    ),
    unclear: t(
      "焦点或光照不足，轮廓模糊",
      "Poor focus or lighting obscures detail",
    ),
  });
  function save() {
    session = r;
    try {
      localStorage.setItem(key, JSON.stringify(r));
    } catch {
      unavailable = true;
    }
    if (unavailable && $(".bi-store"))
      $(".bi-store").textContent = t(
        "进度仅保留在本页",
        "Progress kept in this tab only",
      );
  }
  function show() {
    panel.lang = lang;
    panel.setAttribute("aria-label", title());
    panel.innerHTML = `<div class="bi-head"><h2>${title()}</h2><button id="bi-lang">${t("English", "中文")}</button><button id="bi-exit">${t("退出", "Exit")}</button></div><div class="bi-content"></div><div class="bi-store">${t("独立练习 · 退出后可继续，不写入实验记录", "Separate practice · Resume later without changing your lab records")}</div>`;
    $("#bi-lang").onclick = () => {
      lang = t("en", "zh");
      show();
    };
    $("#bi-exit").onclick = () => panel.close();
    if (r.submitted) review();
    else observe();
    save();
    panel.scrollTop = 0;
  }
  function observe() {
    const active = r.slides[r.index],
      o = active.view;
    const host = $(".bi-content");
    host.innerHTML = `<div class="bi-switch">${letters.map((l, i) => `<button data-slide="${i}" aria-pressed="${r.index === i}">${t("装片", "Slide")} ${l} <small></small></button>`).join("")}<button id="bi-hint" aria-expanded="${hint}">${hint ? t("收起提示", "Hide hint") : t("需要提示", "Get a hint")}</button></div><div class="bi-tip" ${hint ? "" : "hidden"}>${t("先看整体排列。目标很小时，拖到中央后再换高倍。区分重复的直边和单个不规则的边缘。两种细胞都可能看见核。", "Compare arrangements. Centre small objects before increasing magnification. Look for repeated straight edges or a single irregular outline. Both cells can have a visible nucleus.")}</div><div class="bi-work"></div>`;
    for (const b of host.querySelectorAll("[data-slide]"))
      b.onclick = () => {
        r.index = +b.dataset.slide;
        tool = "pan";
        hint = false;
        show();
      };
    $("#bi-hint").onclick = () => {
      hint = !hint;
      $(".bi-tip").hidden = !hint;
      $("#bi-hint").setAttribute("aria-expanded", String(hint));
      $("#bi-hint").textContent = hint
        ? t("收起提示", "Hide hint")
        : t("需要提示", "Get a hint");
    };
    const options = (map, keys = Object.keys(map)) =>
      '<option value="">' +
      t("请选择", "Choose") +
      "</option>" +
      keys
        .map((k) => '<option value="' + k + '">' + map[k] + "</option>")
        .join("");
    function refresh() {
      host
        .querySelectorAll("[data-slide] small")
        .forEach(
          (n, i) =>
            (n.textContent = ready(r.slides[i]) ? t("已填", "Ready") : ""),
        );
      $("#bi-pin-state").textContent = active.pin
        ? t("已标注", "Marked") +
          " · " +
          kinds()[active.pin.kind] +
          " · " +
          active.pin.objective +
          "×"
        : t("未标注", "No mark yet");
      $("#bi-clear").disabled = !active.pin;
      $("#bi-pan").setAttribute("aria-pressed", String(tool === "pan"));
      $("#bi-mark").setAttribute("aria-pressed", String(tool === "mark"));
      $(".bi-work .field").style.cursor =
        tool === "mark" ? "crosshair" : "grab";
      $(".bi-message").textContent = "";
    }
    function reasonsForGuess() {
      const limited = active.guess === "unknown";
      $("#bi-reason").innerHTML = options(
        reasons(),
        limited
          ? ["tooSmall", "partial", "unclear"]
          : ["rows", "irregular", "nucleus", "colour"],
      );
      $("#bi-reason").value = active.reason;
      $("#bi-reason-label").textContent = limited
        ? t("缺少哪些证据？", "What is missing?")
        : t("观察依据", "Observation");
    }
    let markResult = "";
    mount($(".bi-work"), {
      t,
      state: o,
      lesson: {
        anonymous: t("装片 ", "Slide ") + letters[r.index],
        focusOffset: () => 0,
        mark(pt) {
          if (tool !== "mark") return false;
          const scale = 600 / field(o.objective);
          const x = 300 + (pt.x + o.x) * scale,
            y = 300 + (pt.y + o.y) * scale;
          if (y > 505 && y < 559 && Math.abs(x - 300) < 90) {
            markResult = t("请避开比例尺。", "Avoid the scale bar.");
            return true;
          }
          active.pin = locate($(".bi-work .field"), o, pt, active.kind);
          markResult = "";
          tool = "pan";
          return true;
        },
        draw(action, svg) {
          svg.querySelector(".optical").style.filter += " grayscale(1)";
          svg
            .querySelector(".overlay")
            .insertAdjacentHTML("beforeend", pinArt(active.pin, o));
          if (action && action !== "moving") {
            save();
            refresh();
            if (action === "mark") $(".bi-message").textContent = markResult;
          }
        },
      },
    });
    const aside = $(".bi-work aside");
    aside.querySelector("[data-obj]").parentElement.classList.add("bi-keep");
    for (const k of ["coarse", "fine", "light"])
      aside
        .querySelector("[data-set=" + k + "]")
        .parentElement.classList.add("bi-keep");
    aside.insertAdjacentHTML(
      "afterbegin",
      `<div class="bi-keep bi-intro">${t("从低倍观察两张装片。拖动视野，必要时换高倍。每张标一处结构，证据不足时可不标注。", "Inspect both slides at low power. Drag to pan and magnify as needed. Mark one structure per slide, or report insufficient evidence without a mark.")}</div><b class="bi-keep">${t("物镜 · 目镜 10×", "Objective · 10× ocular")}</b>`,
    );
    aside.insertAdjacentHTML(
      "beforeend",
      `<div class="bi-form bi-keep">
 <label>${t("标注结构", "Structure")}<select id="bi-kind">${options(kinds())}</select></label>
 <div class="bi-mark-tools"><button id="bi-pan">${t("移动", "Pan")}</button><button id="bi-mark">${t("点图标注", "Place mark")}</button><button id="bi-clear">${t("清除", "Clear")}</button></div>
 <small id="bi-pin-state"></small>
 <label>${t("我的判断", "My choice")}<select id="bi-guess">${options(names())}</select></label>
 <label><span id="bi-reason-label"></span><select id="bi-reason"></select></label>
 <button id="bi-submit">${t("提交 A 和 B", "Submit A and B")}</button><div class="bi-message" role="status"></div></div>`,
    );
    const reset = document.createElement("button");
    reset.id = "bi-reset";
    reset.textContent = t("返回低倍视野", "Reset low-power view");
    $(".bi-work .optics").append(reset);
    reset.onclick = () => {
      active.view = optics(o.sample);
      tool = "pan";
      show();
    };
    $("#bi-kind").firstElementChild.remove();
    $("#bi-kind").value = active.kind;
    $("#bi-guess").value = active.guess;
    reasonsForGuess();
    $("#bi-kind").onchange = (e) => {
      active.kind = e.target.value;
      active.pin = null;
      tool = "mark";
      $(".bi-work [data-blind-pin]")?.remove();
      refresh();
      save();
    };
    $("#bi-pan").onclick = () => {
      tool = "pan";
      refresh();
    };
    $("#bi-mark").onclick = () => {
      tool = "mark";
      refresh();
      $(".bi-message").textContent = t(
        "请在视野中点选结构。",
        "Tap the structure in the field.",
      );
    };
    $("#bi-clear").onclick = () => {
      active.pin = null;
      tool = "pan";
      show();
    };
    $("#bi-guess").onchange = (e) => {
      const prev = active.guess;
      active.guess = e.target.value;
      if ((prev === "unknown") !== (active.guess === "unknown"))
        active.reason = "";
      reasonsForGuess();
      refresh();
      save();
    };
    $("#bi-reason").onchange = (e) => {
      active.reason = e.target.value;
      refresh();
      save();
    };
    $("#bi-submit").onclick = () => {
      const missing = r.slides.findIndex((s) => !ready(s));
      if (missing !== -1) {
        const v = r.slides[missing];
        $(".bi-message").textContent =
          letters[missing] +
          " · " +
          (!v.guess
            ? t(
                "请选择判断或证据不足。",
                "Choose an identity or insufficient evidence.",
              )
            : !v.reason
              ? t("请补充依据。", "Select your evidence.")
              : t("请在视野中标注结构。", "Place a mark in the field."));
        return;
      }
      r.submitted = true;
      show();
    };
    refresh();
  }
  function review() {
    const messages = {
      correct: t(
        "判断、依据和标注一致。",
        "Identification, evidence and mark agree.",
      ),
      inconclusive: t(
        "证据不足，本张未作鉴定，不计为答对。可对照参考视野后再试。",
        "Inconclusive. This slide is ungraded. Compare the reference field before retrying.",
      ),
      identity: t(
        "判断不符。对照下方轮廓与排列。",
        "Incorrect identification. Compare the outlines and arrangement below.",
      ),
      reason: t(
        "样本选对了，请再比较轮廓与排列。颜色或核本身不足以区分两者。",
        "Right sample. Compare outlines and arrangement. Colour or the nucleus alone cannot distinguish them.",
      ),
      miss: t(
        "判断和依据正确，标记没有落在所选结构上。",
        "Right sample and reasoning. The pin misses the selected structure.",
      ),
      tiny: t(
        "标注时的结构太小，无法可靠核对。下次先居中再放大。",
        "The marked feature was too small to verify. Centre it and increase magnification.",
      ),
      unclear: t(
        "标注时视野太暗或失焦。下次先调整光照和焦距。",
        "The marked field was too dim or blurred. Adjust illumination and focus first.",
      ),
    };
    function image(s, reference) {
      const pin = s.pin,
        id = s.view.sample;
      const v = reference
        ? { objective: id === "onion" ? 40 : 100, x: 0, y: 0, light: 88 }
        : pin
          ? { objective: pin.objective, x: pin.cx, y: pin.cy, light: pin.light }
          : s.view;
      const scale = 600 / field(v.objective);
      const blur = reference
        ? 0
        : (pin?.blur ??
          Math.abs(v.coarse + v.fine / 10) * 0.5 * Math.sqrt(v.objective / 10));
      return `<figure><svg viewBox="0 0 600 600" role="img" aria-label="${reference ? t("参考标注", "Reference") : t("观察记录", "Observation")}">
 <g class="bi-art" style="filter:grayscale(1) blur(${blur}px)"><g stroke="#624e59" stroke-linejoin="round" transform="translate(${300 + v.x * scale} ${300 + v.y * scale}) scale(${(scale * specimens[id].width) / 100})">${fragment(id)}</g></g>
 <rect width="600" height="600" fill="#050c13" opacity="${(100 - v.light) / 100}"/>
 ${reference ? "" : pinArt(pin, v)}</svg>
 <figcaption>${reference ? t("参考轮廓", "Reference outline") : pin ? kinds()[pin.kind] : t("未标注", "Unmarked")} · ${v.objective}×</figcaption></figure>`;
    }
    const results = r.slides.map(assess);
    $(".bi-content").innerHTML =
      `<div class="bi-summary"><strong>${t("完整鉴定", "Fully identified")} ${results.filter((k) => k === "correct").length}/2</strong><span>${t("黄点为你的标记，绿色为参考轮廓。", "Yellow shows your pin. Green traces a reference outline.")}</span><button id="bi-retry">${t("重新随机练习", "Retry with a fresh shuffle")}</button></div><div class="bi-cards">${r.slides
        .map((s, i) => {
          const id = s.view.sample;
          return `<section data-result="${results[i]}"><h3>${letters[i]} · ${sample(id)}</h3><p>${t("你的选择", "Your choice")} · ${names()[s.guess]}<br>${t("依据", "Evidence")} · ${reasons()[s.reason]}</p>
 <div class="bi-feedback">${messages[results[i]]}</div>
 <div class="bi-pictures">${image(s, false)}${image(s, true)}</div>
 <p>${id === "onion" ? t("本图有多排紧贴的长方形细胞，细胞壁勾勒出连续网格。低倍更容易看出排列。", "In this drawing, adjoining rectangular cells form rows. Their walls make a continuous grid, easier to see at low power.") : t("这张图只显示一个轮廓不规则的口腔上皮细胞。高倍能看清边缘和核，无需辨认膜的细微结构。", "This slide shows one cheek cell with an irregular outline. Higher power reveals its edge and nucleus. Membrane detail is not required.")}</p>
 </section>`;
        })
        .join(
          "",
        )}</div><p class="bi-caveat">${t("这些依据只用于比较这两幅教学图。两者都能看到细胞核，颜色和有无可见的核都不能单独作为判断标准。", "These clues compare only these two drawings. Both contain nuclei. Neither colour nor nucleus visibility alone identifies the specimen.")}</p>`;
    panel.querySelectorAll(".bi-cards section").forEach((card, i) => {
      const group = card.querySelector("figure:last-child .bi-art > g");
      const wall = group.querySelector("[data-onion-cell]");
      const outline = wall
        ? wall.querySelector("rect")
        : group.querySelector("path");
      if (wall) {
        // Only the post-submission reference is centred automatically.
        const middle =
          wall.transform.baseVal.getItem(0).matrix.e +
          outline.getBBox().width / 2;
        group.setAttribute(
          "transform",
          group.getAttribute("transform") + " translate(" + -middle + " 0)",
        );
      }
      outline.setAttribute("stroke", "#00856e");
      outline.setAttribute("stroke-width", "3");
      group.parentElement.style.filter = "none";
    });
    $("#bi-retry").onclick = () => {
      r = newRound();
      tool = "pan";
      hint = false;
      show();
    };
  }
  panel.classList.add("blind");
  panel.addEventListener(
    "close",
    () => {
      panel.classList.remove("blind");
      panel.removeAttribute("lang");
      panel.removeAttribute("aria-label");
      panel.replaceChildren();
      onExit();
    },
    { once: true },
  );
  panel.showModal();
  show();
}

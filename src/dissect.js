import { openModel } from "./local3d.js";
import { samples } from "./dissectData.js";
export { samples };
const tools = [
  "手术刀|Scalpel",
  "解剖剪|Scissors",
  "镊子|Forceps",
  "探针|Probe",
  "放大镜|Lens",
];
const icons = [
  "M3 27L9 17L23 3L27 7L12 22L3 27Z M9 17L13 21",
  "M13 17L26 3L17 17L4 3L13 18M13 17L10 21M17 17L20 21M11 24a4 4 0 1 1-8 0a4 4 0 1 1 8 0M27 24a4 4 0 1 1-8 0a4 4 0 1 1 8 0",
  "M4 23L22 3Q30 1 27 9L8 28L23 7Z",
  "M4 27L15 16L13 14L24 3L28 7L17 18L15 16",
  "M20 20L28 28M22 13a9 9 0 1 0-18 0a9 9 0 1 0 18 0M9 13H17M13 9V17",
];
const hints = [
  "选择手术刀并点按外层，打开虚拟切口。|Use the scalpel on the specimen to open the virtual seam.",
  "用解剖剪点按标记层以松开连接。|Touch the marked layer with scissors to release the seam.",
  "用镊子揭开覆盖层。|Lift the overlay with forceps.",
  "用探针点选结构，或用镊子拖出结构。拖动背景平移。|Probe a structure or drag it away with forceps. Drag the background to pan.",
];
const modes = [
  "自由解剖|Explore",
  "引导教学|Guided",
  "结构识别|Identify",
  "限时考核|Timed",
];
const palette = [
  "#df827f",
  "#69adcb",
  "#e2a57e",
  "#eac468",
  "#e7dcc0",
  "#86b68a",
  "#b76162",
];
export function start(id, mode = 0, now = 0) {
  const parts = samples.find((x) => x.id === id).parts;
  return {
    id,
    mode,
    stage: mode === 2 ? 3 : 0,
    tool: mode === 2 ? 3 : 0,
    offset: parts.map(() => [0, 0]),
    pan: [0, 0],
    angle: 0,
    zoom: 1,
    selected: -1,
    hide: mode >= 2,
    seen: [],
    errors: 0,
    answer: 0,
    order: parts.map((_, i) => (i + 1) % parts.length),
    started: now,
    done: false,
    feedback: "",
  };
}
export const score = (s) =>
  Math.round((100 * s.answer) / (s.order.length + s.errors));
export function operate(s, index, now) {
  if (s.done) return;
  if (s.mode === 3 && now - s.started >= 90) {
    s.done = true;
    s.feedback = "时间到|Time up";
    return;
  }
  if (s.tool === 4) return;
  if (s.stage < 3) {
    if (s.tool === s.stage) {
      s.stage++;
      s.feedback = "已揭开一层|Layer released";
      if (s.mode === 1) s.tool = s.stage;
    } else {
      s.errors++;
      s.feedback = "工具不匹配|Try another tool";
    }
    return;
  }
  if (!s.offset[index]) return;
  if (s.tool === 2) {
    s.selected = index;
    return;
  }
  if (s.tool !== 3) {
    s.feedback = "请用探针|Use the probe";
    return;
  }
  if (s.mode >= 2) {
    if (index === s.order[s.answer]) {
      s.answer++;
      s.feedback = "回答正确|Correct";
      s.done = s.answer === s.order.length;
    } else {
      s.errors++;
      s.feedback = "再试一次|Try again";
      return;
    }
  }
  s.selected = index;
  if (!s.seen.includes(index)) s.seen.push(index);
}
const css = `
.dlab{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:12px;padding:14px;height:100%;min-height:480px}
.dlab aside{background:white;border-radius:18px;padding:16px;overflow:auto}
.dlab h2{margin:0 0 10px;font-size:19px}.dlab p{margin:9px 0}
.dlab .dview{position:relative;overflow:hidden;display:flex;flex-direction:column;border-radius:18px;background:radial-gradient(ellipse,#284956,#0f2838);color:#d9f3ef}
.dlab .dscene{display:block;width:100%;height:0;flex:1;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.dlab .dtools{display:flex;flex-wrap:wrap;gap:5px;padding:10px;justify-content:center;align-items:center}
.dlab .dtools button{font-size:13px;display:flex;align-items:center;justify-content:center;gap:5px;background:#ffffff10;border-color:#ffffff35;color:inherit;min-height:40px}
.dlab .dtools button[aria-pressed=true],.dlab .dtools button:hover{background:#a2eed8;color:#133943}
.dlab .dtools svg{width:24px;height:24px}
.dlab .dgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.dlab button.focused{background:#155952;color:white}
.dlab .dcard{border-radius:12px;background:#ebf7f2;color:#234d4c;padding:11px;margin:10px 0}
.dlab [data-i]{cursor:pointer}.dlab [data-i]:hover{stroke:#ecfff4}
.dlab select,.dlab button{min-height:40px}
@media(max-width:820px){.dlab{display:block;padding:6px}.dlab .dview{height:max(450px,62vh)}.dlab aside{margin-top:8px}.dlab .dtools button{padding:4px}}
`;
export function diagram(m, s, tr) {
  const grade = s.mode >= 2 && !s.done;
  const color = m.parts[0].color;
  const botanical = [
    "onion",
    "leaf",
    "seed",
    "stem",
    "root",
    "flower",
  ].includes(m.id);
  const path = (d, fill = "none", args = "") =>
    '<path d="' + d + '" fill="' + fill + '" ' + args + "/>";
  const pigment = (i) => "url(#dp" + i + ")";
  const stroke = (d) =>
    path(d, "none", 'stroke="#263f48" stroke-width="1.6" opacity=".57"');
  const background =
    path(m.outline, pigment(botanical ? 5 : color)) + stroke(m.veins);
  const section = m.parts
    .map(
      (p, i) =>
        `<g data-i="${i}" transform="translate(${s.offset[i].join(" ")})" stroke="${s.selected === i ? "#ffffcf" : "#263f48"}" stroke-width="${s.selected === i ? 3.5 : 1.2}" stroke-linejoin="round">${path(p.d, pigment(p.color), 'fill-rule="evenodd"')}${path(p.d, "url(#dfibers)", 'stroke="none" fill-rule="evenodd"')}${stroke(p.lines)}<title>${grade || s.hide ? i + 1 : tr(p.name)}</title></g>`,
    )
    .join("");
  return `<defs>
 ${palette.map((c, i) => `<radialGradient id="dp${i}" cx=".37" cy=".32" r=".78"><stop stop-color="#fffcde"/><stop offset=".29" stop-color="${c}"/><stop offset=".81" stop-color="${c}"/><stop offset="1" stop-color="#354454"/></radialGradient>`).join("")}
 <pattern id="dfibers" patternUnits="userSpaceOnUse" width="8" height="9" patternTransform="rotate(22)"><path d="M0 1Q4 3 8 1M0 6Q4 4 8 6" stroke="#fff" stroke-width=".7" fill="none" opacity=".21"/><circle cx="3" cy="3" r=".56" opacity=".15"/></pattern>
 <pattern id="dmesh" patternUnits="userSpaceOnUse" width="16" height="16"><path d="M0 16V0H16" stroke="white" opacity=".13" fill="none"/></pattern>
 </defs><rect x="-300" y="-100" width="920" height="520" fill="url(#dmesh)"/>
 <g id="dspec" transform="translate(${160 + s.pan[0]} ${160 + s.pan[1]}) scale(${s.zoom}) rotate(${s.angle}) translate(-160 -160)">
 <g opacity="${s.stage === 3 ? 0.22 : 1}" stroke="#334c57" stroke-width="1.6">${background}${path(m.outline, "url(#dfibers)")}</g>
 ${s.stage < 3 ? `<g opacity="${[0, 0.24, 0.62][s.stage]}">${section}</g>${s.stage ? path(m.outline, "none", 'stroke="#feefb9" stroke-dasharray="6 3" stroke-width="2"') : ""}${s.stage === 1 ? path("M105 176Q160 201 212 142", "none", 'stroke="#fff2af" stroke-dasharray="5 3" stroke-width="3"') : ""}` : section}
 </g>`;
}
export function mount(el, ctx) {
  const { t, state: s, record, go } = ctx;
  const tr = (str) =>
    String(t(...String(str).split("|")))
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const now = () => ctx.time?.() ?? 0;
  const match = (id) => samples.find((a) => a.id === id);
  let m = match(ctx.id) || match(s.id) || samples[0];
  const validPair = (v) =>
    Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
  if (
    s.id !== m.id ||
    !Array.isArray(s.offset) ||
    s.offset.length !== m.parts.length ||
    !s.offset.every(validPair) ||
    !validPair(s.pan) ||
    ![s.stage, s.tool, s.mode, s.selected, s.errors, s.answer].every(
      Number.isInteger,
    ) ||
    !tools[s.tool] ||
    !hints[s.stage] ||
    !modes[s.mode] ||
    ![s.angle, s.zoom, s.started].every(Number.isFinite) ||
    s.zoom < 0.5 ||
    s.zoom > 4 ||
    !Array.isArray(s.seen) ||
    !Array.isArray(s.order) ||
    s.order.length !== m.parts.length ||
    !s.order.every((i) => Number.isInteger(i) && m.parts[i])
  )
    Object.assign(s, start(m.id, 0, now()));
  const log = (label, value = s.stage, unit = t("层", "layer"), extra = {}) =>
    record(t(m.zh, m.en) + " · " + label, value, unit, {
      id: s.id,
      tool: tr(tools[s.tool]),
      mode: s.mode,
      ...extra,
    });
  let drag;
  function reset(id, mode) {
    m = match(id);
    Object.assign(s, start(id, mode, now()));
    if (mode >= 2)
      for (let i = s.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [s.order[i], s.order[j]] = [s.order[j], s.order[i]];
      }
    log(tr(modes[mode]));
    render();
  }
  function update(index) {
    const ended = s.done;
    operate(s, index, now());
    if (!ended && s.done)
      log(t("考核", "Assessment"), score(s), "%", {
        errors: s.errors,
        correct: s.answer,
      });
  }
  function render() {
    const grade = s.mode >= 2 && !s.done;
    const p = m.parts[s.selected];
    const option = (label, k, active) =>
      `<option value="${k}" ${active ? "selected" : ""}>${label}</option>`;
    el.innerHTML = `<style>${css}</style><div class="dlab">
 <div class="dview">
 <div class="dtools">${tools.map((a, i) => `<button data-tool="${i}" aria-pressed="${i === s.tool}"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${tr(a)}</button>`).join("")}</div>
 <svg class="dscene" viewBox="-45 -28 410 376" aria-label="${t(m.zh, m.en)}">${diagram(m, s, tr)}</svg>
 <div class="dtools"><button data-act="left">↶ 15°</button><button data-act="right">↷ 15°</button><button aria-label="${t("缩小","Zoom out")}" data-act="minus">−</button> ${s.zoom.toFixed(2)}× <button aria-label="${t("放大","Zoom in")}" data-act="plus">+</button><button data-act="home">${t("视图复位", "Centre")}</button><button data-act="reset">${t("重新开始", "Restart")}</button></div></div>
 <aside><h2>${t("虚拟解剖室", "Dissection Lab")}</h2>
 <div class="dgrid"><select aria-label="${t("样本", "Specimen")}" data-sample>${samples.map((x) => option(t(x.zh, x.en), x.id, m === x)).join("")}</select>
 <select aria-label="${t("模式", "Mode")}" data-mode>${modes.map((x, i) => option(tr(x), i, i === s.mode)).join("")}</select></div>
 <small>${t("虚拟教学示意图 · 非实际操作指导", "Virtual model · Not a real procedure")}</small>
 <div><small>${t("仅供观察，不可测实际尺寸", "Observation only. Actual dimensions cannot be measured.")}</small></div>
 ${!grade ? `<div class="dgrid"><button data-act="model-eye">3D · ${t("眼球", "Eye")}</button><button data-act="model-stem">3D · ${t("双子叶植物茎", "Eudicot stem")}</button></div>` : ""}
 ${ctx.observe && !grade ? '<button class="observe-start">' + t("观察与课堂标注", "Observation & annotation") + "</button>" : ""}
 <div class="dcard" aria-live="polite"><b>${s.stage}/3 · ${tr(["外观|Exterior", "切口|Seam", "覆盖层|Overlay", "剖面|Section"][s.stage])}</b>
 ${s.mode === 3 && !s.done ? "<strong data-time></strong>" : ""}
 ${grade && s.stage === 3 ? `<p>${s.answer}/${s.order.length} · ${t("用探针找出", "Probe")} <b>${tr(m.parts[s.order[s.answer]].name)}</b></p>` : `<p>${s.done ? "" : tr(hints[s.stage])}</p>`}
 ${s.mode === 1 ? `<small>${t("探查结构", "Probed")} ${s.seen.length}/${m.parts.length}</small>` : ""}
 ${s.feedback ? tr(s.feedback) : ""}
 ${s.done ? `<p>${s.answer}/${s.order.length} · ${score(s)}% · ${t("误操作", "Errors")} ${s.errors}</p>` : ""}
 </div>
 ${
   s.stage === 3 && !grade
     ? `
 <button data-act="hide">${s.hide ? t("显示名称", "Show names") : t("隐藏名称", "Hide names")}</button>
 <div class="dgrid">${m.parts.map((a, i) => `<button data-part="${i}" class="${s.selected === i ? "focused" : ""}">${i + 1} ${s.hide ? "" : tr(a.name)}</button>`).join("")}</div>
 ${p ? `<div class="dcard"><b>${s.hide ? s.selected + 1 : tr(p.name)}</b><p>${tr(p.fn)}</p><button data-act="detach">${t("分离", "Separate")}</button> <button data-act="restore">${t("复位", "Replace")}</button></div>` : ""}`
     : ""
 }
 ${!grade ? `<div class="dgrid"><button data-act="scope">${t("相关显微样本", "Microscopy")}</button>${m.body ? `<button data-act="body">${m.id === "eye" ? t("人体系统 · 脑", "Physiology · Brain") : t("人体反馈", "Physiology")}</button>` : ""}</div>` : ""}
 </aside></div>`;
    const launch = el.querySelector(".observe-start");
    if (launch) launch.onclick = () => ctx.observe("diagram/" + m.id);
    const svg = el.querySelector(".dscene");
    const spec = svg.querySelector("#dspec");
    const point = (e, node) =>
      new DOMPoint(e.clientX, e.clientY).matrixTransform(
        node.getScreenCTM().inverse(),
      );
    if (s.stage === 3 && !grade && !s.hide) {
      const ns = "http://www.w3.org/2000/svg";
      m.parts.forEach((part, i) => {
        const obj = spec.querySelector('[data-i="' + i + '"]');
        const shape = obj.firstElementChild;
        const a = shape.getPointAtLength(shape.getTotalLength() * 0.22);
        const pos = new DOMPoint(a.x, a.y).matrixTransform(
          svg.getScreenCTM().inverse().multiply(obj.getScreenCTM()),
        );
        const line = document.createElementNS(ns, "path"),
          txt = document.createElementNS(ns, "text");
        const x = i % 2 ? 353 : -33,
          y = 20 + Math.floor(i / 2) * 135;
        line.setAttribute("d", "M" + pos.x + " " + pos.y + "L" + x + " " + y);
        line.setAttribute("stroke", "#fef8d0");
        line.setAttribute("pointer-events", "none");
        txt.setAttribute("x", x);
        txt.setAttribute("y", y);
        txt.setAttribute("text-anchor", i % 2 ? "end" : "start");
        txt.setAttribute(
          "style",
          "font:bold 11px system-ui;paint-order:stroke;stroke:#142e40;stroke-width:3px;fill:white;cursor:pointer",
        );
        txt.textContent = tr(part.name);
        txt.dataset.i = i;
        svg.append(line, txt);
      });
    }
    svg.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      const node = e.target.closest("[data-i]");
      const i = Number(node?.dataset.i ?? -1);
      const move = i >= 0 && s.stage === 3 && s.tool === 2 && !grade;
      const frame = move ? spec : svg;
      const origin = point(e, frame),
        vec = move ? s.offset[i] : s.pan;
      drag = {
        hit: spec.contains(e.target),
        pid: e.pointerId,
        origin,
        vec,
        init: vec.slice(),
        frame,
        move,
        i,
        moved: false,
      };
      svg.setPointerCapture(e.pointerId);
    };
    svg.onpointermove = (e) => {
      if (!drag || drag.pid !== e.pointerId) return;
      const { frame, origin, vec, init, move, i } = drag;
      const q = point(e, frame);
      if (!drag.moved && Math.hypot(q.x - origin.x, q.y - origin.y) < 3) return;
      drag.moved = true;
      vec[0] = Math.round(
        Math.min(300, Math.max(-300, init[0] + q.x - origin.x)),
      );
      vec[1] = Math.round(
        Math.min(300, Math.max(-300, init[1] + q.y - origin.y)),
      );
      if (move)
        spec
          .querySelector('[data-i="' + i + '"]')
          .setAttribute("transform", "translate(" + vec.join(" ") + ")");
      else
        spec.setAttribute(
          "transform",
          "translate(" +
            (160 + s.pan[0]) +
            " " +
            (160 + s.pan[1]) +
            ") scale(" +
            s.zoom +
            ") rotate(" +
            s.angle +
            ") translate(-160 -160)",
        );
    };
    svg.onpointerup = svg.onpointercancel = (e) => {
      if (!drag || drag.pid !== e.pointerId) return;
      const { moved, i, move, vec, hit } = drag;
      drag = null;
      if (moved) {
        if (move) s.selected = i;
        log(
          move ? t("移动组织", "Move tissue") : t("平移", "Pan"),
          s.stage,
          undefined,
          { i, vec: vec.slice() },
        );
      } else if (e.type === "pointerup") {
        if (s.tool === 4) {
          const q = point(e, svg),
            ratio = Math.min(4, s.zoom * 1.5) / s.zoom;
          s.pan = [
            (160 + s.pan[0] - q.x) * ratio,
            (160 + s.pan[1] - q.y) * ratio,
          ].map((v) => Math.max(-300, Math.min(300, v)));
          s.zoom *= ratio;
          log(tr(tools[4]), s.zoom, "×");
        } else if (i >= 0 || hit) {
          update(i);
          log(tr(tools[s.tool]), s.stage, undefined, { i });
        }
      }
      render();
    };
    el.querySelector("[data-sample]").onchange = (e) =>
      reset(e.target.value, s.mode);
    el.querySelector("[data-mode]").onchange = (e) =>
      reset(s.id, +e.target.value);
    el.querySelectorAll(".dlab button:not(.observe-start)").forEach(
      (b) =>
        (b.onclick = () => {
          const { tool, part, act } = b.dataset;
          if (tool != null) {
            s.tool = +tool;
            s.feedback = "";
          }
          if (part != null) {
            s.tool = 3;
            s.selected = +part;
            update(+part);
          }
          switch (act) {
            case "model-eye":
            case "model-stem":
              if (!grade) openModel(el, act.slice(6), ctx);
              return;
            case "scope":
              return go("scope", s.id);
            case "body":
              return go("body", m.body);
            case "reset":
              return reset(s.id, s.mode);
            case "left":
              s.angle = (s.angle + 345) % 360;
              break;
            case "right":
              s.angle = (s.angle + 15) % 360;
              break;
            case "minus":
              s.zoom = Math.max(0.5, s.zoom / 1.25);
              break;
            case "plus":
              s.zoom = Math.min(4, s.zoom * 1.25);
              break;
            case "home":
              s.pan = [0, 0];
              s.zoom = 1;
              s.angle = 0;
              break;
            case "hide":
              s.hide = !s.hide;
              break;
            case "detach":
              s.offset[s.selected] = [112, 35];
              break;
            case "restore":
              s.offset[s.selected] = [0, 0];
              break;
          }
          log(b.textContent, s.stage, undefined, {
            angle: s.angle,
            zoom: s.zoom,
            index: s.selected,
          });
          render();
        }),
    );
  }
  function tick() {
    if (s.mode !== 3 || s.done) return;
    const remain = Math.ceil(90 - (now() - s.started));
    if (remain <= 0) {
      update(-1);
      drag = null;
      render();
      return;
    }
    const timer = el.querySelector("[data-time]");
    if (timer) timer.textContent = " · " + remain + " s";
  }
  render();
  tick();
  const h = setInterval(tick, 200);
  return () => clearInterval(h);
}

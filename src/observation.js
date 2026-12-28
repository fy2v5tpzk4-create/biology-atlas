import { esc, download } from "./report.js";
import { distance } from "./scope.js";
import {
  images,
  findImage,
  span,
  project,
  notebook,
  validBook,
  answer,
  answered,
  blankTarget,
  blankLesson,
  validLesson,
  readyLesson,
  worksheet,
  parseSheet,
  demo,
} from "./observationModel.js";
import {
  scene,
  caption,
  warning,
  markText,
  transform,
  overlay,
  sketch,
  sketchPaths,
  indexList,
  reportHTML,
} from "./observationArt.js";

const prefix = "bio-atlas-observation-v1:";
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(prefix + k));
  } catch {
    return null;
  }
};
const sum = (values) => values.reduce((a, b) => a + b, 0);
const pressed = (flag) => ' aria-pressed="' + !!flag + '"';
const options = (items, value) =>
  items
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${k === value ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const pick = (id, items, value, label) =>
  `<select id="ob-${id}" aria-label="${label}">${options(items, value)}</select>`;
const btn = (act, text, flag, disabled = false) =>
  `<button type="button" data-ob="${act}"${flag === undefined ? "" : pressed(flag)} ${disabled ? "disabled" : ""}>${text}</button>`;
const input = (key, label, value, multi = false, limit = 1500) =>
  `<label>${label}${multi ? `<textarea data-entry="${key}" rows="2" maxlength="${limit}">${esc(value)}</textarea>` : `<input data-entry="${key}" maxlength="${limit}" value="${esc(value)}">`}</label>`;
const coords = (svg, event) => {
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    svg.getScreenCTM().inverse(),
  );
  return { x: p.x, y: p.y };
};
const patterns = ["slide/onion", "slide/cheek"];
export function openObservation(panel, lang, source, live) {
  const t = (zh, en) => (lang === "zh" ? zh : en);
  const $ = (sel) => panel.querySelector(sel);
  const name = (image) => t(image.item.zh, image.item.en);
  const localized = (pair) => t(...pair.split("|"));
  const sourceImage = findImage(source);
  let role = "free",
    image,
    b,
    task,
    sheet,
    storageKey,
    tool = "pan",
    target = 0,
    pending = null,
    label = "",
    example = false;
  const isTeacher = () => role === "teacher";
  const isStudent = () => role === "student";
  const message = (s) => {
    $("#ob-msg").textContent = s;
  };
  let failed = false;
  function write(k, data) {
    try {
      localStorage.setItem(prefix + k, JSON.stringify(data));
    } catch {
      failed = true;
    }
  }
  function save() {
    if (example) return;
    if (isTeacher()) {
      task.view = b.views[0];
      write(storageKey, task);
    } else write(storageKey, b);
    const status = $("#ob-saved");
    if (status)
      status.textContent = failed
        ? t("未能保存，请导出", "Storage failed. Export now.")
        : t("已在本机保存", "Saved locally");
  }
  function free(key, useDemo = false) {
    role = "free";
    example = useDemo;
    sheet = task = null;
    image = findImage(key) || sourceImage;
    storageKey = "notes/" + image.key;
    const old = read(storageKey);
    b = example
      ? demo(key, t)
      : validBook(old, image)
        ? old
        : notebook(image, image.key === source ? live : null);
    if (!example) write("recent/" + source, image.key);
    resetTools();
  }
  function teacher(key) {
    role = "teacher";

    example = false;
    sheet = null;
    image = findImage(key);
    storageKey = "teacher/" + key;
    const old = read(storageKey);
    task = validLesson(old) && old.image === key ? old : blankLesson(image);
    b = notebook(image);
    b.views[0] = task.view;
    target = 0;
    resetTools();
  }
  function syncTeacher() {
    b.marks = task.targets
      .filter((r) => r.arrow)
      .map((r) => ({
        ...r.arrow,
        type: "arrow",
        label: task.targets.indexOf(r) + 1 + ". " + r.name,
      }));
  }
  function student(s) {
    role = "student";
    example = false;
    task = null;
    sheet = s;
    image = images[s.image];
    storageKey = "response/" + JSON.stringify(s);
    const old = read(storageKey);
    if (validBook(old, image, s.points.length)) b = old;
    else {
      b = notebook(image);
      b.views[0] = { ...s.view };
      b.views[1].x = b.views[2].x = s.view.x;
      b.views[1].y = b.views[2].y = s.view.y;
      b.answers = s.points.map(() => answer());
    }
    write("sheet", s);
    resetTools();
  }
  function resetTools() {
    tool = "pan";
    pending = null;
    label = "";
    if (isTeacher()) syncTeacher();
    render();
    save();
  }
  function storedSheet() {
    try {
      return parseSheet(JSON.stringify(read("sheet")));
    } catch {
      return null;
    }
  }
  function pickImage() {
    const group = (cal, label) =>
      `<optgroup label="${label}">${options(
        images.filter((i) => i.calibrated === cal).map((i) => [i.key, name(i)]),
        image.key,
      )}</optgroup>`;
    return `<select id="ob-image" aria-label="${t("选择图像", "Choose image")}">${group(true, t("切片 · 模型标定", "Slides · model scale"))}${group(false, t("解剖示意 · 无标定", "Diagrams · uncalibrated"))}</select>`;
  }
  function pane(i) {
    const v = b.views[i];
    const choices = [
      [4, 10, 40, 100],
      [4, 10],
      [40, 100],
    ][i];
    return `<div class="ob-pane">
 <div class="ob-flex"><b>${image.calibrated ? [t("视野", "Field"), t("低倍", "Low"), t("高倍", "High")][i] : t("二维剖面", "2D section")}</b>
 ${
   image.calibrated
     ? pick(
         "obj" + i,
         choices.map((o) => [o, o + "×"]),
         v.objective,
         t("物镜", "Objective"),
       )
     : ""
 }
 ${pick(
   "zoom" + i,
   [1, 1.5, 2, 3, 4].map((z) => [z, z * 100 + "%"]),
   v.zoom,
   t("画面缩放", "Display zoom"),
 )}
 ${btn("center" + i, t("居中", "Centre"))}</div>
 ${scene(image, v, b.marks, b.unit, i)}
 <small>${caption(image, v, i, t)}</small></div>`;
  }
  function teacherFields() {
    const r = task.targets[target];
    return `<h3>${t("课堂任务", "Class task")}</h3>
 ${input("prompt", t("公开题干 · 请勿填写答案", "Public prompt · omit answers"), task.prompt, true, 500)}
 <label class="ob-check"><input type="checkbox" id="ob-hide" ${task.hide ? "checked" : ""}>${t("隐藏样本名和图中标签", "Hide image name and labels")}</label>
 <div class="ob-private"><b>${t("仅教师可见", "Teacher only")}</b>
 <p>${t("选中目标后，在图上点按结构添加参考箭头。按目标逐项给分。", "Select each target and tap the structure to place a reference arrow. Grade each item separately.")}</p>
 <div class="ob-flex">${pick(
   "target",
   task.targets.map((x, i) => [
     i,
     i + 1 + ". " + (x.name || t("结构", "Structure")) + (x.arrow ? " ✓" : ""),
   ]),
   target,
   t("目标", "Target"),
 )}
 ${btn("add", t("添加", "Add"), undefined, task.targets.length >= 10)}${btn("remove", t("移除", "Remove"), undefined, task.targets.length === 1)}</div>
 ${!image.calibrated ? pick("part", [["", t("从剖面选取名称…", "Choose a part…")], ...image.item.parts.map((p, i) => [i, localized(p.name)])], "", t("部件", "Part")) : ""}
 ${input("name", t("要辨认的结构", "Target structure"), r.name, false, 80)}
 ${input("criterion", t("参考答案与给分点", "Reference answer and criteria"), r.criterion, true, 500)}
 <label>${t("分值", "Points")} <input type="number" id="ob-points" min="1" max="100" step="1" value="${r.points}"></label>
 ${btn("reference", r.arrow ? t("重标当前结构", "Replace target arrow") : t("标注当前结构", "Mark target"), tool === "target")}
 <strong id="ob-total"></strong></div>
 <p>${t("学生任务只含图像编号、视野、题干、标签开关与分值。请把 JSON 发给学生，参考页留给教师。", "Share only the task JSON. It contains the image index, view, prompt, visibility and points. Keep the reference page private.")}</p>
 <div class="ob-stack">${btn("send", t("导出学生任务 · JSON", "Download task · JSON"))}${btn("preview", t("进入学生版", "Open student version"))}${btn("key", t("导出教师参考 · HTML", "Teacher key · HTML"))}</div>`;
  }
  function responseFields() {
    return `<h3>${t("课堂作答", "Class response")} · ${sum(sheet.points)} ${t("分", "pts")}</h3>
 <p class="ob-prompt">${esc(sheet.prompt || t("标出可辨结构并写出理由。", "Mark visible structures and justify your answers."))}</p>
 ${b.answers
   .map(
     (
       a,
       i,
     ) => `<fieldset><legend>${t("结构", "Structure")} ${i + 1} · ${sheet.points[i]} ${t("分", "pts")}</legend>
 <label class="ob-check"><input type="checkbox" data-unsure="${i}" ${a.unknown ? "checked" : ""}>${t("证据不足", "Insufficient evidence")}</label>
 ${a.unknown ? "" : input("answer" + i, t("我的判断", "Identification"), a.text)}
 ${input("reason" + i, a.unknown ? t("看不清的原因（必填）", "Limitation (required)") : t("可见依据（必填）", "Evidence (required)"), a.reason, true)}</fieldset>`,
   )
   .join("")}`;
  }
  function notes() {
    return `${isStudent() ? responseFields() : ""}
 <h3>${t("观察记录", "Observation record")}</h3>
 ${input("title", t("标题", "Title"), b.title, false, 120)}
 ${input("notes", t("观察笔记", "Notes"), b.notes, true)}
 <div class="ob-flex"><h3>${t("手绘观察图", "Observation sketch")}</h3>${btn("undoPen", t("撤一笔", "Undo stroke"))}${btn("clearPen", t("清空", "Clear"))}</div>
 ${sketch(b.strokes)}
 ${input("labels", t("标签", "Labels"), b.labels)}
 ${image.calibrated ? input("scale", t("手绘比例尺 · 注明长度和单位", "Sketch scale · include unit"), b.scale) : `<p>${warning(t)}</p>`}
 ${input("evidence", t("图中证据", "Visual evidence"), b.evidence, true)}
 <p>${t("无标注版保留笔记、手绘原图与比例尺，去掉箭头、测量线和标签文字。", "Clean copies retain notes, sketch strokes and scale, omitting arrows, measurements and label fields.")}</p>`;
  }
  function render() {
    pending = null;
    const teach = isTeacher(),
      studentMode = isStudent(),
      cal = image.calibrated;
    panel.innerHTML = `<header class="ob-head ob-flex"><strong>${t("显微观察与课堂标注", "Observation & annotation")}</strong>
 <div class="ob-flex">${btn("free", t("观察本", "Notebook"), !teach && !studentMode)}${btn("open", t("导入任务", "Open task"))}
 ${storedSheet() ? btn("continue", t("学生作答", "Student work"), studentMode) : ""}
 ${studentMode ? "" : btn("teacher", t("教师备课", "Teacher"), teach)}</div>
 <input id="ob-file" type="file" accept=".json" hidden>
 <span id="ob-saved"></span>${btn("lang", t("English", "中文"))}${btn("exit", t("关闭", "Close"))}</header>
 <div class="ob-layout"><main class="ob-main">
 <div class="ob-flex ob-source"><small>${t("教学模拟","Simulation")}</small>${studentMode ? `<b>${sheet.hide ? t("课堂图像", "Class image") : name(image)}</b>` : pickImage()}
 ${!teach && !studentMode ? patterns.map((id, i) => btn("demo" + i, name(findImage(id)) + t("示范", " demo"), example && image.key === id)).join("") : ""}
 ${example ? btn("endDemo", t("返回我的记录", "My work")) : ""}
 ${!teach && cal ? btn("compare", t("低倍 / 高倍对照", "Low / high"), b.compare) : ""}
 ${b.compare ? btn("align", t("高倍对准低倍中心", "Align high to low")) : ""}
 </div>
 ${(studentMode && !sheet.hide) || (teach && !task.hide) ? `<div class="ob-guide">${esc(cal ? t(image.item.cn, image.item.note) : image.item.parts.map((p) => localized(p.name)).join(" · "))}</div>` : ""}
 <div class="ob-stage ${b.compare ? "ob-pair" : ""}">${indexList(b).map(pane).join("")}</div>
 <div class="ob-tools ob-flex">${btn("pan", t("移动", "Pan"), tool === "pan")}
 ${!teach ? btn("ruler", t("测量尺", "Ruler"), tool === "ruler", !cal) + btn("arrow", t("标注箭头", "Arrow"), tool === "arrow") + btn("undoMark", t("撤销标记", "Undo mark")) : btn("reference", t("参考箭头", "Key arrow"), tool === "target")}
 ${
   cal
     ? pick(
         "unit",
         [
           ["µm", "µm"],
           ["mm", "mm"],
         ],
         b.unit,
         t("长度单位", "Unit"),
       )
     : ""
 }
 ${tool === "arrow" ? input("label", t("箭头标签", "Arrow label"), label, false, 80) : ""}</div>
 <small id="ob-help"></small>
 <div id="ob-marks" class="ob-flex"></div>
 <small>${cal ? t("教学模型标定 · 目镜 10× · 视场数 18 mm · % 为画面缩放", "Model calibration · ocular 10× · FN 18 mm · % is display zoom") : warning(t)}</small>
 ${!studentMode && !teach && !example && live && image.key === source && live.slide && live.cover ? btn("live", t("载入显微镜当前视野和测量", "Use microscope field and ruler")) : ""}
 </main><aside class="ob-side"><div class="ob-scroll">${teach ? teacherFields() : notes()}</div>
 ${teach ? "" : `<footer class="ob-flex">${btn("export", t("导出带标注", "Export marked"))}${btn("clean", t("导出无标注", "Export clean"))}</footer>`}
 </aside></div><div id="ob-msg" role="status"></div>`;
    panel.lang = lang;
    panel.setAttribute(
      "aria-label",
      t("显微观察与课堂标注", "Observation & annotation"),
    );
    bind();
    legend();
    $("#ob-saved").textContent = example
      ? t("示范 · 改动不保存", "Demo · temporary")
      : failed
        ? t("保存失败", "Save failed")
        : t("已在本机保存", "Saved locally");
  }
  function legend() {
    $("#ob-marks").innerHTML = b.marks
      .map(
        (m, i) =>
          `<span class="ob-tag">${i + 1}　${esc(markText(image, m, b.unit))}</span>`,
      )
      .join("");
    $("#ob-help").textContent = pending
      ? t("再点同一视野的终点", "Tap the end in the same view")
      : tool === "pan"
        ? t(
            "拖动平移，每个视野可单独调节。",
            "Drag to pan each field independently.",
          )
        : tool === "ruler"
          ? t(
              "拖线或点两个端点，换倍后读数保持不变。",
              "Drag or tap two endpoints. Length stays fixed across powers.",
            )
          : tool === "target"
            ? t(
                "点按目标，箭头只在教师页显示。",
                "Tap a target. Arrows stay on the teacher page.",
              )
            : t(
                "拖向结构，或先点起点再点箭头尖端。",
                "Drag toward a structure or tap the start and then the tip.",
              );
    if (isTeacher())
      $("#ob-total").textContent =
        t("总分 ", "Total ") + sum(task.targets.map((r) => r.points));
  }
  function repaint(marks = b.marks) {
    for (const i of indexList(b)) {
      const svg = $('[data-pane="' + i + '"]');
      svg
        .querySelector(".ob-tissue")
        .setAttribute("transform", transform(image, b.views[i]));
      svg.querySelector(".ob-ink").innerHTML = overlay(
        image,
        b.views[i],
        marks,
        b.unit,
      );
    }
  }

  function drawOn(svg, i) {
    let drag;
    const v = b.views[i];
    const point = (e) => project(image, v, coords(svg, e), true);
    const mark = (end) => ({
      type: tool === "ruler" ? "ruler" : "arrow",
      a: drag.a,
      b: end,
      label: label.trim() || t("结构", "Structure"),
    });
    const inside = (p) => [p.x, p.y].every((n) => n >= 0 && n <= 600);
    svg.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      e.preventDefault();
      message("");
      const a = point(e);
      if (tool === "target") {
        const k = span(image, v) / 600;
        const { x, y } = coords(svg, e);
        task.targets[target].arrow = {
          a: {
            x: a.x + (x > 300 ? -95 : 95) * k,
            y: a.y + (y > 300 ? -70 : 70) * k,
          },
          b: a,
        };
        syncTeacher();
        save();
        repaint();
        legend();
        $("#ob-target").selectedOptions[0].textContent =
          target + 1 + ". " + task.targets[target].name + " ✓";
        return;
      }
      if (tool !== "pan" && b.marks.length >= 100)
        return message(t("请先撤销部分标记", "Undo a mark first"));
      const next = pending?.i === i;
      drag = {
        id: e.pointerId,
        a: next ? pending.a : a,
        start: coords(svg, e),
        x: v.x,
        y: v.y,
        second: next,
      };
      pending = null;
      svg.setPointerCapture(e.pointerId);
    };
    svg.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const p = coords(svg, e);
      if (tool === "pan") {
        const k = span(image, v) / 600;
        const max =
          (image.calibrated ? image.item.width : 320) + span(image, v) / 2;
        for (const axis of ["x", "y"])
          v[axis] = Math.max(
            -max,
            Math.min(max, drag[axis] + (drag.start[axis] - p[axis]) * k),
          );
        repaint();
      } else if (inside(p)) repaint([...b.marks, mark(point(e))]);
    };
    svg.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      if (tool !== "pan") {
        const p = coords(svg, e),
          end = point(e);
        if (inside(p)) {
          if (!drag.second && distance(p, drag.start) < 4) {
            pending = { i, a: drag.a };
          } else if (distance(drag.a, end) > 1e-6) b.marks.push(mark(end));
        }
      }
      drag = null;
      save();
      repaint();
      legend();
      if (pending) {
        const p = project(image, v, pending.a);
        svg
          .querySelector(".ob-ink")
          .insertAdjacentHTML(
            "beforeend",
            `<circle cx="${p.x}" cy="${p.y}" r="8" fill="#0b776a" stroke="white" stroke-width="2"/>`,
          );
      }
    };
    svg.onpointercancel = svg.onlostpointercapture = (e) => {
      if (drag?.id === e.pointerId) {
        drag = null;
        repaint();
        legend();
      }
    };
  }
  function pen() {
    const svg = $(".ob-paper");
    let id, line;
    function draw(e) {
      const p = coords(svg, e);
      if (p.x < 0 || p.y < 0 || p.x > 600 || p.y > 360 || line.length >= 2500)
        return;
      if (!line.length || distance(line.at(-1), p) > 1)
        line.push({ x: Math.round(p.x), y: Math.round(p.y) });
      svg.lastElementChild.setAttribute(
        "d",
        "M" + line.map((p) => p.x + " " + p.y).join(" L") + "l.1 .1",
      );
    }
    svg.onpointerdown = (e) => {
      if (id !== undefined || e.button !== 0) return;
      if (b.strokes.length >= 150)
        return message(
          t("已达 150 笔，请撤销或导出", "150 strokes. Undo or export."),
        );
      e.preventDefault();
      id = e.pointerId;
      line = [];
      svg.setPointerCapture(id);
      svg.insertAdjacentHTML("beforeend", "<path/>");
      draw(e);
    };
    svg.onpointermove = (e) => {
      if (id === e.pointerId) draw(e);
    };
    svg.onpointercancel =
      svg.onlostpointercapture =
      svg.onpointerup =
        (e) => {
          if (id !== e.pointerId) return;
          if (e.type === "pointerup") draw(e);
          if (line.length) b.strokes.push(line);
          id = undefined;
          save();
        };
  }
  function transfer(action) {
    if (!readyLesson(task)) {
      message(
        t(
          "请为每项目标填写结构、给分点，并在图上放置参考箭头。",
          "Add a structure, scoring criteria and a reference arrow for each target.",
        ),
      );
      return;
    }
    if (action === "preview") return student(worksheet(task));
    if (action === "send")
      download(
        "atlas-task.json",
        JSON.stringify(worksheet(task)),
        "application/json",
      );
    else
      download(
        "atlas-teacher-key.html",
        reportHTML(image, b, t, true, null, task),
        "text/html",
      );
  }
  function act(action) {
    message("");
    if (action === "exit") return panel.close();
    if (action === "open") return $("#ob-file").click();
    if (action === "teacher") return teacher(image.key);

    if (action === "free") return free(read("recent/" + source));
    if (action === "continue") return student(storedSheet());
    if (action === "endDemo") return free(image.key);
    if (action.startsWith("demo")) return free(patterns[+action.at(-1)], true);
    if (["preview", "send", "key"].includes(action)) return transfer(action);
    if (action === "export" || action === "clean") {
      if (isStudent() && !answered(b))
        return message(
          t(
            "请逐项填写判断或选择证据不足，并写明理由。",
            "Identify each target or choose insufficient evidence and give a reason.",
          ),
        );
      download(
        "atlas-" +
          (isStudent() ? "response" : "observation") +
          "-" +
          action +
          ".html",
        reportHTML(image, b, t, action === "export", sheet),
        "text/html",
      );
      return;
    }
    if (action === "lang") lang = t("en", "zh");
    if (action === "live") {
      const current = notebook(image, live);
      b.views = current.views;
      b.compare = false;
      if (
        current.marks.length &&
        b.marks.length < 100 &&
        !b.marks.some(
          (m) =>
            m.type === "ruler" &&
            distance(m.a, live.a) === 0 &&
            distance(m.b, live.b) === 0,
        )
      )
        b.marks.push(...current.marks);
    }
    if (action === "compare") {
      if (!image.calibrated) return;
      b.compare = !b.compare;
    }
    if (action === "align")
      Object.assign(b.views[2], { x: b.views[1].x, y: b.views[1].y });
    if (["pan", "arrow", "ruler", "reference"].includes(action)) {
      if (action === "ruler" && !image.calibrated) return;
      tool = action === "reference" ? "target" : action;
    }
    if (action.startsWith("center"))
      Object.assign(b.views[+action.at(-1)], { x: 0, y: 0 });
    if (action === "undoMark") {
      if (!pending) b.marks.pop();
      pending = null;
      repaint();
      legend();
      save();
      return;
    }
    if (action === "undoPen" || action === "clearPen") {
      if (action === "undoPen") b.strokes.pop();
      else b.strokes = [];
      $(".ob-paper").innerHTML = sketchPaths(b.strokes);
      save();
      return;
    }
    if (action === "add") {
      task.targets.push(blankTarget());
      target = task.targets.length - 1;
      tool = "target";
    }
    if (action === "remove") {
      task.targets.splice(target, 1);
      target = 0;
    }
    if (isTeacher()) syncTeacher();
    const scroll = $(".ob-scroll").scrollTop,
      top = $(".ob-layout").scrollTop;
    save();
    render();
    $(".ob-scroll").scrollTop = scroll;
    $(".ob-layout").scrollTop = top;
  }
  function bind() {
    panel
      .querySelectorAll("[data-ob]")
      .forEach((button) => (button.onclick = () => act(button.dataset.ob)));
    $("#ob-file").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = "";
      try {
        if (file.size > 10000) throw Error();
        const data = parseSheet(await file.text());
        if (panel.open && panel.classList.contains("observation"))
          student(data);
      } catch {
        message(
          t(
            "任务文件无效，请使用教师导出的学生 JSON。",
            "Invalid file. Choose a student task JSON.",
          ),
        );
      }
    };
    if ($("#ob-image"))
      $("#ob-image").onchange = (e) =>
        isTeacher() ? teacher(e.target.value) : free(e.target.value);
    if ($("#ob-unit"))
      $("#ob-unit").onchange = (e) => {
        b.unit = e.target.value;
        repaint();
        legend();
        save();
      };
    for (const i of indexList(b)) {
      const v = b.views[i];
      for (const key of ["obj", "zoom"]) {
        const sel = $("#ob-" + key + i);
        if (!sel) continue;
        sel.onchange = () => {
          v[key === "obj" ? "objective" : "zoom"] = Number(sel.value);
          pending = null;
          repaint();
          legend();
          save();
          $('[data-pane="' + i + '"]').nextElementSibling.textContent = caption(
            image,
            v,
            i,
            t,
          );
        };
      }
      drawOn($('[data-pane="' + i + '"]'), i);
    }
    panel.querySelectorAll("[data-entry]").forEach(
      (el) =>
        (el.oninput = () => {
          const key = el.dataset.entry,
            value = el.value;
          if (key === "label") {
            label = value;
            return;
          }
          if (isTeacher()) {
            if (key === "prompt") task.prompt = value;
            else task.targets[target][key] = value;
            if (key === "name") {
              $("#ob-target").selectedOptions[0].textContent =
                target +
                1 +
                ". " +
                value +
                (task.targets[target].arrow ? " ✓" : "");
              syncTeacher();
              legend();
            }
          } else if (key.startsWith("answer") || key.startsWith("reason"))
            b.answers[Number(key.slice(6))][
              key.startsWith("answer") ? "text" : "reason"
            ] = value;
          else b[key] = value;
          save();
        }),
    );
    if (!isTeacher()) {
      pen();
      panel.querySelectorAll("[data-unsure]").forEach(
        (el) =>
          (el.onchange = () => {
            b.answers[+el.dataset.unsure].unknown = el.checked;
            const y = $(".ob-scroll").scrollTop;
            save();
            render();
            $(".ob-scroll").scrollTop = y;
          }),
      );
      return;
    }
    $("#ob-hide").onchange = (e) => {
      task.hide = e.target.checked;
      save();
      render();
    };
    $("#ob-target").onchange = (e) => {
      target = +e.target.value;
      tool = "target";
      render();
    };
    $("#ob-points").onchange = (e) => {
      const r = task.targets[target];
      if (e.target.value && e.target.validity.valid) r.points = +e.target.value;
      e.target.value = r.points;
      save();
      legend();
    };
    if ($("#ob-part"))
      $("#ob-part").onchange = (e) => {
        if (!e.target.value) return;
        const part = image.item.parts[+e.target.value],
          r = task.targets[target];
        r.name = localized(part.name);
        r.criterion = localized(part.fn);
        syncTeacher();
        save();
        render();
      };
  }
  panel.classList.add("observation");
  panel.addEventListener(
    "close",
    () => {
      panel.classList.remove("observation");
      panel.removeAttribute("lang");
      panel.removeAttribute("aria-label");
      panel.replaceChildren();
    },
    { once: true },
  );
  panel.showModal();
  free(read("recent/" + source));
}

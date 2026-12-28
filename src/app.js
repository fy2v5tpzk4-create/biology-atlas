import { openObservation } from "./observation.js";
import { version as releaseVersion } from "../package.json";
import { openBlind } from "./blind.js";
import { openTutorial } from "./tutorial.js";
import { scene } from "./replay.js";
import {
  Dna,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Microscope,
  HeartPulse,
  Trees,
  Scissors,
  Trophy,
  NotebookPen,
  ChartSpline,
  Save,
  Undo2,
  Pause,
  Play,
  StepForward,
  RotateCcw,
  Settings,
  Languages,
  X,
  createElement,
} from "lucide";
import { clock, modes, storageEngine, fresh, migrate } from "./core.js";
import { download, esc, report } from "./report.js";
import * as bench from "./bench.js";
import * as learn from "./learn.js";
import * as scope from "./scope.js";
import * as body from "./body.js";
import * as eco from "./eco.js";
import * as dissect from "./dissect.js";
import * as challenge from "./challenge.js";
const modules = { bench, learn, scope, body, eco, dissect, challenge };
const $ = (id) => document.getElementById(id);
const bar = $("bar"),
  tabs = $("tabs"),
  panel = $("panel"),
  lab = $("lab");
let s = fresh(),
  store,
  blocked = false,
  cleanup,
  timer,
  history = [],
  last = performance.now(),
  saving = false;
const sim = clock(() => s);
const t = (zh, en) => (s.lang === "zh" ? zh : en);
function notify(msg) {
  $("toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 3400);
}
function warn() {
  blocked = true;
  notify(
    t(
      "自动保存已停止。请另存副本，避免丢失进度。",
      "Autosave stopped. Save a copy to keep progress.",
    ),
  );
  if ($("save")) $("save").style.background = "#a44024";
}
try {
  store = storageEngine(localStorage);
  s = store.read();
  if (store.recovered) notify(t("已从备份恢复", "Recovered from backup"));
} catch {
  warn();
}
async function persist() {
  if (blocked || saving || panel.matches(".tutorial, .blind")) return;
  saving = true;
  try {
    const write = () => {
      if (panel.matches(".tutorial, .blind")) return;
      if (store.save(s) === "conflict") warn();
    };
    if (navigator.locks) await navigator.locks.request("bio-atlas-save", write);
    else write();
  } catch {
    warn();
  } finally {
    saving = false;
  }
}
window.addEventListener("storage", (e) => {
  if (e.key === "bio-atlas-v2" || e.key === null) warn();
});
document.addEventListener("visibilitychange", () => {
  last = performance.now();
  if (document.hidden) persist();
});
window.addEventListener("pagehide", () => {
  try {
    if (!blocked && !panel.matches(".tutorial, .blind")) store.save(s);
  } catch {
    warn();
  }
});
setInterval(persist, 3000);
function checkpoint() {
  const snap = JSON.stringify(s);
  if (snap !== history.at(-1)) history.push(snap);
  if (history.length > 25) history.shift();
  $("undo").disabled = false;
}
function record(label, value, unit = "", details = {}) {
  if (!Number.isFinite(value)) throw TypeError("Measurement must be finite");
  s.records.push({
    ...(s.mode === "bench"
      ? { scene: JSON.parse(JSON.stringify(scene(s.modules.bench))) }
      : {}),
    time: +s.seconds.toFixed(4),
    mode: s.mode,
    label: String(label),
    value,
    unit: String(unit),
    error: s.uncertainty,
    details: JSON.parse(JSON.stringify(details)),
  });
  $("records").title = t("记录", "Records") + " · " + s.records.length;
}
function button(parent, id, icon, label, fn, show = true) {
  const b = document.createElement("button");
  b.id = id;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.className = "tool";
  b.append(createElement(icon));
  if (show) {
    const span = document.createElement("span");
    span.textContent = label;
    b.append(span);
  }
  b.onclick = fn;
  parent.append(b);
  return b;
}
function modal(title) {
  panel.innerHTML = '<div class="line"><h2>' + esc(title) + "</h2></div>";
  button(
    panel.firstChild,
    "closePanel",
    X,
    t("关闭", "Close"),
    () => panel.close(),
    false,
  );
  panel.showModal();
}
function files() {
  modal(t("实验存档", "Lab saves"));
  panel.insertAdjacentHTML(
    "beforeend",
    `<p>${blocked ? t("其他标签页已写入或存储不可用。请先另存，再重新载入。", "Another tab wrote data or storage is unavailable. Save a copy and reload.") : t("自动保存每 3 秒运行一次。独立存档保留全部模式和记录。", "Autosave runs every 3 seconds. Snapshots include every mode and record.")}</p><div class="line"><input id="filename" maxlength="70" value="${new Date().toLocaleString()}"><button id="snapshotSave">${t("新建存档", "New snapshot")}</button><button id="backup">${t("下载备份", "Download backup")}</button><label>${t("恢复备份", "Restore backup")} <input type="file" id="restoreFile" accept=".json"></label></div><div id="slots"></div>`,
  );
  const restore = (json) => {
    try {
      const next = migrate(json);
      const original = s;
      checkpoint();
      panel.close();
      try {
        switchState(next);
      } catch (err) {
        switchState(original);
        throw err;
      }
    } catch {
      notify(t("存档无效", "Invalid save"));
    }
  };
  $("backup").onclick = () =>
    download("biology-atlas.json", JSON.stringify(s), "application/json");
  $("restoreFile").onchange = async (e) => {
    if (e.target.files[0]) restore(await e.target.files[0].text());
  };
  $("snapshotSave").onclick = () => {
    try {
      localStorage.setItem(
        "atlas-slot-" + Date.now(),
        JSON.stringify({ name: $("filename").value, data: s }),
      );
      list();
    } catch {
      alert(t("无法保存，请下载备份", "Storage unavailable. Download backup."));
    }
  };
  function list() {
    const slots = $("slots");
    slots.replaceChildren();
    try {
      for (const k of Object.keys(localStorage)
        .filter((k) => k.startsWith("atlas-slot-"))
        .sort()
        .reverse()) {
        const item = JSON.parse(localStorage.getItem(k)),
          row = document.createElement("div");
        row.className = "line";
        row.append(
          document.createTextNode(
            item.name +
              " · " +
              item.data.mode +
              " · " +
              item.data.records.length,
          ),
        );
        button(row, "load" + k, Play, t("载入", "Load"), () =>
          restore(JSON.stringify(item.data)),
        );
        button(row, "del" + k, X, t("删除", "Delete"), () => {
          if (confirm(t("删除该存档？", "Delete this save?"))) {
            localStorage.removeItem(k);
            list();
          }
        });
        slots.append(row);
      }
    } catch {
      slots.textContent = t("无法读取本地存档", "Cannot read local saves");
    }
  }
  list();
}
function settings() {
  modal(t("设置", "Settings"));
  panel.insertAdjacentHTML(
    "beforeend",
    `<p>Biology Atlas ${releaseVersion} · ${t("原创代码采用 MIT 许可证", "Original code under MIT")}</p><p>${location.protocol === "file:" ? t("独立离线文件", "Standalone offline file") : document.documentElement.dataset.offline === "ready" ? t("离线缓存就绪", "Offline cache ready") : t("尚未确认离线缓存", "Offline cache unconfirmed")}</p><label>${t("后续记录的绝对误差棒（当前测量单位）", "Absolute error bars for future records (measurement units)")} ± <input id="errorBar" type="number" min="0" step="any" value="${esc(s.uncertainty)}"></label><p>${t("这是手动指定的测量不确定度，切换单位时请重新设置。曲线横轴为模拟秒，橙色虚线为最小二乘拟合。仅当前模式运行，打开面板或切换到后台时暂停模拟。", "Uncertainty is user supplied. Reset when changing units. Time is in simulation seconds. Orange dashes show least squares fit. Only the active mode runs. Panels and hidden tabs suspend the simulation.")}</p><p>${t("仅限虚拟教学。人体示意不能用于诊断。考核为自主练习。", "Virtual education only. Human models are unsuitable for diagnosis. Assessments are independent practice.")}</p>`,
  );
  $("errorBar").onchange = (e) => {
    if (e.target.validity.valid) s.uncertainty = Number(e.target.value);
  };
}
function blindPractice(language = s.lang) {
  openBlind(panel, language, () => {
    last = performance.now();
  });
}
function toolbar() {
  document.documentElement.lang = s.lang;
  bar.innerHTML = "<strong><span>Biology Atlas</span></strong>";
  bar.firstChild.prepend(createElement(Dna));
  button(bar, "tutorial", BookOpen, t("新手教程", "Tutorials"), () => {
    if (lab.querySelector("[data-racing]"))
      return notify(
        t(
          "比赛计时中，请在本轮结束后打开教程。",
          "A race is running. Open tutorials after this round.",
        ),
      );
    openTutorial(
      panel,
      s.lang,
      () => {
        last = performance.now();
      },
      blindPractice,
    );
  });
  button(bar, "records", NotebookPen, t("记录", "Records"), () => {
    modal(t("实验记录", "Lab records"));
    report(panel, s, t, false);
  });
  button(bar, "analysis", ChartSpline, t("分析", "Analysis"), () => {
    modal(t("数据分析", "Analysis"));
    report(panel, s, t, true);
  });
  button(bar, "save", Save, t("保存", "Save"), files);
  if (blocked) $("save").style.background = "#a44024";
  button(
    bar,
    "undo",
    Undo2,
    t("撤销", "Undo"),
    () => {
      if (history.length) switchState(migrate(history.pop()));
    },
    false,
  ).disabled = !history.length;
  bar.append(document.createElement("time"));
  button(
    bar,
    "play",
    s.paused ? Play : Pause,
    s.paused ? t("运行", "Run") : t("暂停", "Pause"),
    () => {
      s.paused = !s.paused;
      toolbar();
    },
    false,
  );
  button(
    bar,
    "step",
    StepForward,
    t("单步 1 秒", "Step 1 s"),
    () => {
      s.paused = true;
      sim.step(1);
      toolbar();
    },
    false,
  );
  bar.insertAdjacentHTML(
    "beforeend",
    '<select id="speed" aria-label="' +
      t("速度", "Speed") +
      '">' +
      [0.25, 0.5, 1, 2, 5, 10]
        .map(
          (n) =>
            '<option value="' +
            n +
            '" ' +
            (n === s.rate ? "selected" : "") +
            ">" +
            n +
            "×</option>",
        )
        .join("") +
      "</select>",
  );
  $("speed").onchange = (e) => (s.rate = Number(e.target.value));
  button(
    bar,
    "reset",
    RotateCcw,
    t("重置当前模式", "Reset mode"),
    () => {
      checkpoint();
      unmount();
      delete s.modules[s.mode];
      mount();
    },
    false,
  );
  button(
    bar,
    "lang",
    Languages,
    t("English", "中文"),
    () => {
      unmount();
      s.lang = t("en", "zh");
      mount();
    },
    false,
  );
  button(bar, "settings", Settings, t("设置", "Settings"), settings, false);
  tabs.replaceChildren();
  const labels = t(
    [
      "自由实验",
      "标准教学",
      "显微镜",
      "人体模拟",
      "生态沙盒",
      "虚拟解剖",
      "考核与挑战",
    ],
    [
      "Free lab",
      "Lessons",
      "Microscope",
      "Human body",
      "Ecology",
      "Dissection",
      "Challenges",
    ],
  );
  modes.forEach((m, i) =>
    button(
      tabs,
      "tab-" + m,
      [
        FlaskConical,
        GraduationCap,
        Microscope,
        HeartPulse,
        Trees,
        Scissors,
        Trophy,
      ][i],
      labels[i],
      () => go(m),
    ).setAttribute("aria-current", String(s.mode === m)),
  );
  updateTime();
}
function updateTime() {
  bar.querySelector("time").textContent = [
    Math.floor(s.seconds / 3600),
    Math.floor(s.seconds / 60) % 60,
    Math.floor(s.seconds) % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function unmount() {
  if (typeof cleanup === "function") cleanup();
  cleanup = null;
  sim.clear();
  lab.replaceChildren();
}
function switchState(next) {
  unmount();
  s = next;
  mount();
}
function go(mode, id) {
  if (!modes.includes(mode)) return;
  unmount();
  s.mode = mode;
  mount(id);
}
function mount(id) {
  toolbar();
  const el = document.createElement("div");
  el.style.height = "100%";
  lab.append(el);
  lab.scrollTop = 0;
  cleanup = modules[s.mode].mount(el, {
    t,
    state: (s.modules[s.mode] ??= {}),
    record,
    go,
    id,
    time: () => s.seconds,
    onTick: sim.onTick,
    checkpoint,
    observe: (image, live) => openObservation(panel, s.lang, image, live),
    blindPractice,
  });
  last = performance.now();
}
lab.addEventListener(
  "pointerdown",
  (e) => {
    if (
      !["bench", "challenge"].includes(s.mode) &&
      !e.target.closest("#blind-start, .observe-start, .atlas-model, [data-act^=model-]") &&
      e.target.closest("button,input,select,canvas,svg")
    )
      checkpoint();
  },
  true,
);
mount();
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (!document.hidden && !panel.open) {
    sim.tick(dt);
    updateTime();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener("beforeprint", () => {
  const doc = panel.querySelector("article");
  if (!doc || !panel.open) return;
  $("paper")?.remove();
  const paper = document.createElement("section");
  paper.id = "paper";
  paper.innerHTML = "<h1>Biology Atlas</h1>" + doc.innerHTML;
  document.body.append(paper);
});
addEventListener("afterprint", () => $("paper")?.remove());
if (location.protocol !== "file:" && navigator.serviceWorker) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      document.documentElement.dataset.offline = "ready";
    })
    .catch(() => {
      document.documentElement.dataset.offline = "unavailable";
    });
}

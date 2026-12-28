import { mysteryLab } from "./challengeNutrients.js";
import { cards, round, question, grade } from "./challengeDeck.js";
import { experiments } from "./learnModels.js";
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
export function assessment(e) {
  const a = e.x.initial,
    b = e.x.max,
    z = e.z.initial;
  const alt = z === e.z.min ? e.z.max : e.z.min;
  const x2 = a === b ? e.x.min : b;
  const value = e.predict(a, z),
    final = e.predict(x2, z);
  return {
    runs: [
      [a, z],
      [x2, z],
      [x2, alt],
      [a, alt],
    ],
    value,
    final,
    direction: Math.sign(final - value),
  };
}
export function mount(el, { t, state: s, record, go }) {
  const l = t(0, 1),
    tr = (str) => str.split("|")[l];
  const day = new Date().toISOString().slice(0, 10);
  let tab = "quiz",
    i = 0,
    lab = 0,
    result = null,
    run = null,
    order = "score",
    replay = null;
  let net = null,
    url = "http://127.0.0.1:8787",
    busy = false,
    error = "",
    last = 0,
    alive = true,
    epoch = 0;
  let pending = null;
  s.weight ??= 50;
  s.target ??= 100;
  s.history ??= [];
  s.done ??= {};
  s.labs ??= {};
  const b = (id, name, selected = false) =>
    '<button data-act="' +
    id +
    '" class="' +
    (selected ? "active" : "") +
    '">' +
    name +
    "</button>";
  const detective = mysteryLab(s, t, b, record);
  function quiz(q, reveal) {
    const c = cards[q.i];
    return (
      "<h2>" +
      c[l] +
      '</h2><div class="choices">' +
      q.choices
        .map((v, k) =>
          reveal != null
            ? "<span>" +
              (v === q.i ? "✓ " : k === reveal ? "✗ " : "") +
              cards[v][l + 2] +
              "</span>"
            : b("pick" + k, cards[v][2 + l]),
        )
        .join("") +
      "</div>"
    );
  }
  function practice() {
    const q = question(day, i);
    return (
      "<p>" +
      t("已掌握", "Mastered") +
      " " +
      Object.keys(s.done).length +
      '/100</p><select id="ch-index" aria-label="' +
      t("题目", "Question") +
      '">' +
      cards
        .map(
          (c, j) =>
            '<option value="' +
            j +
            '" ' +
            (i === j ? "selected" : "") +
            ">" +
            (s.done[j] ? "✓ " : "") +
            (j + 1) +
            " · " +
            c[l] +
            "</option>",
        )
        .join("") +
      "</select>" +
      quiz(q, result) +
      (result !== null ? b("next", t("下一题", "Next"), true) : "")
    );
  }
  function practical() {
    const e = experiments[lab],
      a = assessment(e);
    const conditions = ([x, z]) =>
      tr(e.x.label) +
      " " +
      x +
      e.x.unit +
      " · " +
      tr(e.z.label) +
      " " +
      z +
      e.z.unit;
    const fmt = (v) => Number(v.toPrecision(5)) + " " + e.unit;
    const prompts = [
      t("下降", "Decrease"),
      t("保持不变", "Unchanged"),
      t("上升", "Increase"),
    ];
    return (
      "<p>" +
      t("达标", "Passed") +
      " " +
      Object.keys(s.labs).length +
      "/" +
      experiments.length +
      '</p><select id="ch-lab" aria-label="' +
      t("实验考核", "Practical") +
      '">' +
      experiments
        .map(
          (e, j) =>
            '<option value="' +
            j +
            '" ' +
            (lab === j ? "selected" : "") +
            ">" +
            (s.labs[j] ? "✓ " : "") +
            e.id +
            " · " +
            tr(e.title) +
            "</option>",
        )
        .join("") +
      "</select><p><label>" +
      t("对照设计权重（其余为预测）", "Design weight (rest for prediction)") +
      ' <select id="ch-weight">' +
      [25, 50, 75]
        .map(
          (w) =>
            "<option " +
            (s.weight === w ? "selected" : "") +
            ' value="' +
            w +
            '">' +
            w +
            "%</option>",
        )
        .join("") +
      "</select></label> <label>" +
      t("达标线", "Target") +
      ' <select id="ch-target">' +
      [50, 75, 100]
        .map(
          (w) =>
            "<option " +
            (s.target === w ? "selected" : "") +
            ' value="' +
            w +
            '">' +
            w +
            "%</option>",
        )
        .join("") +
      "</select></label></p><h3>" +
      t("基线", "Baseline") +
      "</h3>" +
      conditions(a.runs[0]) +
      " → " +
      tr(e.output) +
      " " +
      fmt(a.value) +
      "<h3>" +
      t("只改变", "Change only ") +
      tr(e.x.label) +
      "</h3>" +
      t(
        "选择可比较的第二组并预测相对基线的变化。",
        "Select a comparable second trial and predict the change from baseline.",
      ) +
      '<p><select id="ch-run" aria-label="' +
      t("实验组", "Trial") +
      '"><option value="">' +
      t("选择实验组", "Choose trial") +
      "</option>" +
      "" +
      [1, 2, 3]
        .sort((x, y) => ((x + lab) % 3) - ((y + lab) % 3))
        .map(
          (j) =>
            '<option value="' + j + '">' + conditions(a.runs[j]) + "</option>",
        )
        .join("") +
      '</select> <select id="ch-pred" aria-label="' +
      t("变化方向", "Prediction") +
      '"><option value="">' +
      t("选择变化方向", "Choose prediction") +
      "</option>" +
      "" +
      prompts
        .map((p, j) => '<option value="' + (j - 1) + '">' + p + "</option>")
        .join("") +
      "</select></p>" +
      b("submit", t("提交并运行", "Submit & run"), true) +
      b("learn", t("前往实验", "Open lab")) +
      (result
        ? "<h2>" +
          result.score +
          " / 100</h2>" +
          t("所选组", "Selected") +
          " " +
          conditions(a.runs[result.j]) +
          " → " +
          fmt(result.measured) +
          "<p>" +
          t("正确对照设计", "Controlled comparison") +
          " " +
          conditions(a.runs[1]) +
          " → " +
          fmt(a.final) +
          " · " +
          prompts[1 + a.direction] +
          "</p>" +
          tr(e.principle)
        : "")
    );
  }
  function board(list) {
    const rows = list
      .map((v, j) => ({ ...v, j }))
      .sort((a, b) =>
        order === "seconds"
          ? a.seconds - b.seconds || b.accuracy - a.accuracy
          : b[order] - a[order] || a.seconds - b.seconds,
      );
    return (
      "<h3>" +
      t("排行榜", "Standings") +
      "</h3>" +
      ["score", "accuracy", "seconds"]
        .map((o, j) =>
          b(
            o,
            [t("综合", "Overall"), t("准确度", "Accuracy"), t("速度", "Speed")][
              j
            ],
            order === o,
          ),
        )
        .join("") +
      "<ol>" +
      rows
        .map(
          (v) =>
            "<li>#" +
            Number(v.n) +
            " · " +
            Number(v.accuracy) +
            "% · " +
            Number(v.seconds).toFixed(2) +
            " s · " +
            Math.round(v.score) +
            " " +
            b("log" + v.j, t("回放", "Replay")) +
            "</li>",
        )
        .join("") +
      "</ol>"
    );
  }
  const local = () => s.history.filter((v) => v.day === day);
  function race() {
    if (run)
      return (
        "<strong>" +
        day +
        " · " +
        (run.log.length + 1) +
        '/10 · <span id="ch-time"></span></strong>' +
        quiz(round(day)[run.log.length])
      );
    return (
      "<h2>" +
      day +
      " · UTC</h2><p>" +
      t(
        "同设备轮流作答，10 题，限时 120 秒。每人题目相同。",
        "Take turns on one device. Same ten questions, 120 seconds each.",
      ) +
      "</p>" +
      b("start", t("开始挑战", "Start race"), true) +
      board(local())
    );
  }
  function online() {
    if (!net)
      return (
        "<p>" +
        t(
          "仅连接你信任的比赛服务器。与同学私下分享房间码，离开本模式后无法重连。",
          "Use a trusted race server. Share the room code privately. Leaving this mode ends access.",
        ) +
        '</p><input type="url" id="ch-url" aria-label="' +
        t("班级服务器", "Class server") +
        '" value="' +
        esc(url) +
        '"> ' +
        b("create", t("创建私人房间", "Host private room"), true) +
        '<p><input id="ch-code" aria-label="' +
        t("房间代码", "Room code") +
        '" placeholder="' +
        t("房间码", "Room code") +
        '"> ' +
        b("join", t("加入", "Join")) +
        "</p>"
      );
    const me = net.players.find((p) => p.n === net.n);
    return (
      "#" +
      net.n +
      ' · <input readonly aria-label="' +
      t("房间代码", "Room code") +
      '" value="' +
      esc(net.room) +
      '"> ' +
      b("leave", t("退出", "Leave")) +
      "<p>" +
      net.players.map((p) => "#" + p.n + " · " + p.count + "/10").join("　") +
      "</p>" +
      (net.over
        ? board(net.players)
        : net.elapsed === null
          ? net.n === 1
            ? b("launch", t("开始比赛", "Start race"), true)
            : t("等待房主", "Waiting for host")
          : net.elapsed < 180
            ? Math.max(1, Math.ceil(-net.elapsed / 1000)) + " s"
            : me.count === 10
              ? t("等待结算", "Waiting for results")
              : Math.ceil(120 - net.elapsed / 1000) +
                " s" +
                quiz(round(net.seed)[me.count]))
    );
  }
  function draw() {
    if (!alive) return;
    el.toggleAttribute("data-racing", !!(run || busy || (net && !net.over)));
    const panels = {
      quiz: practice,
      lab: practical,
      mystery: detective.panel,
      race,
      online,
    };
    el.innerHTML =
      '<style>.ch-wrap{max-width:850px;margin:auto;padding:18px}.ch-wrap button{margin:3px;min-height:44px}.ch-wrap .active{background:#006e66;color:white}.ch-wrap article{background:white;margin-top:14px;border-radius:18px;padding:clamp(14px,4vw,38px)}.ch-wrap .choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:10px;margin:18px 0}.ch-wrap .choices>*{padding:16px;background:#edf7f6;border-radius:12px}.ch-wrap li{font-variant-numeric:tabular-nums}</style><div class="ch-wrap">' +
      Object.keys(panels)
        .map((k, j) =>
          b(
            k,
            [
              t("识别挑战", "Identify"),
              t("实验考核", "Practicals"),
              t("营养侦探", "Nutrients"),
              t("每日竞赛", "Daily race"),
              t("好友与班级", "Friends & class"),
            ][j],
            k === tab,
          ),
        )
        .join("") +
      "<article>" +
      panels[tab]() +
      '<p role="status">' +
      esc(error) +
      "</p>" +
      (replay || "") +
      "</article><p>" +
      t(
        "练习评分，非官方考试。综合分 = 正确率百分数 × 1000 + 剩余秒数。比赛采用现实时间。",
        "Practice only, unofficial. Overall = percent correct × 1000 + seconds left. Race time is real time.",
      ) +
      "</p></div>";
  }
  const val = (id) => el.querySelector("#ch-" + id).value;
  async function send(op, choice) {
    if (busy) {
      if (op === "answer" && busy === "poll") pending = choice;
      return;
    }
    busy = op;
    el.toggleAttribute("data-racing", true);
    const current = epoch;
    const abort = new AbortController(),
      timer = setTimeout(() => abort.abort(), 5000);
    try {
      if (!net) url = val("url").replace(/\/$/, "");
      if (!/^https?:\/\//.test(url)) throw Error();
      const data = {
        op,
        room: net?.room ?? val("code").trim(),
        key: net?.key,
        index: net?.players.find((v) => v.n === net.n).count,
        choice,
      };
      const res = await fetch(url + "/race", {
        method: "POST",
        body: JSON.stringify(data),
        credentials: "omit",
        signal: abort.signal,
      });
      const r = await res.json();
      if (current !== epoch || !alive) return;
      if (
        !res.ok ||
        !Array.isArray(r.players) ||
        !r.players.every(
          (p) =>
            Number.isInteger(p.n) &&
            Number.isInteger(p.count) &&
            p.count >= 0 &&
            p.count <= 10 &&
            (!r.over || (Array.isArray(p.log) && p.log.length <= 10)),
        ) ||
        !r.players.find((p) => p.n === r.n)
      )
        throw Error();
      net = r;
      error = "";
      if (net.over)
        record(
          t("联机挑战", "Online race"),
          Number(net.players.find((p) => p.n === net.n).accuracy),
          "%",
          { roomSize: r.players.length },
        );
    } catch {
      if (current === epoch)
        error = t(
          "连接失败或操作无效，可使用每日竞赛。",
          "Connection failed or invalid move. Daily race works offline.",
        );
    } finally {
      clearTimeout(timer);
      busy = false;
      el.toggleAttribute("data-racing", !!(run || (net && !net.over)));
      last = Date.now();
      if (tab === "online") draw();
      if (pending != null && net && !net.over && alive) {
        const k = pending;
        pending = null;
        send("answer", k);
      }
    }
  }
  function finish() {
    const v = {
      day,
      n: local().length + 1,
      log: run.log,
      ...grade(day, run.log, Math.min(120, (Date.now() - run.start) / 1000)),
    };
    record(t("每日挑战", "Daily race"), v.accuracy, "%", v);
    s.history = [...s.history, v].slice(-200);
    run = null;
    draw();
  }
  function click(ev) {
    const a = ev.target.closest("[data-act]")?.dataset.act;
    if (!a) return;
    replay = null;
    if (["quiz", "lab", "mystery", "race", "online"].includes(a)) {
      tab = a;
      result = null;
      error = "";
    } else if (tab === "mystery") detective.click(a);
    else if (a === "next") {
      i = (i + 1) % 100;
      result = null;
    } else if (a === "learn") return go("learn", experiments[lab].id);
    else if (a === "submit") {
      if (!val("run") || !val("pred")) {
        el.querySelector(".ch-wrap article [role=status]").textContent = t(
          "请选择实验组和预测方向。",
          "Choose a trial and a prediction.",
        );
        return;
      }
      const e = experiments[lab],
        j = +val("run"),
        d = +val("pred"),
        m = assessment(e);
      const score =
        (j === 1 ? s.weight : 0) + (d === m.direction ? 100 - s.weight : 0);
      result = { j, score, measured: e.predict(...m.runs[j]) };
      if (score >= s.target) s.labs[lab] = true;
      record(tr(e.title), score, "%", {
        ...result,
        d,
        weight: s.weight,
        target: s.target,
        conditions: m.runs[j],
      });
    } else if (a === "start") run = { log: [], start: Date.now() };
    else if (["score", "seconds", "accuracy"].includes(a)) order = a;
    else if (a.startsWith("log")) {
      const online = tab === "online";
      const v = (online ? net.players : local())[+a.slice(3)];
      const qs = round(online ? net.seed : day);
      replay = v.log
        .slice(0, 10)
        .map(
          ({ at, choice }, j) => Number(at) / 1000 + " s" + quiz(qs[j], choice),
        )
        .join("");
    } else if (["create", "join", "launch"].includes(a))
      return send(a === "launch" ? "start" : a);
    else if (a === "leave") {
      net = null;
      pending = null;
      epoch++;
      error = "";
    } else if (a.startsWith("pick")) {
      const k = +a.slice(4);
      if (tab === "online") return send("answer", k);
      if (tab === "race") {
        const at = Date.now() - run.start;
        if (at <= 120000) run.log.push({ at, choice: k });
        if (at >= 120000 || run.log.length === 10) return finish();
      } else {
        result = k;
        const ok = question(day, i).choices[k] === i;
        if (ok) s.done[i] = true;
        record(cards[i][l], ok ? 100 : 0, "%", { i, k, day });
      }
    }
    draw();
  }
  function change(ev) {
    if (ev.target.id === "ch-index") i = +ev.target.value;
    else if (ev.target.id === "ch-weight" || ev.target.id === "ch-target") {
      s[ev.target.id.slice(3)] = +ev.target.value;
      s.labs = {};
    } else if (ev.target.id === "ch-lab") lab = +ev.target.value;
    else return;
    result = null;
    draw();
  }
  const timer = setInterval(() => {
    if (run) {
      const left = 120000 - (Date.now() - run.start);
      const e = el.querySelector("#ch-time");
      if (e) e.textContent = Math.ceil(left / 1000) + " s";
      if (left <= 0) finish();
    }
    if (tab === "online" && net && !net.over && Date.now() - last > 800)
      send("poll");
  }, 200);
  el.addEventListener("click", click);
  el.addEventListener("change", change);
  draw();
  return () => {
    alive = false;
    clearInterval(timer);
    el.removeEventListener("click", click);
    el.removeEventListener("change", change);
  };
}

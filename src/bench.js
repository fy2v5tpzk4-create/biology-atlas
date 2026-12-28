import {
  catalog,
  tools,
  materials,
  groups,
  create,
  connect,
  advance,
  reading,
  limits,
  compatible,
} from "./benchModel.js";
import { art } from "./benchArt.js";
export { tools, materials };
const css = `
.ba{height:100%;min-height:370px;display:flex;overflow:hidden;background:#eff5f8;font-size:14px;position:relative;isolation:isolate}
.ba button{padding:6px 10px}
.ba svg{display:block}
.ba aside{background:#fff;display:flex;flex-direction:column;gap:9px;padding:14px 11px;width:clamp(180px,18vw,290px);border-inline:1px solid #d5e1e6;z-index:3}
.ba aside[hidden]{display:none}
.ba-head{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:16px}
.ba-head button,.ba-choices button{border:0;background:#eef5f7;color:#476679}
.ba-choices{display:flex;gap:5px;flex-wrap:wrap}
.ba-choices button{font-size:12px;padding:6px 8px}
.ba button.ba-on{background:#05796e;color:white}
.ba-grid{overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;align-content:start;scrollbar-width:thin}
.ba-grid>div{position:relative;min-width:0}
.ba-grid .ba-card{background:linear-gradient(#f9fcfd,#f2f7f9);border-color:#dfe9ee;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;font-size:12px;gap:4px;padding:10px 2px 8px;overflow-wrap:anywhere;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.ba-card svg{width:76%;height:68px;filter:drop-shadow(0 3px 2px #16426114)}
.ba-card:hover{border-color:#34a599;background:#eefaf7}
.ba-grid .ba-star{position:absolute;right:0;top:0;padding:0 4px;font-size:18px;border:none;background:transparent;color:#8096a1}
.ba-grid .ba-star.ba-fav{color:#be7603}
.ba-center{flex:1;position:relative;overflow:hidden}
.ba-field{position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;background:radial-gradient(#c9dbe3 1px,transparent 1.4px) center/21px 21px;cursor:grab}
.ba-world{position:absolute;left:50%;top:47%;width:0;height:0;transform-origin:0 0}
.ba .ba-object{position:absolute;width:122px;height:130px;padding:0;display:flex;align-items:center;flex-direction:column;justify-content:center;border:1.5px solid transparent;background:transparent;touch-action:none;cursor:grab;overflow:visible;max-width:none}
.ba-object svg{width:108px;height:108px;overflow:visible;filter:drop-shadow(2px 6px 4px #0b34461a)}
.ba-object span{padding:2px 8px;border:1px solid #d3e1e7;border-radius:6px;color:#2b4859;background:#ffffffed;white-space:nowrap;font-size:13px;font-weight:530}
.ba .ba-object:hover,.ba .ba-selected{background:#d9f2ec77;border-color:#089988}
.ba .ba-selected span{color:#006357;border-color:#1eaa99}
.ba .ba-links{position:absolute;width:1px;height:1px;overflow:visible;pointer-events:none}
.ba-pop{position:absolute;top:9px;display:flex;max-width:98%;align-items:center;gap:5px;padding:4px;background:#fff;border:1px solid #d7e4ea;box-shadow:0 3px 9px #1137490d;border-radius:11px;z-index:2}
.ba-pop button{border:none;min-width:32px}
.ba-zoom{right:9px;overflow:auto}
.ba-info{left:9px;max-width:calc(100% - 198px);overflow:auto;white-space:nowrap}
.ba-info strong{padding:0 7px}
.ba-dock{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:#fff;border:1px solid #d1e1e8;border-radius:15px;box-shadow:0 4px 20px #29495715;padding:10px 12px;max-width:96%;width:max-content;max-height:38%;overflow:auto}
.ba-line{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:center}
.ba-dock small{display:block;color:#496578;text-align:center;padding:4px}
.ba-dock output{font:600 14px monospace;color:#037969}
.ba-line select{max-width:180px}
.ba-line input{width:125px}
.ba-toast{position:absolute;top:65px;left:50%;transform:translateX(-50%);max-width:95%;width:max-content;background:#153b4e;color:white;padding:7px 14px;border-radius:12px;pointer-events:none}
@media(max-width:850px){.ba aside{width:150px;padding:8px 5px}.ba-head{font-size:14px}.ba-card svg{height:49px}.ba-info strong{display:none}.ba-info{border:0;background:none;box-shadow:none}.ba-choices button{padding:4px 6px}}
@media(max-width:650px){.ba aside{position:absolute;inset-block:0;width:45%;max-width:220px;box-shadow:0 2px 12px #28485823}.ba aside:last-child{right:0}.ba .ba-object{font-size:13px}.ba-info{max-width:40%}.ba .ba-pop button{padding:5px}.ba-dock{font-size:12px;bottom:6px}}
`;
export function mount(el, ctx) {
  const { t, state: s } = ctx;
  const name = (id) => t(catalog[id].zh, catalog[id].en);
  el.innerHTML =
    "<style>" +
    css +
    '</style><div class="ba"><aside></aside><div class="ba-center"><div class="ba-field"><div class="ba-world"></div></div><div class="ba-info ba-pop"></div><div class="ba-zoom ba-pop"></div><div class="ba-dock"></div><div class="ba-toast" hidden></div></div><aside></aside></div>';
  const $ = (q) => el.querySelector(".ba-" + q),
    world = $("world"),
    field = $("field"),
    dock = $("dock"),
    sides = el.querySelectorAll(".ba aside");
  const mobile = () => el.clientWidth <= 650;
  if (
    s.items &&
    s.items.some(
      (a) =>
        !Object.hasOwn(catalog, a.id) ||
        !Number.isInteger(a.uid) ||
        ![
          a.angle,
          a.x,
          a.y,
          a.temp,
          a.light,
          a.ph,
          a.stock,
          a.volume,
          a.humidity,
          a.wind,
        ].every(Number.isFinite) ||
        (a.color && !/^#[0-9A-F]{6}$/i.test(a.color)),
    )
  )
    throw Error("Invalid canvas state");
  if (!s.items) {
    Object.assign(s, {
      items: [],
      seq: 0,
      closed: [mobile(), mobile()],
      favorites: [],
      panX: 0,
      panY: 0,
      zoom: Math.min(1, Math.max(0.48, el.clientWidth / 1070)),
    });
    for (const [id, x, y] of [
      ["beaker", 0, -10],
      ["potato", -184, -66],
      ["balance", -155, 101],
      ["water", 189, -72],
      ["syringe", 134, 101],
    ])
      s.items.push(create(id, ++s.seq, x, y));
  }
  const groupsShown = [-1, -1],
    search = ["", ""];
  const item = (uid) => s.items.find((a) => a.uid === +uid);
  const button = (act, txt, cls = "") =>
    '<button data-act="' + act + '" class="' + cls + '">' + txt + "</button>";
  let timer, drag, source;
  function notice(txt) {
    const toast = $("toast");
    toast.hidden = false;
    toast.textContent = txt;
    clearTimeout(timer);
    timer = setTimeout(() => (toast.hidden = true), 3100);
  }
  function shelves() {
    sides.forEach((side, i) => {
      side.hidden = s.closed[i];
      if (side.hidden) return;
      const list = i ? materials : tools;
      const redraw = () => {
        side.querySelector(".ba-choices").innerHTML = [
          -1,
          ...new Set(list.map((d) => d.group)),
          -2,
        ]
          .map((k) =>
            button(
              k,
              k === -1 ? t("全部", "All") : k === -2 ? "★" : t(...groups[k]),
              groupsShown[i] === k ? "ba-on" : "",
            ),
          )
          .join("");
        side.querySelector(".ba-grid").innerHTML =
          list
            .filter(
              (d) =>
                (groupsShown[i] === -1 ||
                  groupsShown[i] === d.group ||
                  (groupsShown[i] === -2 && s.favorites.includes(d.id))) &&
                (d.zh + d.en + d.id)
                  .toLowerCase()
                  .includes(search[i].toLowerCase()),
            )
            .map(
              (d) =>
                '<div><button class="ba-card" data-new="' +
                d.id +
                '">' +
                art(d.id) +
                name(d.id) +
                '</button><button class="ba-star ' +
                (s.favorites.includes(d.id) ? "ba-fav" : "") +
                '" aria-label="' +
                t("收藏", "Favorite") +
                '" data-fav="' +
                d.id +
                '">' +
                (s.favorites.includes(d.id) ? "★" : "☆") +
                "</button></div>",
            )
            .join("") || t("无匹配结果", "No matches");
      };
      side.innerHTML =
        '<div class="ba-head">' +
        (i ? t("样本与试剂", "Materials") : t("实验器材", "Equipment")) +
        '<button aria-label="' +
        t("收起", "Close") +
        '" data-fold="' +
        i +
        '">' +
        (i ? "›" : "‹") +
        '</button></div><input type="search" aria-label="' +
        t("搜索", "Search") +
        '" placeholder="' +
        t("搜索", "Search") +
        " · " +
        list.length +
        '"><div class="ba-choices"></div><div class="ba-grid"></div>';
      const input = side.querySelector("input");
      input.value = search[i];
      input.oninput = () => {
        search[i] = input.value;
        redraw();
      };
      side.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.fold) {
          s.closed[i] = true;
          shelves();
        }
        if (b.dataset.act) {
          groupsShown[i] = +b.dataset.act;
          redraw();
          side.querySelector(".ba-grid").scrollTop = 0;
        }
        if (b.dataset.fav) {
          const id = b.dataset.fav;
          s.favorites = s.favorites.includes(id)
            ? s.favorites.filter((v) => v !== id)
            : [...s.favorites, id];
          redraw();
        }
        if (b.dataset.new && !suppress) add(b.dataset.new);
      };
      redraw();
    });
    const info = $("info");
    info.innerHTML =
      s.closed
        .map((v, i) =>
          v ? button(i, i ? t("样本", "Samples") : t("器材", "Tools")) : "",
        )
        .join("") +
      "<strong>" +
      t("自由画布", "Canvas") +
      " · " +
      s.items.length +
      "</strong>";
    info.onclick = (e) => {
      if (e.target.dataset.act) {
        if (mobile()) s.closed = [true, true];
        s.closed[+e.target.dataset.act] = false;
        shelves();
      }
    };
  }
  function transform() {
    world.style.transform =
      "translate(" + s.panX + "px," + s.panY + "px) scale(" + s.zoom + ")";
    $("zoom").innerHTML =
      button("-", "−") +
      button("home", Math.round(s.zoom * 100) + "%") +
      button("+", "＋") +
      button("fit", "⊡");
  }
  function zoom(z, x = 0, y = 0) {
    const next = Math.max(0.005, Math.min(4, z));
    s.panX = x - ((x - s.panX) * next) / s.zoom;
    s.panY = y - ((y - s.panY) * next) / s.zoom;
    s.zoom = next;
    transform();
  }
  $("zoom").onclick = (e) => {
    const k = e.target.dataset.act;
    if (k === "fit" && s.items.length) {
      const xs = s.items.map((a) => a.x),
        ys = s.items.map((a) => a.y);
      s.zoom = Math.min(
        1.5,
        field.clientWidth / (Math.max(...xs) - Math.min(...xs) + 160),
        (field.clientHeight - 130) / (Math.max(...ys) - Math.min(...ys) + 190),
      );
      s.panX = (-(Math.max(...xs) + Math.min(...xs)) * s.zoom) / 2;
      s.panY = (-(Math.max(...ys) + Math.min(...ys)) * s.zoom) / 2;
      transform();
    } else if (k === "home") {
      s.panX = s.panY = 0;
      s.zoom = 1;
      transform();
    } else if (k) zoom(s.zoom * (k === "+" ? 1.2 : 1 / 1.2));
  };
  function label(a) {
    const d = catalog[a.id],
      target = item(a.target);
    let suffix = d.cap
      ? a.volume.toFixed(2) + " mL"
      : d.solute
        ? a.stock + " mL"
        : a.load
          ? name(a.load)
          : "";
    if (d.group === 2 && target) suffix = measure(a, target);
    return name(a.id) + (suffix ? " · " + suffix : "");
  }
  function measure(a, b) {
    const d = catalog[a.id],
      v = reading(b, d.key);
    return Number.isFinite(v) ? v.toFixed(d.dp) + " " + d.unit : "—";
  }
  function links() {
    world.querySelector(".ba-links").innerHTML = s.items
      .map((a) => {
        const b = item(a.target);
        return b
          ? '<line x1="' +
              a.x +
              '" y1="' +
              a.y +
              '" x2="' +
              b.x +
              '" y2="' +
              b.y +
              '" stroke="#287e84" stroke-width="2" stroke-dasharray="5 5"/>'
          : "";
      })
      .join("");
  }
  function render() {
    world.innerHTML =
      '<svg class="ba-links"></svg>' +
      s.items
        .map(
          (a) =>
            '<button data-uid="' +
            a.uid +
            '" class="ba-object ' +
            (s.selected === a.uid ? "ba-selected" : "") +
            '" style="left:' +
            (a.x - 61) +
            "px;top:" +
            (a.y - 65) +
            "px;z-index:" +
            (s.selected === a.uid ? 1 : 0) +
            '">' +
            art(a.id, a) +
            "<span>" +
            label(a) +
            "</span></button>",
        )
        .join("");
    for (const obj of world.querySelectorAll("button"))
      obj.querySelector("svg").style.transform =
        "rotate(" + item(obj.dataset.uid).angle + "deg)";
    links();
    transform();
    inspect();
    $("info").querySelector("strong").textContent =
      t("自由画布", "Canvas") + " · " + s.items.length;
  }
  function inspect() {
    const a = item(s.selected);
    if (!a) {
      dock.innerHTML =
        '<div class="ba-line">' +
        button("demo", t("开始渗透实验", "Start osmosis"), "ba-on") +
        button("clear", t("清空画布", "Clear canvas")) +
        "</div><small>" +
        t(
          "教学模拟 · 拖入器材，点选后连接或取样 · 双指缩放",
          "Simulation · Drag in tools, select to connect or sample · Pinch to zoom",
        ) +
        "</small>";
      return;
    }
    const d = catalog[a.id],
      target = item(a.target);
    let html = "<b>" + name(a.id) + " #" + a.uid + "</b>",
      hint = "";
    if (d.group === 3) {
      const [min, max, step] = limits[d.key];
      html +=
        '<input type="range" aria-label="' +
        name(a.id) +
        '" min="' +
        min +
        '" max="' +
        max +
        '" step="' +
        step +
        '" value="' +
        a[d.key] +
        '"><output>' +
        a[d.key] +
        "</output>" +
        { temp: "°C", light: "lx", humidity: "%", ph: "pH", wind: "m/s" }[
          d.key
        ];
    }
    if (d.group === 2 && target)
      html +=
        "<output>" +
        measure(a, target) +
        "</output>" +
        button("record", t("记录", "Record"), "ba-on") +
        button(
          "sample",
          a.auto ? t("停止采样", "Stop") : t("每 5 秒采样", "Sample / 5 s"),
        );
    const candidates = s.items.filter((b) => {
      const e = catalog[b.id];
      if (d.dose) return a.load ? e.cap : e.solute;
      if (d.group === 2 || d.group === 3) return compatible(d, e);
      if (d.group === 7) return e.cap && !a.target;
      if (d.group === 4) return e.group === 5;
    });
    if (candidates.length) {
      html +=
        `<select aria-label="${t("操作对象", "Target")}">` +
        candidates
          .map(
            (b) =>
              '<option value="' +
              b.uid +
              '" ' +
              (a.target === b.uid ? "selected" : "") +
              ">" +
              name(b.id) +
              " #" +
              b.uid +
              "</option>",
          )
          .join("") +
        "</select>" +
        button(
          "use",
          d.dose
            ? (a.load ? t("注入", "Add") : t("吸取", "Draw")) +
                " " +
                d.dose +
                " mL"
            : d.group === 4
              ? t("观察", "Observe")
              : d.group === 7
                ? t("浸入", "Immerse")
                : t("连接", "Connect"),
          "ba-on",
        );
    } else if (d.dose || d.key || d.group === 4)
      hint =
        t("先添加", "Add ") +
        (d.dose
          ? a.load
            ? t("容器", "vessel")
            : t("溶液或试剂", "solution")
          : d.group === 4
            ? t("组织样本", "tissue")
            : t("适用的样本或容器", "compatible specimen or vessel"));
    if (target && ["oxygen", "carbon", "consumed"].includes(d.key))
      hint =
        d.key === "consumed"
          ? t("累计呼吸耗氧量", "Cumulative respiratory O₂ consumption")
          : t(
              "累计净气体变化，负值表示净消耗",
              "Cumulative net gas change. Negative means net consumption.",
            );
    if (target) html += button("unlink", t("断开", "Disconnect"));
    if (d.group === 5)
      html +=
        button("scope", t("显微", "Microscope")) +
        button("dissect", t("解剖", "Dissect"));
    if (d.solute)
      hint = t("请使用移液工具取样", "Use a transfer tool to draw a dose");
    if (d.cap)
      hint =
        d.cap +
        " mL · " +
        (a.sample ? name(a.sample) + " · " : "") +
        Object.keys(a.mix)
          .map((k) => materials.find((d) => d.solute === k))
          .filter(Boolean)
          .map((d) => name(d.id))
          .join(" / ") +
        " " +
        a.temp +
        " °C · pH " +
        a.ph;
    if (d.area)
      hint = t(
        "连接探头。假设底物充足，读数仅作短期比较。",
        "Connect a sensor. Short-term comparison with ample resources.",
      );
    if (d.iso)
      hint = t(
        "渗透仅计水相中的食盐与糖，忽略其他溶质。",
        "Osmosis counts salt and sugars in water only. Other solutes omitted.",
      );
    if (d.area || d.iso)
      html += button(
        "configure",
        d.area
          ? t("叶面积", "Leaf area") + " " + a.area + " cm²"
          : t("等渗点", "Isotonic") + " " + (a.iso ?? d.iso) + " mol/L",
      );
    dock.innerHTML =
      '<div class="ba-line">' +
      html +
      button("rotate", "↻ 30°") +
      button("remove", t("移除", "Remove")) +
      "</div>" +
      (hint ? "<small></small>" : "");
    if (hint) dock.querySelector("small").textContent = hint;
    const input = dock.querySelector("input");
    if (input) input.onpointerdown = ctx.checkpoint;
    if (input)
      input.oninput = () => {
        a[d.key] = +input.value;
        dock.querySelector("output").textContent = a[d.key];
        advance(s.items, 0);
      };
  }
  dock.onclick = (e) => {
    const k = e.target.dataset.act;
    if (!k) return;
    const a = item(s.selected),
      b = item(dock.querySelector("select")?.value);
    if (k === "scope" || k === "dissect") return ctx.go(k, a.id);
    if (k === "use" && catalog[a.id].group === 4) return ctx.go(a.id, b.id);
    ctx.checkpoint();
    if (k === "demo") {
      const y = -s.panY / s.zoom,
        x = -s.panX / s.zoom;
      let list = s.items;
      if (
        list.length !== 5 ||
        list.map((v) => v.id).join() !==
          "beaker,potato,balance,water,syringe" ||
        list.some(
          (v) => v.volume || v.target || v.load || (v.stock && v.stock !== 100),
        )
      ) {
        list = ["beaker", "potato", "balance", "water", "syringe"].map(
          (id, i) =>
            create(
              id,
              ++s.seq,
              x + [0, -170, -160, 170, 150][i],
              y + [-10, -66, 90, -60, 90][i],
            ),
        );
        s.items.push(...list);
      }
      const [cup, potato, balance, water, syringe] = list;
      for (let i = 0; i < 6; i++) {
        connect(syringe, water);
        connect(syringe, cup);
      }
      connect(potato, cup);
      connect(balance, potato);
      s.selected = balance.uid;
      notice(
        t(
          "观察马铃薯质量，点击记录保存读数",
          "Track potato mass and record readings",
        ),
      );
    }
    if (k === "clear") {
      s.items = [];
      s.selected = null;
    }
    if (k === "use") {
      if (!connect(a, b))
        notice(
          t(
            "检查剩余量、容量或连接状态",
            "Check stock, capacity and connections",
          ),
        );
      else advance(s.items, 0);
    }
    if (k === "configure") {
      const leaf = !!catalog[a.id].area;
      const val = prompt(
        leaf
          ? t("叶面积 1–200 cm²", "Leaf area 1–200 cm²")
          : t("等渗点 0.01–1 mol/L", "Isotonic concentration 0.01–1 mol/L"),
        leaf ? a.area : (a.iso ?? catalog[a.id].iso),
      );
      if (
        val !== null &&
        Number.isFinite(+val) &&
        +val >= (leaf ? 1 : 0.01) &&
        +val <= (leaf ? 200 : 1)
      )
        a[leaf ? "area" : "iso"] = +val;
      else if (val !== null) notice(t("超出范围", "Out of range"));
    }
    if (k === "sample") {
      a.auto = !a.auto;
      a.wait = 0;
    }
    if (k === "rotate") a.angle = (a.angle + 30) % 360;
    if (k === "unlink" || k === "remove") {
      if (catalog[a.id].group === 7 && item(a.target))
        item(a.target).sample = null;
      a.auto = false;
      a.target = null;
      if (k === "remove") {
        s.items = s.items.filter((v) => v !== a);
        for (const v of s.items) if (v.target === a.uid) v.target = null;
        s.selected = null;
      }
    }
    if (k === "record") {
      capture(a);
      notice(t("读数已记录", "Reading saved"));
    }
    render();
  };
  function capture(a) {
    const d = catalog[a.id],
      target = item(a.target);
    if (!Number.isFinite(reading(target, d.key)))
      return notice(t("读数不可用", "Reading unavailable"));
    ctx.record(
      name(target.id) + " · " + name(a.id),
      Number(reading(target, d.key).toFixed(d.dp)),
      d.unit,
      {
        id: target.id,
        uid: target.uid,
        area: target.area,
        iso: target.iso ?? catalog[target.id].iso,
        sensor: a.uid,
        age: target.age,
        temp: target.temp,
        ph: target.ph,
        light: target.light,
        humidity: target.humidity,
        wind: target.wind,
        mix: { ...target.mix },
        monoSugar: target.monoSugar,
        oilVolume: target.oilVolume,
      },
    );
  }
  function add(id, p) {
    ctx.checkpoint();
    if (mobile()) {
      s.closed = [true, true];
      shelves();
    }
    const a = create(
      id,
      ++s.seq,
      ((p?.x || 0) - s.panX) / s.zoom,
      ((p?.y || 0) - s.panY) / s.zoom,
    );
    if (!p)
      for (
        let i = 1;
        i <= 32 && s.items.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 124);
        i++
      ) {
        a.x = -s.panX / s.zoom + Math.cos(i * 2.4) * 72 * Math.sqrt(i);
        a.y = -s.panY / s.zoom + Math.sin(i * 2.4) * 72 * Math.sqrt(i);
      }
    s.items.push(a);
    s.selected = a.uid;
    if (!p) {
      s.panX = -a.x * s.zoom;
      s.panY = -a.y * s.zoom;
    }
    render();
  }
  let suppress = false;
  const pointers = new Map();
  function coords(e) {
    const r = field.getBoundingClientRect();
    return {
      x: e.clientX - r.left - r.width / 2,
      y: e.clientY - r.top - r.height * 0.47,
    };
  }
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function down(e) {
    const card = e.target.closest("[data-new]");
    if (!card && !field.contains(e.target)) return;
    pointers.set(e.pointerId, coords(e));
    if (pointers.size === 2) {
      drag = null;
      source = distance();
      return;
    }
    const a = item(e.target.closest("[data-uid]")?.dataset.uid);
    if (!card) field.setPointerCapture(e.pointerId);
    suppress = false;
    drag = {
      a,
      id: card?.dataset.new,
      p: coords(e),
      x: a ? a.x : s.panX,
      y: a ? a.y : s.panY,
      moved: false,
    };
  }
  function move(e) {
    if (!pointers.has(e.pointerId)) return;
    const p = coords(e);
    pointers.set(e.pointerId, p);
    if (pointers.size >= 2) {
      const dist = distance();
      if (source) zoom((s.zoom * dist) / source, p.x, p.y);
      source = dist;
      return;
    }
    if (!drag) return;
    const { a, id, x, y } = drag,
      dx = p.x - drag.p.x,
      dy = p.y - drag.p.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved && a) ctx.checkpoint();
    drag.moved = true;
    if (id) {
      suppress = true;
      return;
    }
    if (a) {
      a.x = x + dx / s.zoom;
      a.y = y + dy / s.zoom;
      const obj = world.querySelector('[data-uid="' + a.uid + '"]');
      obj.style.left = a.x - 61 + "px";
      obj.style.top = a.y - 65 + "px";
      links();
    } else {
      s.panX = x + dx;
      s.panY = y + dy;
      transform();
    }
  }
  function up(e) {
    if (!pointers.delete(e.pointerId)) return;
    const d = drag;
    drag = null;
    if (!d || e.type === "pointercancel") return;
    if (d.id) {
      const p = coords(e);
      if (
        d.moved &&
        Math.abs(p.x) < field.clientWidth / 2 &&
        Math.abs(p.y) < field.clientHeight * 0.5
      )
        add(d.id, p);
    } else {
      if (!d.moved || d.a) s.selected = d.a?.uid;
      render();
    }
  }
  field.onwheel = (e) => {
    e.preventDefault();
    const p = coords(e);
    zoom(s.zoom * Math.exp(-e.deltaY * 0.001), p.x, p.y);
  };
  world.onclick = (e) => {
    if (e.detail === 0) {
      s.selected = +e.target.closest("button")?.dataset.uid;
      render();
    }
  };
  el.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  shelves();
  render();
  let last = 0;
  const unsubscribe = ctx.onTick((dt) => {
    advance(s.items, dt);
    for (const a of s.items)
      if (a.auto && item(a.target)) {
        a.wait += dt;
        if (a.wait >= 5) {
          a.wait -= 5;
          capture(a);
        }
      }
    if (performance.now() - last < 100 || drag) return;
    last = performance.now();
    for (const obj of world.querySelectorAll("button")) {
      const a = item(obj.dataset.uid),
        d = catalog[a.id];
      if (d.cap || d.group === 2) {
        obj.querySelector("span").textContent = label(a);
        if (d.cap && a.volume && obj.dataset.color !== artKey(a)) {
          obj.dataset.color = artKey(a);
          obj.querySelector("svg").outerHTML = art(a.id, a);
          obj.querySelector("svg").style.transform =
            "rotate(" + a.angle + "deg)";
        }
      }
      if (
        d.group === 2 &&
        a.uid === s.selected &&
        item(a.target) &&
        dock.querySelector("output")
      )
        dock.querySelector("output").textContent = measure(a, item(a.target));
    }
  });
  function artKey(a) {
    return [
      a.volume.toFixed(2),
      a.heated,
      a.ph.toFixed(1),
      a.mix.starch > 0.01 * a.volume,
    ].join();
  }
  return () => {
    clearTimeout(timer);
    unsubscribe?.();
    el.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}

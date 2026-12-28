import { meadow, nextDay, mass, validMeadow, energyPyramid } from "./life.js";
import { styles, sliders } from "./lifeUI.js";
const colors = [
  "#258854",
  "#80a322",
  "#bd6419",
  "#8356c5",
  "#00678d",
  "#aa3a66",
  "#565b35",
  "#338485",
];
const safe = (str) => String(str).replace(/[<>&"']/g, "");
export function mount(el, { state: s, t, record, onTick }) {
  if (!s.species) Object.assign(s, meadow());
  if (!(Number.isFinite(s.elapsed) && s.elapsed >= 0 && s.elapsed < 1))
    s.elapsed = 0;
  if (!validMeadow(s)) throw new Error("Invalid ecosystem");
  let index = 0;
  el.innerHTML =
    styles +
    `<div class="lifework"><section>
 <h3>${t("生态环境", "Environment")}</h3><div id="weather"></div>
 <label><input type="checkbox" id="events" ${s.events ? "checked" : ""}> ${t("随机旱期", "Random droughts")}</label>
 <button id="restore">${t("恢复气候并清污", "Restore climate & clean up")}</button>
 <p class="lfNote">${t("1 秒 = 1 天。箭头从食物指向消费者。种群用所含限制性元素的质量表示。", "1 second = 1 day. Arrows go from food to consumer. Population size is expressed as mass of a limiting element.")}</p>
 <div id="ledger"></div><p id="flux" class="lfNote"></p><button id="snapshot">${t("记录种群", "Log populations")}</button>
 <h3>${t("能量传递示例", "Energy transfer example")}</h3>
 <label for="efficiency">${t("营养级间效率", "Trophic efficiency")} <output id="eff-value"></output><input id="efficiency" type="range" min="5" max="30" value="10"></label>
 <div id="pyramid"></div>
 <p class="lfNote">${t("独立示例，按同一时期的生产量计算。未传至下一级的能量可能进入碎屑途径或以热散失。循环的是养分。", "Separate example for production over one period. Energy not transferred can enter detrital pathways or dissipate as heat. Nutrients cycle.")}</p>
 </section><section>
 <h3 id="day"></h3><svg viewBox="0 0 360 310" role="img" id="network"></svg>
 <h3>${t("种群趋势 · 最近 180 天", "Populations · last 180 days")}</h3>
 <svg role="img" aria-label="${t("最近 180 天，当前数值见下方", "Last 180 days. Current values below.")}" id="trend" viewBox="0 0 360 125"></svg><div id="legend"></div>
 </section><section>
 <h3>${t("食物网编辑器", "Food web editor")}</h3>
 <select aria-label="${t("物种", "Species")}" id="species"></select><button aria-label="${t("新增物种", "Add species")}" id="add">＋</button>
 <div id="edit"></div>
 <button id="delete">${t("移入碎屑库", "Move to litter")}</button>
 <p class="lfNote">${t("增殖从矿物库扣除，减少转为碎屑。濒危种群可能灭绝。耐污型有生存成本。", "Stocking draws on minerals. Removal adds litter. Rare populations can go extinct. Tolerance carries a survival cost.")}</p>
 </section></div>`;
  const $ = (id) => el.querySelector("#" + id),
    A = s.species,
    name = (x) => safe(t(x.zh, x.en));
  const weather = () =>
    sliders(
      $("weather"),
      s,
      t,
      [
        ["light", "光照", "Light", 0, 100, "%"],
        ["temp", "温度", "Temperature", -5, 45, "°C"],
        ["water", "水分", "Water", 0, 100, "%"],
        ["pollution", "污染", "Pollution", 0, 100, "%"],
      ],
      draw,
    );
  $("efficiency").oninput = () => {
    const efficiency = $("efficiency").valueAsNumber;
    $("eff-value").textContent = efficiency + "%";
    $("pyramid").innerHTML = energyPyramid(efficiency)
      .map(
        (value, i) =>
          `<div class="lfKey">${t("第 " + (i + 1) + " 营养级", "Trophic level " + (i + 1))}<b>${+value.toFixed(3)} kJ</b></div>`,
      )
      .join("");
  };
  $("efficiency").oninput();
  function draw() {
    $("network").setAttribute(
      "aria-label",
      A.map(
        (x) =>
          name(x) +
          " " +
          (x.producer
            ? t("生产者", "producer")
            : t("摄食", "eats") +
              (x.food.map((i) => name(A[i])).join(", ") || t("无", " none"))),
      ).join(". "),
    );
    if (s.flux) {
      const f = s.flux;
      $("flux").textContent =
        t("上一日养分流量", "Last day's nutrient flows") +
        " (u) · " +
        [
          [t("植物吸收", "Uptake"), f.growth],
          [t("摄食", "Eaten"), f.intake],
          [t("死亡", "Mortality"), f.mortality],
          [t("矿化", "Recycled"), f.recycle],
        ]
          .map(([label, v]) => label + " " + v.toFixed(2))
          .join(" · ");
    }

    $("day").textContent =
      t("第 " + s.day + " 天", "Day " + s.day) +
      (s.last >= 0 && s.day - s.last < 7 ? t(" · 旱期", " · Drought") : "");
    $("ledger").innerHTML = [
      [t("矿物库", "Minerals"), s.mineral],
      [t("碎屑", "Litter"), s.litter],
      [t("总质量", "Total mass"), mass(s)],
    ]
      .map(([l, v]) => `<div class="lfKey">${l}<b>${v.toFixed(2)}</b></div>`)
      .join("");
    const points = A.map((x, i) => [
      180 + 131 * Math.sin((i * 2 * Math.PI) / A.length),
      153 + 109 * Math.cos((i * 2 * Math.PI) / A.length),
    ]);
    $("network").innerHTML =
      `<defs><marker id="eat" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#357586"/></marker></defs>
   <circle cx="180" cy="153" r="146" fill="#edf6f4"/>` +
      A.map((x, i) =>
        x.food
          .map((k) => {
            const [a, b] = points[k],
              [c, d] = points[i],
              r =
                (15 + Math.min(17, Math.sqrt(x.n) * 1.4)) /
                Math.hypot(a - c, b - d);
            return `<path d="M${a} ${b} L${c + r * (a - c)} ${d + r * (b - d)}" stroke="#357586" opacity="${x.n && A[k].n ? 1 : 0.2}" stroke-width="2" marker-end="url(#eat)"/>`;
          })
          .join(""),
      ).join("") +
      A.map(
        (
          x,
          i,
        ) => `<g data-n="${i}" transform="translate(${points[i]})" text-anchor="middle" font-size="12">
    <circle r="${13 + Math.min(17, Math.sqrt(x.n) * 1.4)}" fill="${x.n ? colors[i] : "#aaa"}" stroke="${i === index ? "#123" : "white"}" stroke-width="2"/>
    <text y="4" fill="white" font-weight="bold">${x.n > 0 && x.n < 1 ? "&lt;1" : x.n.toFixed(0)}</text>
    <text y="43" stroke="#fff" paint-order="stroke" stroke-width="3">${name(x).slice(0, 12)}</text></g>`,
      ).join("");
    const max = Math.max(1, ...s.history.flat().filter(Number.isFinite));
    $("trend").innerHTML =
      `<path d="M30 10V113H356" fill="none" stroke="#abc"/><text y="14" font-size="11">${Math.ceil(max)}</text><text y="114" font-size="11">0</text>` +
      A.map(
        (x, i) =>
          `<polyline fill="none" stroke="${colors[i]}" stroke-width="2" points="${s.history.map((row, k) => [30 + (k * 325) / Math.max(1, s.history.length - 1), 113 - (102 * row[i]) / Math.ceil(max)].join(",")).join(" ")}"/>`,
      ).join("");
    $("legend").innerHTML = A.map(
      (x, i) =>
        `<div class="lfKey"><span style="color:${colors[i]}">● ${name(x)}</span><b>${x.n ? x.n.toFixed(2) + " · " + t("耐污", "tolerant ") + (x.tolerant * 100).toFixed(1) + "%" : t("灭绝", "Extinct")}</b></div>`,
    ).join("");
  }
  function edit() {
    $("species").innerHTML = A.map(
      (x, i) =>
        `<option value="${i}" ${i === index ? "selected" : ""}>${name(x)}</option>`,
    ).join("");
    $("add").disabled = A.length === 8;
    $("delete").disabled = A.length === 1;
    const x = A[index];
    $("edit").innerHTML =
      `<label>${t("物种名", "Name")}<input id="rename" type="text" maxlength="20" value="${name(x)}"></label>
  <button id="stock">${t("投放", "Stock")} +5</button><button id="remove">${t("移除", "Remove")} −5</button>
  <button id="fertilize">${t("外加矿物", "Add minerals")} +50</button>
  <label><input type="checkbox" id="plant" ${x.producer ? "checked" : ""}> ${t("生产者", "Producer")}</label>
  <div id="traits"></div>${x.producer ? "" : t("食物", "Diet") + A.map((item, i) => (i === index ? "" : `<label><input type="checkbox" data-food="${i}" ${x.food.includes(i) ? "checked" : ""}> ${name(item)}</label>`)).join("")}`;
    sliders($("traits"), x, t, [["opt", "最适温度", "Optimum", 0, 40, "°C"]]);
    $("rename").onchange = (e) => {
      if (safe(e.target.value).trim()) x.zh = x.en = safe(e.target.value);
      edit();
    };
    $("plant").onchange = (e) => {
      x.producer = e.target.checked;
      x.food = [];
      edit();
    };
    $("edit")
      .querySelectorAll("[data-food]")
      .forEach(
        (box) =>
          (box.onchange = () => {
            const i = +box.dataset.food;
            x.food = box.checked
              ? [...x.food, i]
              : x.food.filter((k) => k !== i);
            draw();
          }),
      );
    $("stock").onclick = () => {
      const v = Math.min(5, s.mineral);
      if (v > 0) {
        x.tolerant = (x.tolerant * x.n + 0.1 * v) / (x.n + v);
        s.mineral -= v;
        x.n += v;
      }
      draw();
    };
    $("remove").onclick = () => {
      const v = Math.min(5, x.n);
      s.litter += v;
      x.n -= v;
      draw();
    };
    $("fertilize").onclick = () => {
      s.mineral += 50;
      record(t("外加矿物", "Mineral input"), 50, "u", { day: s.day });
      draw();
    };
    draw();
  }
  $("restore").onclick = () => {
    Object.assign(s, {
      light: 85,
      temp: 22,
      water: 78,
      pollution: 0,
      last: -1,
    });
    weather();
    draw();
  };
  $("events").onchange = (e) => (s.events = e.target.checked);
  $("species").onchange = (e) => {
    index = +e.target.value;
    edit();
  };
  $("network").onclick = (e) => {
    const node = e.target.closest("[data-n]");
    if (node) {
      index = +node.dataset.n;
      edit();
    }
  };
  $("add").onclick = () => {
    index = A.length;
    A.push({
      ...meadow().species[0],
      zh: "新种 " + (index + 1),
      en: "New " + (index + 1),
      n: 0,
    });
    s.history.forEach((row) => row.push(0));
    edit();
  };
  $("delete").onclick = () => {
    s.litter += A.splice(index, 1)[0].n;
    A.forEach(
      (x) =>
        (x.food = x.food
          .filter((k) => k !== index)
          .map((k) => (k > index ? k - 1 : k))),
    );
    s.history.forEach((row) => row.splice(index, 1));
    index = 0;
    edit();
  };
  $("snapshot").onclick = () =>
    A.forEach((x) =>
      record(name(x), x.n, "u", {
        day: s.day,
        tolerant: x.tolerant,
        light: s.light,
        temp: s.temp,
        water: s.water,
        pollution: s.pollution,
      }),
    );
  weather();
  edit();
  return onTick((dt) => {
    if (!Number.isFinite(dt) || dt > 86400)
      throw new RangeError("Invalid time step");
    s.elapsed += dt;
    if (s.elapsed >= 1) {
      while (s.elapsed >= 1) {
        nextDay(s);
        s.elapsed--;
      }
      draw();
    }
  });
}

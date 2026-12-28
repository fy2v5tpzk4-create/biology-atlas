import { baseline, physiology } from "./life.js";
import { styles, sliders } from "./lifeUI.js";

const organs = {
  brain: [
    "脑",
    "Brain",
    155,
    45,
    "神经",
    "Nervous",
    "警觉信号随压力、运动及二氧化碳上升，促进心跳和通气。",
    "Stress, exercise and rising CO₂ increase neural drive to the heart and lungs.",
  ],
  lung: [
    "肺",
    "Lungs",
    121,
    159,
    "呼吸",
    "Respiratory",
    "活动增加二氧化碳的生成，通气加快使它下降。",
    "Activity raises CO₂ production. Increased ventilation lowers CO₂.",
  ],
  heart: [
    "心脏",
    "Heart",
    182,
    186,
    "循环",
    "Circulation",
    "心率随运动和低氧反馈升高，帮助输送氧。",
    "Exercise and low oxygen raise heart rate to support oxygen delivery.",
  ],
  kidney: [
    "肾脏",
    "Kidneys",
    115,
    264,
    "排泄",
    "Excretion",
    "水分减少使抗利尿激素升高，增加水重吸收，降低尿量。",
    "Water deficit raises ADH, increasing water reabsorption and lowering urine output.",
  ],
  intestine: [
    "小肠",
    "Small intestine",
    167,
    324,
    "消化",
    "Digestion",
    "小肠吸收葡萄糖，血糖升高刺激胰岛素分泌。",
    "Glucose enters blood from the small intestine, stimulating insulin secretion.",
  ],
  pancreas: [
    "胰腺",
    "Pancreas",
    170,
    254,
    "内分泌",
    "Endocrine",
    "胰岛素促进葡萄糖摄取和储存，形成负反馈。",
    "Insulin promotes glucose uptake and storage, giving negative feedback.",
  ],
  spleen: [
    "脾",
    "Spleen",
    217,
    231,
    "免疫",
    "Immune",
    "脾参与血液免疫监视。抽象免疫应答增加代谢需求。",
    "The spleen monitors blood. A general immune response increases metabolic demand.",
  ],
  muscle: [
    "上臂肌",
    "Arm muscle",
    49,
    194,
    "运动",
    "Movement",
    "有氧活动依赖氧和葡萄糖供给。水分不足也会限制输出。",
    "Aerobic activity depends on oxygen and glucose supply. Water deficit also limits output.",
  ],
};
function anatomy(t) {
  const tone = [
    "#ec9388",
    "#ebafa4",
    "#cf5657",
    "#9d5265",
    "#f3ac81",
    "#e8bb63",
    "#9d658c",
    "#ce7368",
  ];
  const organ = (id, content) =>
    `<g data-organ="${id}" fill="url(#lf-${id})" role="button" tabindex="0" aria-label="${t(...organs[id].slice(0, 2))}">${content}</g>`;
  const mirror = (part) =>
    part + `<g transform="translate(320 0) scale(-1 1)">${part}</g>`;
  return `<defs>${Object.keys(organs)
    .map(
      (id, i) =>
        `<radialGradient id="lf-${id}" cx=".38" cy=".32" r=".78"><stop stop-color="#ffdfca"/><stop offset=".52" stop-color="${tone[i]}"/><stop offset="1" stop-color="#693148"/></radialGradient>`,
    )
    .join("")}</defs>
 <g stroke-linejoin="round" stroke-linecap="round">
 <path d="M160 12C107 11 118 70 133 86L138 91V102C115 117 71 105 54 142Q28 216 15 360L37 363L86 178Q102 217 97 282Q73 375 106 401H214Q247 375 223 282Q218 217 234 178L283 363L305 360Q292 216 266 142C249 105 205 117 182 102V91L187 86C202 70 213 11 160 12Z" fill="#e0ecee" stroke="#aac6cd"/>
 <g id="support" stroke="#9ebac2" fill="none">
 <path d="M160 65V355" stroke-width="13" stroke-dasharray="7 2"/>
 ${mirror('<path d="M155 133Q94 95 80 145L54 236L29 345M97 321Q104 372 156 358" stroke-width="9"/>')}
 ${Array.from({ length: 8 }, (_, i) => mirror(`<path d="M157 ${126 + i * 11}Q64 ${133 + i * 10} 123 ${155 + i * 10}" stroke-width="5"/>`)).join("")}
 </g>
 <g id="vessels" fill="none" stroke-width="6">
 <path stroke="#4e92c1" d="M150 355V111M51 245L75 139L150 118M267 245L245 139L150 118M115 265H207"/>
 <path id="flow" stroke="#b6444c" d="M178 187C204 145 167 142 165 174V356M165 222L171 93M165 141L89 134L51 229M165 141L236 134L267 229M113 258H202"/>
 </g>
 ${organ(
   "muscle",
   mirror(`<path d="M77 136Q41 158 49 229Q70 215 77 136"/>
 <path stroke="#963f44" fill="none" opacity=".5" d="M71 153Q54 183 50 221M72 157Q68 191 53 218M66 159Q48 182 49 203"/>`),
 )}
 ${organ(
   "brain",
   mirror(`<path d="M159 28C151 15 139 24 136 30C120 35 124 62 140 60Q155 68 159 55Z"/>
 <path fill="none" stroke="#ad6563" stroke-width="2" d="M152 28Q142 25 147 36T150 52M136 34Q139 39 134 42T138 53M146 44Q154 39 155 33M148 48Q141 51 145 57"/>`),
 )}
 ${organ(
   "kidney",
   mirror(`<path d="M133 253C142 235 106 231 103 260C99 289 136 294 133 275Q118 263 133 253"/>
 <path d="M128 260L115 249L119 261L109 263L119 267L117 276L128 267" fill="#e7c1a4"/>
 <path d="M125 262Q140 275 151 355" fill="none" stroke="#c08f66" stroke-width="3"/>`),
 )}
 <path d="M195 214Q217 242 188 252L144 263Q169 238 173 240Q188 235 178 216" fill="#f4c4aa" stroke="#c28c7d"/>
 ${organ(
   "lung",
   mirror(`<path d="M148 128C128 104 94 144 95 200Q97 225 117 210Q152 202 152 179Z"/>
 <g stroke="#af6968" fill="none"><path d="M160 105V141L123 167L111 199" stroke-width="5"/>
 <path d="M135 157L121 136M123 167L109 162M120 177L134 195M128 148L111 148M115 186L103 183" stroke-width="2"/></g>`),
 )}
 ${organ(
   "heart",
   `<path d="M154 177Q146 152 175 155Q188 155 184 179" stroke="#ad4a48" stroke-width="8" fill="none"/>
 <path d="M162 177C143 153 120 196 186 217C207 173 178 162 162 177"/>
 <path d="M147 184Q178 181 185 211M167 188L169 198M177 198L188 188" stroke="#922f36" fill="none" stroke-width="2"/>`,
 )}
 ${organ("spleen", '<path d="M201 229Q225 202 225 230Q216 253 201 249Q213 240 201 229"/>')}
 ${organ(
   "pancreas",
   `<path d="M129 260Q134 245 147 251Q166 244 177 248L205 246Q198 258 177 258Q156 268 147 264Q139 278 129 260"/>
 <path d="M135 262L195 251" stroke="#be8737"/>`,
 )}
 ${organ(
   "intestine",
   `<path d="M118 296Q209 284 187 301L130 310Q105 327 178 318Q226 326 148 336Q123 341 175 348L190 361" stroke="url(#lf-intestine)" stroke-width="13" fill="none"/>
 <path d="M105 339V288Q105 274 126 278H198Q217 278 214 295V344Q216 357 193 357Q162 353 163 380" stroke="#ae7761" stroke-width="16" fill="none" stroke-dasharray="1 12"/>`,
 )}
 </g>
 <g id="lfLabels" font-size="11" fill="#174658" pointer-events="none">
 ${Object.values(organs)
   .map(([z, e, x, y]) => {
     const left = x < 160,
       u = left ? 4 : 316,
       v = y + (z === "脾" ? -13 : 0);
     return `<path d="M${x} ${y}L${u} ${v}" stroke="#275c67" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2.3"/><text x="${u}" y="${v - 4}" text-anchor="${left ? "start" : "end"}" stroke="#fff" stroke-width="3" paint-order="stroke">${t(z, e)}</text>`;
   })
   .join("")}</g>`;
}
export function mount(el, { state: s, t, id, go, onTick, record }) {
  if (s.beat === undefined) Object.assign(s, baseline());
  s.selected = Object.hasOwn(organs, id)
    ? id
    : Object.hasOwn(organs, s.selected)
      ? s.selected
      : "heart";
  el.innerHTML =
    styles +
    `<div class="lifework"><section>
 <h3>${t("生理条件", "Physiology")}</h3><div id="lfInputs"></div>
 <button id="lfRest">${t("回到静息条件", "Resting inputs")}</button>
 <p class="lfNote">${t("虚拟稳态模型。时间压缩，数值仅表示趋势，不用于诊断。", "Compressed-time model. Trends for education only. No diagnostic use.")}</p>
 </section><section>
 <div id="lfSystems">${Object.entries(organs)
   .map(([k, v]) => `<button data-id="${k}">${t(v[4], v[5])}</button>`)
   .join("")}</div>
 <svg id="lfAnatomy" role="img" aria-label="${t("人体系统示意，使用系统按钮查看器官功能","Human systems diagram. Choose a system for organ functions.")}" style="max-height:58vh;touch-action:pan-y" viewBox="0 0 320 415">${anatomy(t)}</svg>
 <label>${t("缩放选中器官", "Zoom to organ")} <input id="lfZoom" type="range" min="1" max="3.5" step=".1" value="1"></label>
 ${[
   ["lfLabels", "标注", "Labels"],
   ["support", "骨骼", "Bones"],
   ["vessels", "血管", "Vessels"],
   ["allOrgans", "其他器官", "Other organs"],
 ]
   .map(
     ([k, z, e]) =>
       `<label style="display:inline-block;margin:5px"><input data-layer="${k}" type="checkbox" checked>${t(z, e)}</label>`,
   )
   .join("")}
 </section><section>
 <h3 id="lfFocus"></h3><p id="lfExplain"></p>
 <div id="lfLinks"><button id="lfScope">${t("显微观察", "Microscope")}</button><button id="lfDissect">${t("解剖", "Dissect")}</button></div>
 <div id="lfData"></div>
 <button id="lfRecord">${t("记录读数", "Record readings")}</button>
 <p class="lfNote">${t("× 表示相对静息基线。% 表示相对模型最大应答。", "× relative to resting baseline. % relative to model maximum response.")}</p>
 </section></div>`;
  const $ = (key) => el.querySelector("#" + key);
  const controls = [
    ["effort", "运动负荷", "Exercise", 0, 100, "%"],
    ["air", "相对可用氧", "O₂ availability", 55, 100, "%"],
    ["meal", "肠道糖负荷", "Gut glucose load", 0, 100, "%"],
    ["water", "额外饮水", "Extra water intake", 0, 100, "%"],
    ["stress", "压力", "Stress", 0, 100, "%"],
    ["challenge", "免疫刺激", "Immune stimulus", 0, 100, "%"],
  ];
  const metrics = [
    ["pulse", "心率", "Heart rate", "/min"],
    ["resp", "呼吸频率", "Breathing", "/min"],
    ["co2", "二氧化碳", "CO₂"],
    ["oxygen", "供氧充足度", "O₂ adequacy"],
    ["glucose", "血糖", "Glucose"],
    ["insulin", "胰岛素", "Insulin"],
    ["hydration", "水合水平", "Hydration"],
    ["adh", "抗利尿激素", "ADH"],
    ["urine", "尿流量", "Urine flow"],
    ["alert", "神经驱动", "Neural drive", "%"],
    ["defence", "免疫应答", "Immune response", "%"],
    ["power", "运动输出", "Work output", "%"],
  ];
  const inputs = () => sliders($("lfInputs"), s, t, controls);
  inputs();
  $("lfRest").onclick = () => {
    for (const [key] of controls) s[key] = baseline()[key];
    inputs();
  };
  function zoom() {
    const [, , x, y] = organs[s.selected],
      r = 1 / Number($("lfZoom").value);
    $("lfAnatomy").setAttribute(
      "viewBox",
      [x * (1 - r), y * (1 - r), 320 * r, 415 * r].join(" "),
    );
  }
  function select(k) {
    s.selected = k;
    const [z, e, , , , , zh, en] = organs[k];
    $("lfFocus").textContent = t(z, e);
    $("lfExplain").textContent = t(zh, en);
    $("lfDissect").hidden = ![
      "heart",
      "lung",
      "kidney",
      "brain",
      "intestine",
    ].includes(k);
    $("lfLinks").hidden = $("lfDissect").hidden && k !== "muscle";
    el.querySelectorAll("[data-id]").forEach((b) =>
      b.classList.toggle("active", b.dataset.id === k),
    );
    el.querySelectorAll("[data-organ]").forEach((g) => {
      g.classList.toggle("active", g.dataset.organ === k);
      g.style.display =
        g.dataset.organ === k ||
        el.querySelector('[data-layer="allOrgans"]').checked
          ? ""
          : "none";
    });
    zoom();
  }
  $("lfZoom").oninput = zoom;
  el.querySelectorAll("[data-layer]").forEach(
    (b) =>
      (b.onchange = () => {
        if (b.dataset.layer === "allOrgans") select(s.selected);
        else $(b.dataset.layer).style.display = b.checked ? "" : "none";
      }),
  );
  el.querySelectorAll("[data-id],[data-organ]").forEach((b) => {
    b.onclick = () => select(b.dataset.id || b.dataset.organ);
    if (b.dataset.organ)
      b.onkeydown = (e) => {
        if (e.key === "Enter") b.onclick();
      };
  });
  $("lfScope").onclick = () => go("scope", s.selected);
  $("lfDissect").onclick = () => go("dissect", s.selected);
  $("lfData").innerHTML = metrics
    .map(
      ([key, z, e]) =>
        `<div class="lfKey">${t(z, e)}<b id="lf-${key}-val"></b></div>`,
    )
    .join("");
  function render() {
    for (const [key, , , unit = "×"] of metrics)
      $("lf-" + key + "-val").textContent =
        (s[key] * (unit === "%" ? 100 : 1)).toFixed(unit === "×" ? 2 : 1) +
        " " +
        unit;
    function scale(id, x, y, r) {
      el.querySelector('[data-organ="' + id + '"]').setAttribute(
        "transform",
        `translate(${x} ${y}) scale(${r}) translate(${-x} ${-y})`,
      );
    }
    scale(
      "heart",
      167,
      190,
      1 - 0.115 * Math.max(0, Math.sin(s.beat * Math.PI * 2)),
    );
    scale("lung", 160, 126, 1 - 0.045 * Math.cos(s.breath * Math.PI * 2));
    el.querySelector('[data-organ="muscle"]').style.opacity =
      0.65 + 0.35 * s.power;
    $("flow").style.strokeWidth = 4 + (2 * s.pulse) / 70;
  }
  $("lfRecord").onclick = () => {
    for (const [key, z, e, unit = "×"] of metrics)
      record(
        t(z, e),
        s[key] * (unit === "%" ? 100 : 1),
        unit,
        Object.fromEntries(controls.map(([k]) => [k, s[k]])),
      );
  };
  select(s.selected);
  render();
  return onTick((dt) => {
    physiology(s, dt);
    render();
  });
}

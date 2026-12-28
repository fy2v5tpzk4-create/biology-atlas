import { replay } from "./replay.js";
import { zipSync, strToU8 } from "fflate";
import { stats } from "./core.js";
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const fmt = (x) => (x == null ? "—" : Number(x.toPrecision(5)));
export function download(name, data, type = "text/plain") {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function csv(table) {
  return (
    "\ufeff" +
    table
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              (typeof v === "string" && /^\s*[=+@\-\t\r]/.test(v) ? "'" : "") +
              String(v).replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
export function word(table, summary) {
  const paragraph = (text) =>
    '<w:p><w:r><w:t xml:space="preserve">' + esc(text) + "</w:t></w:r></w:p>";
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipSync({
    "[Content_Types].xml": strToU8(
      xml +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    "_rels/.rels": strToU8(
      xml +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    "word/document.xml": strToU8(
      xml +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        paragraph("Biology Atlas") +
        paragraph(summary) +
        '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tblGrid>' +
        table[0].map(() => '<w:gridCol w:w="1300"/>').join("") +
        "</w:tblGrid>" +
        table
          .map(
            (row) =>
              "<w:tr>" +
              row.map((v) => "<w:tc>" + paragraph(v) + "</w:tc>").join("") +
              "</w:tr>",
          )
          .join("") +
        "</w:tbl></w:body></w:document>",
    ),
  });
}
export function chart(rows) {
  const s = stats(rows);
  if (!s) return "";
  let a = Infinity,
    b = -Infinity,
    l = Infinity,
    h = -Infinity;
  for (const r of rows) {
    a = Math.min(a, r.time);
    b = Math.max(b, r.time);
    l = Math.min(l, r.value - r.error);
    h = Math.max(h, r.value + r.error);
  }
  if (a === b) b = a + 1;
  if (l === h) {
    l--;
    h++;
  }
  const x = (v) => 90 + (630 * (v - a)) / (b - a),
    y = (v) => 222 - (196 * (v - l)) / (h - l);
  const points = rows.map((r) => x(r.time) + "," + y(r.value)).join(" ");
  return `<svg viewBox="0 0 780 265" font-size="13" fill="#305267"><defs><clipPath id="plot"><rect x="88" y="23" width="636" height="202"/></clipPath></defs>
 ${[0, 0.25, 0.5, 0.75, 1].map((d) => `<path stroke="#dbe8ed" d="M90 ${222 - 196 * d}h630"/><text x="83" y="${226 - 196 * d}" text-anchor="end">${fmt(l + d * (h - l))}</text><text text-anchor="middle" x="${90 + d * 630}" y="248">${fmt(a + d * (b - a))} s</text>`).join("")}
 <g clip-path="url(#plot)"><polyline fill="none" stroke="#009282" stroke-width="2" points="${points}"/>
 ${s.slope == null ? "" : `<path stroke="#db7637" stroke-width="2" stroke-dasharray="6 4" d="M90 ${y(s.intercept + a * s.slope)}L720 ${y(s.intercept + b * s.slope)}"/>`}
 ${rows.map((r) => `<path d="M${x(r.time) - 4} ${y(r.value - r.error)}h8m-4 0V${y(r.value + r.error)}m-4 0h8" stroke="#174e79"/><circle cx="${x(r.time)}" cy="${y(r.value)}" r="3" fill="#00796a"/>`).join("")}</g></svg>`;
}
export function report(el, state, t, analysis) {
  const all = state.records;
  if (!all.length) {
    el.insertAdjacentHTML(
      "beforeend",
      t(
        "暂无记录。请在实验中采样或完成一次测量。",
        "No records yet. Take a sample or complete a measurement.",
      ),
    );
    return;
  }
  const key = (r) =>
    JSON.stringify([
      r.mode,
      r.label,
      r.unit,
      ...(r.mode === "bench" ? ["#" + r.details.uid] : []),
    ]);
  const groups = [...new Set(all.map(key))].reverse();
  el.insertAdjacentHTML(
    "beforeend",
    `<div class="line controls"><select aria-label="${t("数据系列", "Series")}" id="series"><option value="-1">${t("全部记录", "All records")}</option>${groups.map((k, i) => `<option value="${i}">${esc(JSON.parse(k).join(" · "))}</option>`).join("")}</select><button>CSV</button><button>JSON</button><button>HTML</button><button>Word</button><button>PDF</button></div><div class="line controls"><button id="replay">${t("回放记录", "Replay records")}</button><input type="range" min="1" id="pos" aria-label="${t("回放位置", "Replay position")}"><span></span></div><article></article>`,
  );
  const series = el.querySelector("#series"),
    pos = el.querySelector("#pos"),
    article = el.querySelector("article"),
    play = el.querySelector("#replay");
  let rows, visible, table, summary, timer;
  const update = () => {
    visible = rows.slice(0, +pos.value);
    pos.nextElementSibling.textContent = visible.length + " / " + rows.length;
    table = [
      t(
        ["时间 s", "模式", "项目", "值", "单位", "±", "详情", "来源"],
        [
          "Time s",
          "Mode",
          "Variable",
          "Value",
          "Unit",
          "±",
          "Details",
          "Source",
        ],
      ),
      ...visible.map((r) => [
        r.time,
        r.mode,
        r.label,
        r.value,
        r.unit,
        r.error,
        typeof r.details === "string" ? r.details : JSON.stringify(r.details),
        t("教学模拟记录", "Simulation log"),
      ]),
    ];
    const single = series.value !== "-1" || groups.length === 1,
      s = stats(visible);
    summary = single
      ? `${visible[0].label} (${visible[0].unit}) · n = ${visible.length} · ${t("均值", "Mean")} ${fmt(s.mean)} · SD ${fmt(s.sd)} · ${t("斜率", "Slope")} ${fmt(s.slope)}/s · R² ${fmt(s.r2)}`
      : t(
          "选择单个项目进行时间序列分析",
          "Select a variable for time series analysis",
        );
    article.innerHTML =
      "<p>" +
      t(
        "教学模拟与练习记录，非实测数据。",
        "Simulation and practice log. No empirical data.",
      ) +
      "</p>" +
      replay(visible.at(-1), t) +
      "<p>" +
      esc(summary) +
      "</p>" +
      (single ? "<figure>" + chart(visible) + "</figure>" : "") +
      "<table>" +
      table
        .map(
          (row, i) =>
            "<tr>" +
            row
              .map((v) =>
                i ? "<td>" + esc(v) + "</td>" : "<th>" + esc(v) + "</th>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</table>";
  };
  series.onchange = () => {
    clearInterval(timer);
    rows =
      series.value === "-1"
        ? all
        : all.filter((r) => key(r) === groups[series.value]);
    pos.max = pos.value = String(rows.length);
    pos.value = pos.max;
    update();
  };
  if (analysis) series.value = "0";
  series.onchange();
  pos.oninput = () => {
    clearInterval(timer);
    update();
  };
  play.onclick = () => {
    clearInterval(timer);
    pos.value = "1";
    update();
    timer = setInterval(() => {
      if (!el.open || +pos.value >= rows.length) return clearInterval(timer);
      pos.stepUp();
      update();
    }, 500);
  };
  el.addEventListener("close", () => clearInterval(timer), { once: true });
  const exportFns = [
    () => download("atlas.csv", csv(table), "text/csv"),
    () =>
      download(
        "atlas.json",
        JSON.stringify(
          visible.map((r) => ({
            ...r,
            source: "Biology Atlas · simulation log",
          })),
          null,
          2,
        ),
        "application/json",
      ),
    () =>
      download(
        "atlas.html",
        '<!doctype html><meta charset="utf-8"><title>Biology Atlas</title><style>body{font:16px system-ui;margin:5%}td,th{padding:6px;border-bottom:1px solid #bcc}svg{width:100%;max-height:360px}</style><h1>Biology Atlas</h1>' +
          article.innerHTML,
        "text/html",
      ),
    () =>
      download(
        "atlas.docx",
        word(table, summary),
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    () => window.print(),
  ];
  el.querySelectorAll("#series ~ button").forEach(
    (b, i) => (b.onclick = exportFns[i]),
  );
}

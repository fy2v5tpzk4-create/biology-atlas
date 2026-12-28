import { catalog, hue, materials } from "./benchModel.js";
import { samples } from "./dissectData.js";
let seq = 0;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const vessels = {
  beaker: "M16 20H79V86Q79 91 74 91H27Q21 91 21 86V28Z",
  tube: "M38 9H62V79A12 12 0 0 1 38 79Z",
  flask: "M39 9H61V35L88 83Q92 91 80 91H20Q8 91 12 83L39 35Z",
  dish: "M7 44H93V64Q50 77 7 64Z",
  cylinder: "M31 8H64V85H75V92H25V85H36V15Z",
  boil: "M32 9H68V74A18 18 0 0 1 32 74Z",
  tray: "M4 36H96L90 76H10Z",
  cuvette: "M30 15H70V90H30Z",
};
export function art(id, a) {
  const d = catalog[id],
    g = "ba" + ++seq;
  const path = (p, c = "none", s = "#396278", w = 1.6) =>
    '<path d="' +
    p +
    '" fill="' +
    c +
    '" stroke="' +
    s +
    '" stroke-width="' +
    w +
    '" />';
  const rec = (x, y, w, h, c, r = 3) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '" stroke="#396278" stroke-width="1.5"/>';
  const dot = (x, y, r, c) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const label = (str, y, size = 10, c = "#183f52") =>
    '<text x="50" y="' +
    y +
    '" fill="' +
    c +
    '" font-family="system-ui" text-anchor="middle" font-size="' +
    size +
    '" font-weight="700">' +
    str +
    "</text>";
  const ticks = (x, y, n, dy = 5) =>
    repeat(n, (i) =>
      path(
        "M" + x + " " + (y + i * dy) + "h" + (i % 2 ? 5 : 10),
        "none",
        "#456d7b",
        1,
      ),
    );
  const glass = "url(#" + g + ")";
  let out =
    '<defs><linearGradient id="' +
    g +
    '"><stop stop-color="#95c1d8" stop-opacity=".7"/><stop offset=".18" stop-color="#fff" stop-opacity=".8"/><stop offset=".45" stop-color="#e6f6ff" stop-opacity=".3"/><stop offset="1" stop-color="#8dbbd0" stop-opacity=".8"/></linearGradient></defs>';
  if (d.cap) {
    const p = vessels[id],
      fill = a ? a.volume / d.cap : 0.43,
      y =
        id === "dish"
          ? 68 - fill * 22
          : id === "tray"
            ? 76 - fill * 40
            : 91 - fill * (id === "beaker" ? 69 : 81);
    out +=
      path(p, glass) +
      '<clipPath id="' +
      g +
      'p">' +
      path(p) +
      '</clipPath><g clip-path="url(#' +
      g +
      'p)">';
    if (fill > 0)
      out +=
        '<rect x="0" width="100" y="' +
        y +
        '" height="100" fill="' +
        (a ? hue(a) : "#58cabb") +
        '" opacity=".83"/>' +
        path("M5 " + y + "h90", "none", "#fff", 2);
    out += path("M44 2V85 M26 7V87", "none", "#fff9", 3) + "</g>" + path(p);
    if (id === "dish")
      out +=
        '<ellipse cx="50" cy="44" rx="43" ry="8" fill="' +
        glass +
        '" stroke="#396278"/>';
    else if (id !== "tray")
      out += ticks(
        id === "beaker" ? 63 : 49,
        id === "flask" ? 60 : 28,
        id === "flask" ? 5 : 11,
      );
  } else if (d.solute) {
    const cap = d.group === 9 ? "#254a5e" : "#297f86";
    out +=
      path(
        "M37 19H63V30Q78 33 78 45V86Q78 92 72 92H28Q22 92 22 86V45Q22 33 37 30Z",
        glass,
      ) +
      rec(
        25,
        90 - (a ? a.stock : 100) * 0.49,
        50,
        (a ? a.stock : 100) * 0.49,
        d.color,
        4,
      ) +
      rec(34, 9, 32, 15, cap) +
      repeat(7, (i) =>
        path("M" + (38 + i * 4) + " 11v10", "none", "#ffffff55", 1),
      ) +
      rec(24, 49, 52, 28, "#fff9e9", 1) +
      label(id === "water" ? "H₂O" : id.slice(0, 4).toUpperCase(), 62) +
      label("100 mL", 72, 7) +
      path("M30 38V86", "none", "#fff6", 4);
  } else if (d.dose) {
    out +=
      '<g transform="rotate(26 50 50)">' +
      (id === "drop"
        ? rec(40, 4, 20, 32, "#ed845e", 9)
        : id === "syringe"
          ? path("M40 6H60M50 6V30M34 22H66", "none", "#375668", 4)
          : id === "micro"
            ? rec(40, 4, 20, 44, "#2266a0") + rec(47, 1, 6, 9, "#fcc751")
            : rec(45, 5, 10, 30, glass)) +
      path(
        "M42 30H58V72L52 82V94H48V82L42 72Z",
        a?.load ? catalog[a.load].color : glass,
      ) +
      ticks(43, 39, 7) +
      (id === "burette" ? rec(35, 69, 30, 6, "#167e84") : "") +
      "</g>";
  } else if (id === "dissect") {
    out +=
      rec(11, 81, 78, 11, "#365767") +
      rec(67, 15, 10, 67, "#99bfd5") +
      rec(46, 31, 38, 13, "#1e566b") +
      path("M19 22L61 22L55 55H27Z", "#118b82") +
      path("M23 8L31 26M58 8L51 26M42 53V65", "none", "#243e54", 13) +
      dot(73, 37, 7, "#d5e7f2") +
      rec(22, 77, 39, 6, "#daeddf");
  } else if (id === "scope") {
    out +=
      path(
        "M24 88H84M63 86C101 44 57 28 51 27M18 66H64",
        "none",
        "#214d65",
        9,
      ) +
      path("M65 8L37 52", "none", "#0e9485", 15) +
      path("M69 4L60 19M39 51L34 58", "none", "#24465b", 11) +
      dot(74, 51, 9, "#97bdd4") +
      dot(74, 51, 5, "#315965");
  } else if (id === "lamp") {
    out +=
      path("M20 87H64M43 86L22 41L52 21", "none", "#31566d", 7) +
      dot(22, 41, 7, "#d2993d") +
      dot(71, 41, 13, "#ffe194") +
      path("M44 26Q51 5 64 11L89 25L55 55Z", "#05a491");
  } else if (id === "fan") {
    out +=
      rec(46, 44, 8, 44, "#6b8fa1") +
      rec(19, 87, 62, 7, "#215167") +
      dot(50, 43, 38, "#2f546b") +
      dot(50, 43, 35, "#ecfeff") +
      repeat(
        4,
        (i) =>
          '<g transform="rotate(' +
          90 * i +
          ' 50 43)">' +
          path("M50 43Q28 14 48 13T50 43", "#0d988a") +
          "</g>",
      ) +
      dot(50, 43, 7, "#2c4e66");
  } else if (id === "thermo") {
    out +=
      rec(42, 6, 16, 70, "white", 8) +
      dot(50, 78, 14, "#3d566f") +
      dot(50, 78, 12, "#ec5241") +
      path("M50 80V29", "none", "#ec5241", 5) +
      ticks(60, 13, 10);
  } else if (id === "ruler" || id === "caliper") {
    out +=
      '<g transform="rotate(30 50 50)">' +
      rec(39, 1, 22, 98, "#e6ca82") +
      ticks(40, 5, 22, 4) +
      (id === "caliper"
        ? rec(22, 3, 46, 7, "silver") + rec(23, 42, 45, 13, "silver")
        : "") +
      "</g>";
  } else if (id === "timer") {
    out +=
      rec(43, 4, 14, 16, "#173c4b") +
      dot(50, 55, 39, "#176c75") +
      dot(50, 55, 33, "white") +
      repeat(
        12,
        (i) =>
          '<g transform="rotate(' +
          i * 30 +
          ' 50 55)">' +
          path("M50 25v5") +
          "</g>",
      ) +
      path("M50 31V55L67 62", "none", "#e05d37", 3);
  } else if (d.group <= 3) {
    const wide = ["bath", "balance", "colorimeter", "mist"].includes(id);
    if (id === "balance") {
      out +=
        rec(9, 47, 82, 39, "#236577", 7) +
        rec(14, 43, 72, 15, "#b6d3db", 4) +
        rec(43, 31, 14, 13, "#8099a8") +
        path("M6 24L94 24L86 34H14Z", glass) +
        rec(26, 62, 48, 17, "#dcf2cb") +
        label("0.00 g", 74) +
        dot(82, 70, 4, "#efa549");
    } else if (id === "potometer" || id === "respirometer") {
      out +=
        rec(10, 41, 27, 48, glass) +
        rec(9, 36, 29, 9, "#356478") +
        path("M24 36V26H49V65H94", "none", "#387a9c", 7) +
        path("M24 36V26H49V65H94", "none", "#d8ffff", 4) +
        dot(75, 65, 3, "#d85c37") +
        repeat(9, (i) => path("M" + (51 + i * 5) + " 71v" + (i % 2 ? 5 : 9)));
      out +=
        id === "potometer"
          ? path(
              "M14 41V17Q2 13 4 5Q23 6 14 17Q20 7 35 12Q29 24 14 17",
              "#82bf50",
            ) + rec(14, 54, 19, 31, "#8acde8")
          : repeat(8, (i) =>
              dot(16 + (i % 3) * 7, 82 - Math.floor(i / 3) * 9, 4, "#8aa651"),
            );
    } else if (id === "wind" || id === "humidity" || id === "lux") {
      out +=
        rec(32, 40, 36, 53, "#28798a", 8) +
        rec(35, 54, 30, 18, "#e0f3bc") +
        label(d.unit, 67) +
        dot(50, 81, 5, "orange") +
        dot(50, 26, 23, "#284866") +
        dot(50, 26, 19, "#fff");
      if (id === "wind")
        out += repeat(
          6,
          (i) =>
            '<g transform="rotate(' +
            i * 60 +
            ' 50 26)">' +
            path("M50 26Q39 16 48 9Q58 9 50 26", "#5cb9c4") +
            "</g>",
        );
      if (id === "humidity")
        out += path("M50 11Q31 37 50 39Q69 37 50 11", "#3c9fc9");
      if (id === "lux")
        out += dot(50, 26, 14, "#ffc245") + dot(46, 22, 6, "#fff8d3");
    } else if (id === "mist") {
      out +=
        rec(20, 39, 60, 51, "#b0e6ed", 15) +
        rec(21, 75, 58, 15, "#537391") +
        dot(50, 82, 5, "white") +
        rec(36, 32, 28, 8, "#215675") +
        path(
          "M40 28Q28 14 40 6M50 28Q38 14 50 6M60 28Q48 14 60 6",
          "none",
          "#51a7c0",
          4,
        );
    } else if (id === "area") {
      out +=
        rec(7, 20, 86, 67, "#327085") +
        rec(12, 26, 76, 42, "#dbe8d2") +
        path("M18 60Q26 13 82 34Q70 66 18 60Z", "#88b944") +
        path("M15 62L74 35M51 25V68", "none", "#da704a", 2) +
        label("cm²", 82, 11, "white");
    } else if (id === "colorimeter" || id === "bath") {
      out +=
        rec(8, 37, 84, 48, "#256783") +
        rec(6, 29, 88, 16, "#b9dae2") +
        rec(23, 51, 54, 22, "#d4ecbd") +
        label(id === "bath" ? "°C" : "AU", 67) +
        dot(84, 61, 4, "#ffaa31");
      out +=
        id === "bath"
          ? repeat(4, (i) => rec(15 + i * 19, 14, 13, 25, glass))
          : rec(40, 9, 20, 30, "#bd94df");
    } else {
      const tips = {
        oxygen: ["O₂", 11, 30],
        carbon: ["CO₂", 18, 24],
        volume: ["mL", 6, 50],
        ph: ["pH", 10, 45],
        salinity: ["NaCl", 15, 35],
        glucose: ["GLU", 17, 18],
        starchSensor: ["STA", 13, 28],
        protein: ["PRO", 14, 40],
        buffer: ["pH ±", 20, 30],
      };
      const [title, width, height] = tips[id];
      out +=
        path("M36 29V20C36 2 80 2 80 25", "none", "#526e80", 3) +
        rec(10, 24, 53, 65, "#205a72", 9) +
        rec(16, 33, 41, 22, "#deecb6") +
        '<g transform="translate(-14 0)">' +
        label(title, 48, 12) +
        label(d.unit || "±", 68, 10, "white") +
        "</g>" +
        dot(30, 78, 4, "#ffb62a") +
        dot(44, 78, 4, "#69ceb8") +
        rec(72, 24, 16, 22, "#407590") +
        rec(80 - width / 2, 43, width, height, glass) +
        ticks(74, 46, Math.floor(height / 6));
    }
  } else if (d.group === 5) {
    const sample = samples.find((x) => x.id === id);
    if (sample)
      out +=
        '<g transform="scale(.3125)">' +
        path(
          sample.outline,
          materials.indexOf(d) > 8 ? "#97ca75" : "#eba797",
          "#954d43",
          4,
        ) +
        path(sample.veins, "none", "#975e4e", 3) +
        sample.parts
          .map(
            (p) =>
              path(
                p.d,
                [
                  "#df827f",
                  "#69adcb",
                  "#e2a57e",
                  "#eac468",
                  "#e7dcc0",
                  "#86b68a",
                  "#b76162",
                ][p.color],
                "#68413f",
                3,
              ) + path(p.lines, "none", "#784d55", 2),
          )
          .join("") +
        "</g>";
    else
      out += repeat(
        6,
        (i) =>
          rec(
            15 + (i % 2) * 35,
            14 + 24 * Math.floor(i / 2),
            35,
            24,
            "#dca7be",
          ) + dot(28 + (i % 2) * 35, 26 + 24 * Math.floor(i / 2), 4, "#894b74"),
      );
  } else if (d.area) {
    const stem = (p, w = 3) => path(p, "none", "#477536", w);
    const leaf = (p, c = "#6baf47") => path(p, c, "#32693d", 1.3);
    const vein = (p) => path(p, "none", "#dbea8c", 1.2);
    const sprig = (i, y, s = 1, angle = 0) =>
      '<g transform="translate(50 ' +
      y +
      ") scale(" +
      (i % 2 ? s : -s) +
      " " +
      s +
      ") rotate(" +
      angle +
      ')">';
    if (id === "cactus") {
      out +=
        leaf(
          "M38 93V69Q10 67 10 48V28C10 18 26 18 26 30V44Q26 53 38 52V21C38 1 62 1 62 21V60Q74 59 74 49V39C74 25 90 27 90 39V56Q88 74 62 76V93Z",
          "#68a774",
        ) +
        vein("M44 90V21Q50 2 56 21V90M15 30V48Q15 60 34 62M82 38V58L68 67") +
        repeat(13, (i) =>
          path(
            "M" + (48 + (i % 2) * 5) + " " + (17 + i * 6) + "l-3 -4m3 4l3 -4",
            "none",
            "#f6e19f",
            1.6,
          ),
        );
    } else if (id === "maize" || id === "grass") {
      if (id === "maize")
        out +=
          stem("M50 95V25", 5) +
          repeat(
            5,
            (i) =>
              sprig(i, 88 - i * 14, 1 - i * 0.098) +
              leaf("M0 0Q12 -60 47 -27Q20 -39 0 0Z") +
              vein("M3 -8Q24 -46 44 -29") +
              "</g>",
          );
      else
        out += repeat(
          11,
          (i) =>
            '<g transform="translate(' +
            (31 + i * 4) +
            " 93) rotate(" +
            (i - 5) * 4 +
            ") scale(1 " +
            (0.6 + ((i * 7) % 11) / 22) +
            ')">' +
            leaf(
              "M-3 0Q-8 -52 6 -80Q1 -56 4 0Z",
              i % 2 ? "#7cb946" : "#98ca49",
            ) +
            "</g>",
        );
    } else if (id === "spinach") {
      out += repeat(
        5,
        (i) =>
          '<g transform="translate(50 95) rotate(' +
          (i - 2) * 16 +
          ") scale(" +
          (1 - Math.abs(i - 2) * 0.12) +
          ')">' +
          leaf("M0 -14C-31 -15 -28 -74 0 -88C20 -84 37 -23 0 -14", "#3e924c") +
          vein("M0 -1V-81M0 -33L-16 -47M0 -52L-12 -67M0 -40L15 -54") +
          "</g>",
      );
    } else if (id === "fern" || id === "elodea") {
      out +=
        stem("M50 96V8") +
        repeat(
          22,
          (i) =>
            sprig(
              i,
              83 - Math.floor(i / 2) * 6.5,
              (id === "fern" ? 1 : 0.61) * (1 - i / 34),
              id === "fern" ? 0 : -20,
            ) +
            leaf(
              "M0 0Q8 -19 43 -21Q34 -4 0 0Z",
              i % 2 ? "#4b9d50" : "#8abc42",
            ) +
            vein("M1 -1L37 -18") +
            "</g>",
        );
      if (id === "elodea")
        out += repeat(
          6,
          (i) =>
            sprig(i, 84 - i * 12, 0.48, -43) +
            leaf("M0 0Q7 -26 40 -25Q39 -6 0 0Z", "#a2d878") +
            "</g>",
        );
    } else {
      const shapes = {
        mint: "M0 0L3 -13L9 -12L9 -22L16 -21L21 -29L27 -27L42 -32L40 -19L35 -19L34 -10L27 -11L22 -4L16 -7L10 -2Z",
        oak: "M0 0C-3 -15 12 -7 9 -17C8 -28 23 -14 20 -26C18 -40 32 -25 31 -35C32 -48 48 -43 43 -33C37 -23 49 -23 45 -17C39 -10 29 -20 32 -10Q36 -1 22 -8Q16 3 0 0Z",
        ivy: "M0 0L1 -19L14 -17L16 -35L24 -25L46 -37L38 -15L44 -7L24 -8L18 5Z",
        bean: "M0 0C-7 -21 18 -35 45 -29C38 -3 24 9 0 0Z",
        basil: "M0 0C-4 -29 30 -41 42 -28C39 -6 21 8 0 0Z",
        sunflower: "M0 0C-3 -19 25 -26 42 3C24 16 9 21 0 0Z",
      };
      out += stem("M50 94V24", id === "oak" ? 5 : 3);
      const paired = id === "mint" || id === "basil";
      const n = id === "sunflower" || id === "bean" ? 2 : paired ? 6 : 4;
      out += repeat(
        n,
        (i) =>
          sprig(
            i,
            79 - (paired ? Math.floor(i / 2) * 24 : i * 13),
            1 - i * 0.075,
          ) +
          leaf(shapes[id], i % 2 ? "#458b49" : "#76b748") +
          vein(
            id === "sunflower"
              ? "M0 0L37 2"
              : "M0 0L36 -26M12 -9L12 -19M21 -15L29 -13M23 -16L25 -24",
          ) +
          "</g>",
      );
      if (id === "bean")
        out +=
          sprig(1, 46, 0.85, -53) +
          leaf(shapes.bean) +
          vein("M0 0L36 -24") +
          "</g>" +
          dot(44, 86, 6, "#b5ca6b") +
          dot(55, 86, 5, "#839448");
      if (id === "sunflower")
        out +=
          repeat(
            17,
            (i) =>
              '<g transform="rotate(' +
              (i * 360) / 17 +
              ' 50 31)">' +
              path("M47 20Q39 9 50 2Q60 10 53 20Z", "#fcd346", "#c98919") +
              "</g>",
          ) +
          dot(50, 31, 16, "#84451b") +
          repeat(30, (i) =>
            dot(
              50 + Math.sqrt(i) * 2.5 * Math.sin(i * 2.4),
              31 + Math.sqrt(i) * 2.5 * Math.cos(i * 2.4),
              1.4,
              "#dc9948",
            ),
          );
    }
  } else {
    const fruit = (p, c, edge = "#76512b", w = 1.6) => path(p, c, edge, w);
    const line = (p, c = "#865329", w = 2) => path(p, "none", c, w);
    const shine = (p) => line(p, "#fff9", 3);
    const crown = line(
      "M50 39L43 7M48 33L31 13M50 30L66 6M48 32L55 10",
      "#639538",
      5,
    );
    const stalk =
      line("M50 33Q47 17 61 7", "#754423", 4) +
      fruit("M50 21Q28 26 22 7Q40 5 50 21", "#589846", "#347145");
    const ellipse = (x, y, rx, ry, c, s = "#97663b", angle = 0) =>
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      rx +
      '" ry="' +
      ry +
      '" fill="' +
      c +
      '" stroke="' +
      s +
      '" transform="rotate(' +
      angle +
      " " +
      x +
      " " +
      y +
      ')"/>';
    if (id === "potato") {
      out +=
        fruit(
          "M8 55C7 35 23 33 32 23Q46 10 65 18Q88 23 92 49C99 75 73 87 47 83Q14 85 8 55",
          "#d7a65d",
        ) +
        fruit(
          "M11 59Q29 82 70 69Q87 64 92 49Q93 89 44 82Q17 83 11 59",
          "#bc8548",
          "none",
        ) +
        repeat(20, (j) =>
          dot(
            22 + ((j * 37) % 58),
            32 + ((j * 7) % 38),
            (j % 3) * 0.8 + 0.4,
            "#8e592583",
          ),
        ) +
        shine("M29 36Q46 19 60 23");
    } else if (id === "rice" || id === "lentil" || id === "oat") {
      const grains = {
        rice: [3, 7, "#fff9eb", "#cdc1a8"],
        lentil: [7, 5, "#cd7948", "#875131"],
        oat: [4, 10, "#e8c27e", "#bf8d48"],
      }[id];
      out +=
        fruit("M7 44Q16 87 50 87T93 44Z", "#8cbccc", "#466e85") +
        ellipse(50, 44, 43, 13, "#335a78", "#446878") +
        repeat(68, (i) => {
          const x = 50 + Math.cos(i * 2.4) * 4.3 * Math.sqrt(i),
            y = 38 + Math.sin(i * 2.4) * 2.15 * Math.sqrt(i);
          return ellipse(x, y, ...grains, ((i * 17) % 123) - 60);
        }) +
        shine("M20 61Q28 75 43 78");
    } else if (id === "bread") {
      out +=
        fruit("M18 86V46C-23 5 123 4 82 46V86Z", "#b4692e") +
        fruit("M24 80V44C-15 11 115 10 76 44V80Z", "#ffe6b6", "#e6b269") +
        repeat(19, (i) =>
          dot(
            30 + ((i * 19) % 42),
            31 + ((i * 11) % 45),
            1 + (i % 3),
            "#deb074",
          ),
        );
    } else if (id === "cracker") {
      out +=
        fruit("M13 24L70 11L89 73L30 90Z", "#c67c37") +
        rec(15, 18, 69, 64, "#f3ca7a", 9) +
        repeat(16, (i) =>
          dot(28 + (i % 4) * 14, 30 + Math.floor(i / 4) * 13, 2.3, "#af6e30"),
        );
    } else if (id === "banana") {
      out +=
        fruit(
          "M8 37C31 62 66 66 79 21L78 12L87 10L87 24C107 85 30 99 8 37Z",
          "#ffdb36",
        ) +
        shine("M20 49C47 77 84 59 84 29") +
        line("M9 37L13 43M78 12L87 10", "#675021", 5);
    } else if (id === "apple") {
      out +=
        fruit(
          "M50 30C1 7 8 79 31 90Q40 95 50 90Q65 94 72 86C96 48 84 11 50 30Z",
          "#dc4944",
          "#a62a29",
        ) +
        stalk +
        shine("M24 51Q22 32 38 34");
    } else if (id === "pear") {
      out +=
        fruit(
          "M33 35C30 44 13 52 17 72Q24 98 57 92C86 90 92 69 71 47Q64 40 62 26Q42 8 33 35Z",
          "#bfc947",
        ) +
        stalk +
        shine("M24 69Q24 57 34 51");
    } else if (id === "carrot") {
      out +=
        crown +
        fruit("M26 35Q41 20 72 34Q74 55 46 95Q30 76 26 35Z", "#f78531") +
        line("M28 44L45 43M55 56L67 57M37 73H47", "#b9531a") +
        shine("M34 47L42 68");
    } else if (id === "turnip" || id === "beet") {
      out +=
        crown +
        fruit(
          "M21 40Q44 17 78 36Q96 65 55 81L50 95L44 80Q7 63 21 40Z",
          id === "turnip" ? "#fff6e6" : "#9d2753",
        ) +
        fruit(
          "M19 43Q26 13 78 35L82 48Q44 57 19 43",
          id === "turnip" ? "#bf77ae" : "#c13459",
          "none",
        ) +
        shine("M27 52Q30 66 42 69");
    } else if (id === "cucumber") {
      out +=
        fruit("M13 67L62 14Q92 9 91 38L43 87Z", "#36783b", "#275325") +
        line("M35 72L85 24M22 68L72 16", "#88bd50") +
        ellipse(32, 74, 23, 17, "#d6eea4", "#3b7336", 29) +
        repeat(9, (i) =>
          ellipse(
            32 + Math.cos(i * 0.7) * 12,
            74 + Math.sin(i * 0.7) * 8,
            2,
            4,
            "#fff5cb",
            "#8cad63",
            i * 40,
          ),
        );
    } else if (id === "celery") {
      out += repeat(
        3,
        (i) =>
          '<g transform="rotate(' +
          (i - 1) * 17 +
          ' 50 90)">' +
          fruit("M39 90L47 24H52L62 90Z", "#c3df83", "#639947") +
          line("M50 27V85", "#7bb050") +
          fruit(
            "M50 29L34 24L38 17L45 17L51 4L57 16L65 15L60 27Z",
            "#62a448",
            "#3b763b",
          ) +
          "</g>",
      );
    } else if (id === "tomato") {
      out +=
        ellipse(50, 57, 39, 34, "#e9452c", "#af3425") +
        fruit(
          "M50 28L55 8L59 25L82 16L65 33L71 44L50 34L31 46L39 31L21 19Z",
          "#519547",
          "#387139",
        ) +
        shine("M20 59Q19 46 29 41");
    } else if (id === "grape") {
      out +=
        stalk +
        repeat(10, (i) => {
          const x = [21, 41, 61, 81, 31, 51, 71, 41, 61, 51][i],
            y = [33, 30, 33, 34, 49, 48, 51, 65, 68, 81][i];
          return (
            ellipse(x, y, 12, 13, i % 2 ? "#855da2" : "#663581", "#4f2c6f") +
            dot(x - 4, y - 5, 3, "#c399db")
          );
        });
    } else if (id === "melon") {
      out +=
        fruit("M6 27H94Q95 80 49 80T6 27Z", "#66a446", "#275c3d") +
        fruit("M11 27H89Q85 72 48 72T11 27Z", "#ffc16b", "#ebedab", 4) +
        fruit("M27 27H73Q51 62 27 27Z", "#f49a47", "none") +
        repeat(7, (i) =>
          ellipse(
            32 + i * 6,
            30 + Math.sin(i * 0.52) * 6,
            1.8,
            4,
            "#fff4b7",
            "#bb6b34",
            i * 15 - 45,
          ),
        );
    } else if (id === "egg") {
      out +=
        ellipse(50, 64, 44, 23, "#a5c6da", "#66829a") +
        fruit(
          "M16 63Q14 34 41 39Q80 13 87 58Q84 77 43 77Q21 77 16 63Z",
          "#fffcdf",
          "#8fa7af",
        ) +
        shine("M22 61Q24 48 36 47");
    } else if (id === "cheese") {
      out +=
        fruit("M8 48L70 17Q84 23 92 42V77L8 83Z", "#ffbc42") +
        fruit("M8 48L70 17Q84 23 92 42Z", "#ffe38a") +
        repeat(6, (i) =>
          dot(19 + i * 13, 59 + ((i * 13) % 16), 3 + (i % 4), "#da8122"),
        );
    } else if (id === "butter" || id === "tofu") {
      const butter = id === "butter";
      out +=
        '<g transform="' +
        (butter
          ? "translate(0 25) scale(1 .67)"
          : "translate(9 0) scale(.82 1)") +
        '">' +
        fruit(
          "M5 34L37 15L95 25V70L66 87L5 76Z",
          butter ? "#ffdf57" : "#f7e9c5",
        ) +
        fruit("M5 34L37 15L95 25L66 45Z", butter ? "#fff4ad" : "#fffcef") +
        fruit("M66 45L95 25V70L66 87Z", butter ? "#eebb45" : "#d4bb93") +
        (butter
          ? line("M26 37L56 18L59 19L29 38V80", "#e4a720")
          : repeat(18, (i) =>
              dot(11 + ((i * 13) % 50), 47 + ((i * 17) % 28), 1.6, "#c7af84"),
            )) +
        "</g>";
    } else if (id === "peanut") {
      out +=
        fruit(
          "M35 39C40 10 74 3 86 23Q94 43 65 57C49 111 6 93 12 66Q17 51 35 39Z",
          "#da9955",
        ) +
        line(
          "M18 70Q50 50 71 16M28 85Q49 56 85 27M33 44L58 67M17 59L44 85M49 24L77 49",
          "#a96932",
        );
    } else if (id === "avocado") {
      out +=
        fruit(
          "M19 51Q34 29 35 17Q54 -3 68 22L84 53Q93 91 53 94Q7 94 19 51Z",
          "#ddec8a",
          "#387436",
          6,
        ) +
        dot(50, 61, 21, "#ac5e31") +
        shine("M37 58Q38 51 47 48");
    } else if (id === "walnut") {
      out += repeat(
        2,
        (i) =>
          '<g transform="translate(50 50) scale(' +
          (i ? -1 : 1) +
          ' 1)">' +
          fruit(
            "M0 -32Q-9 -44 -21 -32Q-37 -32 -33 -19Q-48 -10 -37 5Q-43 19 -30 24Q-27 48 -4 33L0 17Z",
            "#cb8d4a",
          ) +
          line(
            "M-5 -23Q-17 -31 -19 -16T-35 -6M-6 17Q-18 29 -21 15T-30 8M-6 -14L-12 -4L-9 9",
            "#88562d",
            3,
          ) +
          "</g>",
      );
    } else if (id === "pea") {
      out +=
        fruit("M4 70Q40 5 96 32Q71 94 4 70Z", "#77ac3f", "#467126") +
        repeat(5, (i) => {
          const x = 21 + i * 14,
            y = 61 - i * 6;
          return (
            ellipse(x, y, 10, 10, "#9fcc45", "#48782f") +
            dot(x - 3, y - 4, 3, "#d6ef86")
          );
        }) +
        line("M7 70Q60 66 92 36", "#c6e679", 4);
    }
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' + out + "</svg>";
}

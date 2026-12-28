// Vector atlas. Nominal motif width 100 local units, centred at (0,0).
export function plate(id) {
  const n = "#524264",
    g = "#58945a",
    p = "#de8c93",
    a = "#b35967",
    m = "#eec5b6",
    c = "#9ed393",
    l = "#fef6d8",
    b = "#9ecfd2";
  const r = (count, f) =>
    Array.from({ length: count }, (_, i) => f(i)).join("");
  const group = (tr, s) => '<g transform="' + tr + '">' + s + "</g>";
  const repeat = (count, s, step = 360 / count) =>
    r(count, (i) => group("rotate(" + i * step + ")", s));
  const at = (x, y, s) => group("translate(" + x + " " + y + ")", s);
  const e = (x, y, rx, ry = rx, f = m) =>
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" fill="' +
    f +
    '"/>';
  const d = (path, f = "none", w = 1) =>
    '<path d="' + path + '" fill="' + f + '" stroke-width="' + w + '"/>';
  const rect = (x, y, w, h, f = c) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="2" fill="' +
    f +
    '"/>';
  const nuc = (x = 0, y = 0, z = 7) =>
    e(x, y, z, z * 0.86, n) + e(x + z * 0.25, y, z * 0.24, z * 0.24, "#ad93b6");
  const dots = (count, radius, size, col) =>
    r(count, (i) =>
      group(
        "rotate(" + 137.51 * i + ")",
        e(0, radius * Math.sqrt(i / count), size, size * 0.8, col),
      ),
    );
  const rim = (count, radius, size, col) =>
    repeat(count, e(0, radius, size, size * 0.72, col));
  const stripes = r(23, (i) => rect(i * 4 - 46, -16, 1, 32, a));
  const hex = "M-50 0L-25 -43H25L50 0L25 43H-25Z";
  const plast = repeat(8, e(0, 12, 4, 2, g));
  const texture = (cnt, h) =>
    r(cnt, (i) => d("M" + ((i * 100) / cnt - 50) + " " + -h + "v" + h * 2));
  switch (id) {
    case "onion":
      return (
        rect(-50, -17, 100, 34, l) +
        rect(-48, -15, 96, 30, "#fcf8e6") +
        nuc(-34, 7, 5)
      );
    case "leaf":
      return repeat(
        2,
        d(
          "M0 -44C-60 -44 -59 44 0 44Q22 37 0 26C-18 20 -18 -20 0 -26Q18 -37 0 -44",
          c,
        ) +
          nuc(-29, 1) +
          r(6, (i) =>
            group("rotate(" + (-60 + i * 24) + ")", e(-30, 0, 4, 3, g)),
          ),
      );
    case "root":
      return (
        rect(-50, -8, 14, 16, c) +
        d("M-37 -3Q-5 -9 49 -2V2Q-4 -4 -37 3", l) +
        nuc(30, -1, 1.6)
      );
    case "stem":
      return (
        rect(-50, -65, 100, 130, l) +
        r(6, (i) =>
          at(0, -54 + i * 22, e(0, 0, 50, 9, "#cf9b64") + e(0, 0, 43, 4, l)),
        )
      );
    case "flower":
      return (
        repeat(19, d("M-5 -36L0 -50L5 -36", "#c78b37")) +
        e(0, 0, 38, 38, "#ffcf6a") +
        dots(70, 34, 1.3, l) +
        repeat(3, e(0, 26, 10, 5, l))
      );
    case "seed":
      return (
        d(hex, l) +
        r(15, (i) =>
          group(
            "rotate(" + i * 137 + ")",
            e(0, Math.sqrt(i) * 9, 8, 6, b) + e(0, Math.sqrt(i) * 9, 5, 3, l),
          ),
        )
      );
    case "elodea":
      return (
        rect(-50, -26, 100, 52, c) +
        rect(-41, -17, 82, 34, l) +
        repeat(
          2,
          r(10, (i) => e(-44 + 9.6 * i, -21, 4, 3, g)) +
            r(4, (i) => e(-45, -13 + 9 * i, 3, 4, g)),
        )
      );
    case "palisade":
      return r(4, (i) =>
        at(
          i * 25 - 37,
          0,
          e(0, 0, 12, 47, c) +
            repeat(
              2,
              r(8, (j) => e(-7, j * 10 - 35, 3, 4, g)),
            ) +
            nuc(0, -27, 4),
        ),
      );
    case "spongy":
      return repeat(
        3,
        at(
          0,
          25,
          d("M-25 2Q-30 -20 -7 -12Q22 -28 28 0Q15 23 2 12Q-19 27 -25 2", c) +
            plast,
        ),
      );
    case "phloem":
      return (
        rect(-50, -65, 66, 130, l) +
        rect(18, -65, 32, 130, c) +
        nuc(34, 5, 12) +
        e(-17, 0, 32, 10, c) +
        r(10, (i) => e(-43 + i * 5.6, i % 2 ? 3 : -3, 2, 2, g))
      );
    case "cork":
      return d(hex, "#dca467") + group("scale(.88)", d(hex, l));
    case "tip":
      return r(9, (i) =>
        at(
          (i % 3) * 33 - 33,
          Math.floor(i / 3) * 33 - 33,
          rect(-16, -16, 32, 32, l) +
            (i % 4
              ? nuc()
              : r(4, (j) =>
                  at(j * 6 - 9, 0, d("M-2 -6L2 6M2 -6L-2 6", "none", 2)),
                )),
        ),
      );
    case "fern":
      return (
        d("M0 24L-10 65H0L8 24", c) +
        e(0, 0, 45, 38, l) +
        dots(27, 31, 5, "#b57746") +
        repeat(14, rect(-5, -46, 10, 17, "#deb576"), 14)
      );
    case "moss":
      return (
        d("M0 -65Q-95 41 0 62Q95 41 0 -65", c) +
        r(10, (i) =>
          at(
            0,
            -43 + i * 10,
            d(
              "M-" +
                (21 + 19 * Math.sin(i * 0.32)) +
                " -10L0 3L" +
                (21 + 19 * Math.sin(i * 0.32)) +
                " -10",
            ),
          ),
        ) +
        rect(-3, -55, 6, 119, g)
      );
    case "needle":
      return (
        d("M-50 -25H50A50 50 0 0 1 -50 -25Z", c) +
        e(0, -6, 23, 14, l) +
        repeat(2, e(11, -3, 8, 8, g)) +
        e(-35, -13, 5, 5, l) +
        e(35, -13, 5, 5, l)
      );
    case "heart":
      return (
        group("rotate(-40)", rect(-7, -12, 57, 27, p) + nuc(32, 0, 5)) +
        rect(-50, -16, 100, 32, p) +
        stripes +
        nuc() +
        d("M-29 -16v14h4v18M28 -16v24h4v8", "none", 3)
      );
    case "lung":
      return (
        repeat(
          6,
          at(0, 31, e(0, 0, 18, 21, p) + e(0, 0, 15, 18, l) + nuc(9, 15, 3)),
        ) + e(0, 0, 16, 16, l)
      );
    case "kidney":
      return (
        e(0, 0, 50, 47, m) +
        e(0, 0, 46, 43, l) +
        repeat(9, e(0, -16, 14, 21, p) + e(0, -23, 8, 10, l) + nuc(0, -10, 4)) +
        nuc()
      );
    case "eye":
      return r(7, (i) =>
        at(
          i * 14 - 42,
          0,
          (i % 3 ? rect(-5, -52, 10, 47, b) : d("M0 -52L6 -5H-6Z", p)) +
            e(0, 9, 6, 16, m) +
            nuc(0, 10, 5) +
            d("M0 25V42L5 46H-5L0 42", p),
        ),
      );
    case "brain":
      return (
        repeat(
          5,
          d("M0 0L-5 -26L9 -47M-5 -26L-17 -38M1 -35L-3 -49", "none", 2),
          56,
        ) +
        d("M0 0L-20 22L-49 45M-33 33L-48 30", "none", 3) +
        e(0, 0, 15, 13, b) +
        nuc()
      );
    case "intestine":
      return (
        d("M-48 64V-12C-48 -80 48 -80 48 -12V64", m) +
        d("M-8 64V-23Q0 -42 8 -23V64", l) +
        repeat(11, nuc(0, -49, 4), 16) +
        r(10, (i) => nuc(-41, -14 + 8 * i, 3) + nuc(41, -14 + 8 * i, 3))
      );
    case "frog":
      return e(0, 0, 50, 29, p) + e(0, 0, 21, 11, n);
    case "fish":
      return (
        repeat(
          2,
          r(10, (i) =>
            at(0, -53 + i * 11, e(26, 0, 24, 5, m) + e(27, 0, 21, 2, p)),
          ),
        ) + rect(-6, -60, 12, 120, a)
      );
    case "insect":
      return (
        repeat(
          6,
          at(
            0,
            32,
            group(
              "scale(.36)",
              d(hex, "#a77942") +
                e(0, 0, 38, 38, "#755641") +
                e(-14, -14, 10, 10, l),
            ),
          ),
        ) + e(0, 0, 15, 15, "#755641")
      );
    case "cheek":
      return (
        d(
          "M-49 0Q-30 -47 1 -35L35 -38Q54 -31 47 6L18 33Q10 49 -23 34Z",
          "#c9dce5",
        ) + nuc(3, 1, 10)
      );
    case "rbc":
      return e(0, 0, 50, 49, p) + e(0, 0, 22, 22, m);
    case "lymph":
      return e(0, 0, 50, 48, b) + nuc(-4, 1, 42);
    case "neut":
      return (
        e(0, 0, 50, 48, m) +
        dots(120, 45, 1.5, a) +
        d("M-22 6L0 -19L24 5", "none", 6) +
        nuc(-22, 6, 15) +
        nuc(0, -19, 14) +
        nuc(24, 5, 15)
      );
    case "bone":
      return (
        e(0, 0, 50, 50, m) +
        r(
          5,
          (i) =>
            e(0, 0, 15 + i * 7, 15 + i * 7, "none") +
            rim(6 + i * 2, 18 + i * 7, 2, n),
        ) +
        e(0, 0, 10, 10, l)
      );
    case "cartilage":
      return (
        rect(-50, -48, 100, 96, b) +
        repeat(
          3,
          at(
            0,
            27,
            e(0, 0, 20, 15, l) + repeat(2, e(9, 0, 8, 11, m) + nuc(9, 0, 4)),
          ),
        )
      );
    case "fat":
      return e(0, 0, 50, 47, m) + e(-3, 0, 44, 45, l) + e(43, 0, 4, 13, n);
    case "muscle":
      return (
        rect(-50, -16, 100, 32, p) + stripes + repeat(2, e(-21, -12, 10, 3, n))
      );
    case "smooth":
      return d("M-50 0Q0 -22 50 0Q0 22 -50 0", m) + e(0, 0, 14, 4, n);
    case "artery":
      return (
        e(0, 0, 50, 50, m) +
        e(0, 0, 44, 44, p) +
        r(3, (i) => rim(17 + i * 5, 27 + i * 6, 3, a)) +
        e(0, 0, 23, 23, l)
      );
    case "vein":
      return (
        d("M-49 0Q-49 -46 2 -28Q43 -39 50 -4Q47 40 -9 22Q-42 38 -49 0", m) +
        d("M-43 0Q-41 -38 2 -22Q39 -33 44 -4Q43 34 -9 16Q-38 29 -43 0", l)
      );
    case "trachea":
      return r(7, (i) =>
        at(
          i * 14 - 42,
          0,
          rect(-7, -30, 14, 60, m) +
            nuc(0, i % 2 ? 8 : 20, 5) +
            (i === 2
              ? e(0, -11, 7, 19, l)
              : at(0, -42, group("scale(.13 1)", texture(7, 10)))),
        ),
      );
    case "liver":
      return (
        d(hex, m) +
        repeat(
          16,
          r(6, (i) => at(0, 10 + i * 5, e(0, 0, 3, 3, p) + nuc(0, 0, 1.2))),
        ) +
        e(0, 0, 9, 9, l)
      );
    case "thyroid":
      return (
        e(0, 0, 44, 44, p) +
        repeat(25, at(0, 42, rect(-5, -7, 10, 14, m) + nuc(0, 0, 3)))
      );
    case "skin":
      return (
        rect(-50, -25, 100, 75, m) +
        rect(-50, -41, 100, 16, p) +
        r(10, (i) => nuc(i * 10 - 45, -29, 3)) +
        group("rotate(-22)", e(0, 0, 7, 37, a) + rect(-2, -64, 4, 94, n))
      );
    case "scale":
      return (
        r(12, (i) => e(0, 0, 49 - i * 3, 41 - i * 3, l)) +
        repeat(14, d("M0 6V40"))
      );
    case "butterfly":
      return (
        d("M-47 -55L-20 -38L0 -55L20 -38L47 -55Q42 48 0 61Q-42 48 -47 -55", b) +
        r(11, (i) => d("M" + (i * 7 - 35) + " -35L" + (i * 4 - 20) + " 35"))
      );
    case "yeast":
      return (
        e(-13, 0, 37, 42, l) + e(-16, 5, 21, 23, b) + e(33, -22, 17, 18, l)
      );
    case "amoeba":
      return (
        d(
          "M-49 -16Q-50 -28 -18 -15Q-9 -60 6 -34Q9 -13 31 -30Q56 -31 38 -12Q18 0 47 14Q46 32 21 24Q2 56 -13 27Q-62 46 -36 14Q-23 -3 -49 -16",
          b,
        ) +
        nuc() +
        e(16, 12, 9, 9, l) +
        dots(56, 26, 1, a)
      );
    case "para":
      return (
        group("scale(1 .46)", repeat(70, d("M0 45V55")) + e(0, 0, 48, 48, b)) +
        nuc(-12, 0, 10) +
        d("M-4 21Q0 7 24 0Q9 11 11 21", l) +
        repeat(2, at(33, 0, repeat(8, d("M0 0V7")) + e(0, 0, 4, 4, l)))
      );
    case "euglena":
      return (
        d("M-50 0Q-9 -40 17 -6Q27 38 -50 0", c) +
        d("M15 -6Q25 -37 36 -18T50 -7") +
        e(10, -6, 3, 3, a) +
        nuc(-12, 0, 6) +
        e(-22, -8, 10, 3, g) +
        e(-14, 10, 9, 3, g)
      );
    case "spiro":
      return (
        rect(-50, -65, 100, 130, c) +
        r(3, (i) =>
          at(
            0,
            i * 41 - 41,
            d("M-44 -21L44 0L-44 21", "none", 10) +
              '<path d="M-44 -21L44 0L-44 21" stroke="#4d9b47" stroke-width="8" fill="none"/>' +
              e(17, -6, 4, 4, g) +
              e(-20, 15, 4, 4, g),
          ),
        )
      );
    case "volvox":
      return (
        e(0, 0, 50, 50, c) +
        dots(200, 48, 1, g) +
        rim(54, 47, 2, g) +
        repeat(4, at(0, 23, e(0, 0, 13, 13, c) + rim(12, 11, 2, g)))
      );
    case "diatom":
      return (
        d("M-50 0Q0 -46 50 0Q0 46 -50 0", "#e9bc67") +
        r(23, (i) =>
          at(
            i * 4 - 44,
            0,
            d(
              "M0 -" +
                (20 - (i - 11) ** 2 * 0.14) +
                "V" +
                (20 - (i - 11) ** 2 * 0.14),
            ),
          ),
        ) +
        e(0, 0, 47, 3, l)
      );
    case "rotifer":
      return (
        d("M-50 0L-34 -4Q-5 -38 29 -15V15Q-4 38 -34 4Z", b) +
        e(-5, 0, 14, 12, m) +
        e(15, 0, 6, 6, n) +
        e(32, 12, 9, 13, c) +
        e(32, -12, 9, 13, c) +
        r(18, (i) => d("M39 " + (i * 3 - 25) + "h9"))
      );
    case "desmid":
      return (
        repeat(
          2,
          d("M0 -5Q14 -47 35 -35Q50 -34 49 0Q49 41 23 34Q10 30 0 5", c) +
            at(27, 0, plast),
        ) + nuc()
      );
    default:
      throw Error("Missing specimen " + id);
  }
}

// Place related cells around the focal feature. Patterns stop at the edge
// of the modelled tissue fragment. The centre occupies the calibrated width.
export function fragment(id) {
  const shape = plate(id);
  const arrangement = {
    onion: [100, 34, 2, 5, 50],
    elodea: [100, 52, 1, 3, 50],
    cork: [75, 86, 2, 1, 0],
    palisade: [100, 107, 1, 0, 0],
    spiro: [115, 130, 0, 1, 0],
    trachea: [98, 90, 1, 0, 0],
    heart: [100, 52, 1, 1, 40],
    muscle: [100, 34, 1, 2, 16],
    smooth: [100, 13, 2, 6, 50],
    fat: [100, 87, 1, 1, 50],
    lung: [91, 90, 1, 1, 45],
    cartilage: [100, 96, 1, 1, 0],
    rbc: [126, 104, 4, 4, 61],
    frog: [107, 72, 2, 3, 48],
    yeast: [142, 129, 2, 2, 62],
    eye: [98, 120, 1, 0, 0],
    fish: [116, 120, 0, 1, 0],
    stem: [122, 130, 0, 1, 0],
    phloem: [100, 130, 0, 1, 0],
    intestine: [112, 140, 1, 0, 0],
    thyroid: [102, 91, 1, 1, 49],
    seed: [75, 86, 2, 1, 0],
  }[id];
  const use = (x, y, rotation = 0) =>
    '<use href="#micro-focus" transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    rotation +
    ')"/>';
  if (id === "lymph" || id === "neut") {
    const k = 7.6 / (id === "lymph" ? 10 : 14);
    const radial = Array.from(
      { length: 8 },
      (_, i) =>
        '<g transform="rotate(' +
        i * 45 +
        ") translate(0 115) scale(" +
        k +
        ')">' +
        plate("rbc") +
        "</g>",
    ).join("");
    return radial + shape;
  }
  if (!arrangement) return shape;
  if (id === "onion") {
    let cells = "";
    for (let j = -6; j <= 6; j++) {
      let left = -310 + Math.sin(j * 12.3) * 28;
      for (let i = -3; i <= 3; i++) {
        const k = 17 * i + 31 * j;
        const w = i === 0 ? 100 : 100 + Math.sin(k) * 12;
        const x = left + w * (0.5 + 0.31 * Math.sin(4 * k));
        const y = 34 * j + Math.cos(k) * 8;
        cells +=
          (j === 0 && i === 0
            ? '<g data-onion-cell transform="translate('
            : '<g transform="translate(') +
          left +
          " " +
          (j * 34 - 17) +
          ')">' +
          '<rect width="' +
          w +
          '" height="34" rx="4" fill="#f2e4b6"/>' +
          '<rect x="1.5" y="1.5" width="' +
          (w - 3) +
          '" height="31" rx="5" stroke-width=".4" fill="#fcf8e6"/>' +
          '<rect x="4" y="4" width="' +
          (w - 8) +
          '" height="26" rx="9" stroke-width=".35" stroke="#b9b38d" fill="#fffdf0"/></g>' +
          (j === 0 && i === 0
            ? '<ellipse data-onion-nucleus cx="'
            : '<ellipse cx="') +
          x +
          '" cy="' +
          y +
          '" rx="5.5" ry="4.3" fill="#a28a9f"/><circle cx="' +
          (x + 1) +
          '" cy="' +
          y +
          '" r="1.8" fill="#56415b"/>';
        left += w;
      }
    }
    return cells;
  }
  const [w, h, n, m, shift] = arrangement;
  let out = '<defs><g id="micro-focus">' + shape + "</g></defs>";
  for (let i = -n; i <= n; i++)
    for (let j = -m; j <= m; j++) {
      const honeycomb = id === "cork" || id === "seed";
      const x = w * i + (honeycomb ? 0 : Math.abs(j % 2) * shift);
      const y = h * j + (honeycomb ? Math.abs(i % 2) * 43 : 0);
      const angle = ["frog", "yeast"].includes(id)
        ? Math.sin(i * 17 + j * 13) * 13
        : 0;
      out += use(x, y, angle);
    }
  return out;
}

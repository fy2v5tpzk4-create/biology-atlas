// Original parametric teaching sections. World units are arbitrary.
// Each triangle carries a dissection part index (-1 for context).
import { samples } from "./dissectData.js";

export function geometry(id) {
  const points = [],
    faces = [];
  function lathe(
    part,
    color,
    profile,
    { x = 0, z = 0, cut = false, n = 48 } = {},
  ) {
    const first = points.length,
      stride = profile.length;
    for (let j = 0; j <= n; j++) {
      const a = (cut ? 1 + j / n : (2 * j) / n) * Math.PI;
      for (let i = 0; i < stride; i++) {
        const [u, r] = profile[i],
          v = r * Math.cos(a),
          w = r * Math.sin(a);
        const k = points.push(id === "eye" ? [u, v, w] : [x + v, u, z + w]) - 1;
        if (i && j)
          faces.push(
            [k - stride - 1, k - stride, k, part, color],
            [k, k - 1, k - stride - 1, part, color],
          );
      }
    }
    // Close the edges of the half-section along its meridians.
    if (cut)
      for (const k of [first, first + n * stride]) {
        for (let i = 1; i < stride / 2; i++) {
          const b = k + stride - i;
          faces.push(
            [k + i - 1, k + i, b, part, color],
            [b, k + i, b - 1, part, color],
          );
        }
      }
  }
  if (id === "eye") {
    const arc = (a, b, x, r, count = 32) =>
      Array.from({ length: count + 1 }, (_, i) => {
        const phi = a + ((b - a) * i) / count;
        return [x + r * Math.cos(phi), r * Math.sin(phi)];
      });
    const layer = (index, color, a, b, r1, r2, x = 0) => {
      const path = [...arc(a, b, x, r1), ...arc(b, a, x, r2)];
      lathe(index, color, path, { cut: true });
      // Annular ends of each shell.
      for (const i of [0, path.length / 2 - 1])
        lathe(index, color, [path[i], path[path.length - 1 - i]], {
          cut: true,
        });
    };
    layer(-1, 0xc9e3ee, 0.11, 2.5, 1.02, 0.94);
    layer(-1, 0x53658e, 0.11, 2.5, 0.94, 0.89);
    layer(0, 0xf4a35b, 0.11, 2.05, 0.89, 0.83);
    layer(1, 0x62d9f3, 2.15, Math.PI, 0.73, 0.67, -0.42);
    lathe(
      2,
      0x43c9a0,
      [
        [-0.77, 0.55],
        [-0.74, 0.19],
        [-0.69, 0.19],
        [-0.68, 0.55],
      ],
      { cut: true },
    );
    const lens = arc(0, Math.PI, 0, 0.44);
    lathe(
      3,
      0xffebae,
      lens.map(([x, r]) => [-0.49 + x * 0.48, r]),
    );
    lathe(4, 0xe6a168, [
      [0.82, 0],
      [0.82, 0.1],
      [1.05, 0.145],
      [1.49, 0.135],
      [1.49, 0],
    ]);
  } else if (id === "stem") {
    // A short section at the start of secondary growth, with a cambial ring.
    const ring = (part, color, inside, outside, top = 0.44) =>
      lathe(
        part,
        color,
        [
          [-0.53, inside],
          [top, inside],
          [top, outside],
          [-0.53, outside],
          [-0.53, inside],
        ],
        { n: 72 },
      );
    ring(0, 0xf0ddad, 0, 0.51);
    ring(-1, 0x98bba2, 0.51, 0.755, 0.36);
    ring(2, 0xffbe58, 0.755, 0.8, 0.5);
    ring(-1, 0x7ebc87, 0.8, 1.06, 0.36);
    ring(-1, 0x328574, 1.06, 1.1);
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5;
      for (const [index, r, d, c] of [
        [1, 0.63, 0.118, 0x4fafe8],
        [3, 0.914, 0.102, 0xd97887],
      ]) {
        lathe(
          index,
          c,
          [
            [-0.54, 0],
            [-0.54, d],
            [0.47, d],
            [0.5, d * 0.85],
            [0.5, 0],
          ],
          { x: r * Math.cos(a), z: r * Math.sin(a), n: 16 },
        );
      }
    }
  } else throw Error("Unknown section");
  return { points, faces };
}

// Orthographic projection with a per-pixel depth and part buffer. Use the
// same buffer for picking so occluded surfaces cannot be selected through.
export function renderMesh(mesh, frame, { yaw, pitch, zoom, active, solo }) {
  const { width: w, height: h, data } = frame;
  const depth = new Float32Array(w * h).fill(-Infinity);
  const ids = new Int8Array(w * h).fill(-1);
  const scale = Math.min(w / 3.22, h / 2.55) * zoom;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.cos(pitch),
    v = Math.sin(pitch);
  const points = mesh.points.map(([x, y, z]) => {
    const d = z * c - x * s;
    return [
      w / 2 + scale * (x * c + z * s),
      h / 2 - scale * (y * u - d * v),
      scale * (d * u + y * v),
    ];
  });
  data.fill(0);
  for (const [i, j, k, part, rgb] of mesh.faces) {
    if (solo && part !== active) continue;
    const [x, y, z] = points[i],
      [a, b, d] = points[j],
      [e, f, g] = points[k];
    const ax = a - x,
      ay = b - y,
      az = d - z,
      bx = e - x,
      by = f - y,
      bz = g - z;
    const nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx;
    if (Math.abs(nz) < 1e-6) continue;
    const light = Math.max(
      0,
      (Math.sign(nz) * (-0.38 * nx - 0.62 * ny + 0.68 * nz)) /
        Math.hypot(nx, ny, nz),
    );
    const lum =
      (0.56 + light * 0.53) *
      (part === active ? 1.17 : active === -1 ? 1 : 0.64);
    const red = (rgb >> 16) * lum,
      green = ((rgb >> 8) & 255) * lum,
      blue = (rgb & 255) * lum;
    const x1 = Math.min(w - 1, Math.ceil(Math.max(x, a, e))),
      y1 = Math.min(h - 1, Math.ceil(Math.max(y, b, f)));
    const x0 = Math.max(0, Math.floor(Math.min(x, a, e)));
    for (let py = Math.max(0, Math.floor(Math.min(y, b, f))); py <= y1; py++)
      for (let px = x0; px <= x1; px++) {
        const p = ((px - x) * by - (py - y) * bx) / nz,
          q = (ax * (py - y) - ay * (px - x)) / nz;
        if (p < 0 || q < 0 || p + q > 1) continue;
        const offset = py * w + px,
          distance = z + p * az + q * bz;
        if (distance <= depth[offset]) continue;
        depth[offset] = distance;
        ids[offset] = part;
        data[offset * 4] = red;
        data[offset * 4 + 1] = green;
        data[offset * 4 + 2] = blue;
        data[offset * 4 + 3] = 255;
      }
  }
  return ids;
}

export function openModel(el, id, { t, go }) {
  const m = samples.find((o) => o.id === id),
    eye = id === "eye",
    mesh = geometry(id);
  const tr = (x) => t(...x.split("|"));
  const modal = document.createElement("dialog");
  modal.className = "atlas-model";
  modal.setAttribute("aria-labelledby", "model-title");
  const caption = eye
    ? t(
        "左为角膜，右为视神经。外壁与虹膜剖开，晶状体保留完整。",
        "Cornea on the left, optic nerve on the right. Cutaway wall and iris with intact lens.",
      )
    : t(
        "次生生长初期。髓向外依次为木质部、形成层环和韧皮部。",
        "Early secondary growth. From the pith outwards, find xylem, the cambial ring and phloem.",
      );
  modal.innerHTML = `<header><h2 id="model-title">3D · ${t(m.zh, m.en)}</h2><button autofocus data-close>${t("关闭", "Close")}</button></header>
  <div class="mesh-layout"><section>
  <canvas width="640" height="480" role="img" tabindex="0" aria-label="${caption}" aria-describedby="mesh-help"></canvas>
  <div class="mesh-tools"><button data-turn="-1" aria-label="${t("向左旋转", "Rotate left")}">↶</button>
  <button data-turn="1" aria-label="${t("向右旋转", "Rotate right")}">↷</button>
  <label>${t("缩放", "Zoom")} <input type="range" min="65" max="190" value="100" step="5"></label>
  <button data-reset>${t("复位", "Reset")}</button></div>
  <p id="mesh-help">${t("拖动或方向键旋转，轻触表面或选择右侧结构。", "Drag or use arrow keys to rotate. Tap a surface or choose a structure.")}</p>
  </section><section><h3>${t("结构与功能", "Structure & function")}</h3>
  <div class="mesh-parts">${m.parts.map((p, i) => `<button data-structure="${i}">${tr(p.name)}</button>`).join("")}</div>
  <p role="status"></p>
  <button data-solo>${t("单独查看", "Isolate")}</button> <button data-slide-link>${t("相关显微样本", "Related slide")}</button>
  <p>${t("简化教学示意，省略部分组织。仅供观察，不可测实际尺寸", "Simplified educational model with tissues omitted. Observation only. No physical measurements.")}</p></section></div>`;
  el.append(modal);
  const $ = (q) => modal.querySelector(q);
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    frame = ctx.createImageData(canvas.width, canvas.height);
  const parts = modal.querySelectorAll("[data-structure]");
  const state = {};
  let ids, raf, drag;
  const paint = () => {
    raf = 0;
    ids = renderMesh(mesh, frame, state);
    ctx.putImageData(frame, 0, 0);
  };
  const rotate = (x, y) => {
    state.yaw += x;
    state.pitch = Math.max(-1.57, Math.min(1.57, state.pitch + y));
    if (!raf) raf = requestAnimationFrame(paint);
  };
  function select(index) {
    state.active = index;
    parts.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    const p = m.parts[index];
    $('[role="status"]').textContent = p
      ? tr(p.name) + " · " + tr(p.fn)
      : caption;
    $("[data-solo]").disabled = !p;
    if (!p) state.solo = false;
    $("[data-solo]").setAttribute("aria-pressed", state.solo);
    paint();
  }
  function reset() {
    Object.assign(state, {
      pitch: eye ? 0.13 : 0.87,
      yaw: eye ? -0.24 : 0.16,
      zoom: 1,
      solo: false,
    });
    $("input").value = 100;
    select(-1);
  }
  parts.forEach((b, i) => (b.onclick = () => select(i)));
  $("[data-solo]").onclick = () => {
    state.solo = !state.solo;
    select(state.active);
  };
  $("[data-reset]").onclick = reset;
  $("input").oninput = (e) => {
    state.zoom = e.target.valueAsNumber / 100;
    rotate(0, 0);
  };
  modal
    .querySelectorAll("[data-turn]")
    .forEach((b) => (b.onclick = () => rotate(+b.dataset.turn * 0.25, 0)));
  canvas.onkeydown = (e) => {
    const delta = {
      ArrowDown: [0, -1],
      ArrowUp: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key];
    if (delta) {
      e.preventDefault();
      rotate(delta[0] * 0.14, delta[1] * 0.14);
    }
  };
  canvas.onpointerdown = (e) => {
    if (drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(x, y) < 5) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: true };
    rotate((x * 4) / canvas.clientWidth, (y * 4) / canvas.clientHeight);
  };
  canvas.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.moved) {
      const box = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - box.left) * frame.width) / box.width);
      const y = Math.floor(((e.clientY - box.top) * frame.height) / box.height);
      if (x >= 0 && x < frame.width && y >= 0 && y < frame.height)
        select(ids[y * frame.width + x]);
    }
    drag = null;
  };
  canvas.onlostpointercapture = canvas.onpointercancel = () => {
    drag = null;
  };
  modal.onclose = () => {
    cancelAnimationFrame(raf);
    modal.remove();
  };
  $("[data-close]").onclick = () => modal.close();
  $("[data-slide-link]").onclick = () => {
    modal.close();
    go("scope", id);
  };
  modal.showModal();
  reset();
}

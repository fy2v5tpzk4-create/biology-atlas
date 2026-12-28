import { art } from "./benchArt.js";
import { catalog } from "./benchModel.js";

// Save the state that determines the appearance at measurement time.
export function scene(state) {
  return state.items.map(
    ({
      id,
      uid,
      x,
      y,
      angle,
      target,
      volume,
      stock,
      mix,
      sample,
      heated,
      ph,
      color,
      load,
    }) => ({
      id,
      uid,
      x,
      y,
      angle,
      target,
      volume,
      stock,
      ...(volume ? { mix, sample, heated, ph, color } : {}),
      load,
    }),
  );
}
export function replay(r, t) {
  const items = r.scene;
  if (!items?.length) return "";
  const left = Math.min(...items.map((a) => a.x)) - 65,
    top = Math.min(...items.map((a) => a.y)) - 65;
  const w = Math.max(...items.map((a) => a.x)) - left + 65,
    h = Math.max(...items.map((a) => a.y)) - top + 78;
  const links = items
    .map((a) => {
      const b = items.find((b) => b.uid === a.target);
      return b
        ? '<line stroke="#378e88" stroke-width="2" stroke-dasharray="6 3" x1="' +
            a.x +
            '" y1="' +
            a.y +
            '" x2="' +
            b.x +
            '" y2="' +
            b.y +
            '"/>'
        : "";
    })
    .join("");
  return `<figure><svg style="background:#eff6fa;border-radius:14px" viewBox="${left} ${top} ${w} ${h}">${links}${items
    .map((a) => {
      const d = catalog[a.id];
      return `<g transform="translate(${a.x},${a.y})"><g transform="rotate(${a.angle})">${art(a.id, a).replace("<svg ", '<svg x="-50" y="-50" width="100" height="100" ')}</g><text font-size="14" fill="#173649" text-anchor="middle" y="64">${t(d.zh, d.en)}${a.uid === r.details.sensor ? " · " + Number(r.value) : ""}</text></g>`;
    })
    .join("")}</svg></figure>`;
}

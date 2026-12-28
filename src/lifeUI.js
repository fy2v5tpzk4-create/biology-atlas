export const styles = `<style>
.lifework{display:grid;grid-template-columns:minmax(184px,1fr) minmax(290px,2fr) minmax(195px,1.15fr);gap:12px;padding:12px;background:#edf4f6;color:#184153;min-height:100%;align-items:start;font:14px/1.45 system-ui}
.lifework>section{border-radius:18px;background:white;border:1px solid #d6e5e8;padding:14px;overflow:hidden}
.lifework h3{margin:0 0 10px;font-size:17px}
.lifework label{display:block;margin:9px 0}
.lifework button,.lifework select,.lifework input[type=text]{padding:8px;border:1px solid #cddfe1;color:inherit;background:white;border-radius:10px;cursor:pointer;max-width:100%;margin:2px}
.lifework button.active,.lifework button:hover{background:#006a68;color:white}
.lifework button:disabled{opacity:.4}
.lifework input{accent-color:#087974}
.lifework input[type=range]{width:100%;display:block}
.lifework output{float:right;color:#087974;font-weight:bold}
.lifework .lfNote{font-size:12px;color:#496575}
.lifework svg{width:100%;display:block;user-select:none}
.lifework svg [data-organ],.lifework svg [data-n]{cursor:pointer}
.lifework svg [data-organ].active,.lifework svg [data-organ]:hover{filter:drop-shadow(0 0 3px #eb9c13)}
.lifework .lfKey{display:flex;justify-content:space-between;border-bottom:1px solid #e3edee;padding:8px 0;gap:6px;font-variant-numeric:tabular-nums}
.lifework .lfKey b{color:#087974}
@media(max-width:840px){.lifework{grid-template-columns:1fr 1fr}.lifework>section:nth-child(2){grid-row:1;grid-column:1/-1}}
@media(max-width:460px){.lifework{grid-template-columns:1fr}}
</style>`;
export function sliders(el, s, t, list, onChange = () => {}) {
  el.innerHTML = list
    .map(
      ([id, z, e, min, max, unit = ""]) =>
        `<label for="life-${id}"><output>${Number(s[id])}${unit}</output>${t(z, e)}<input id="life-${id}" aria-label="${t(z,e)} ${unit}" type="range" min="${min}" max="${max}" value="${Number(s[id])}" data-key="${id}"></label>`,
    )
    .join("");
  el.querySelectorAll("input").forEach(
    (input, i) =>
      (input.oninput = () => {
        s[input.dataset.key] = input.valueAsNumber;
        input.previousElementSibling.textContent =
          input.value + (list[i][5] || "");
        onChange();
      }),
  );
}

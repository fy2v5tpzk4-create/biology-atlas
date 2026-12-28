import { experiments } from "../src/learnModels.js";
import { writeFileSync } from "node:fs";
const tr = (s) => s.replaceAll("|", " / ");
const input = (p) =>
  tr(p.label) + " [" + p.min + ", " + p.max + "] " + p.unit + " Δ" + p.step;
export const formulas =
  `# 45 组教学公式 / All 45 teaching functions

由 \`node scripts/formulas.js\` 从 [模型实现](../src/learnModels.js) 生成。x 为自变量，z 为对照参数，Δ 为可用步长。输出栏给出默认输入的计算结果，保留最多六位有效数字。请同时阅读[假设与来源](MODELS.md)。

Each expression is the actual prediction function in JavaScript notation, with ** for powers, PI for π, exp for the natural exponential and ?: for a conditional. Input ranges are inclusive. Δ is the step. The example gives (x, z) and y at startup rounded to six significant digits. An empty unit denotes a count, ratio or index. Use only the specified grids.

- sat(x,k) = x/(x+k)
- bell(x,m,w) = exp(−((x−m)/w)²)
- choose(n,k) = n!/(k!(n−k)!)
- waterChange and deficit are defined in [Transport](../src/transport.js) and explained in [Models](MODELS.md).

|#|名称 / Name|x|z|y|y(x,z)|Example|
|---|---|---|---|---|---|---|
` +
  experiments
    .map((e) => {
      const x = e.x.initial,
        z = e.z.initial;
      const equation = String(e.predict)
        .split("=>")[1]
        .replace(/\s+/g, " ")
        .trim();
      return [
        e.id,
        tr(e.title),
        input(e.x),
        input(e.z),
        tr(e.output) + " " + e.unit,
        "`" + equation + "`",
        "(" + x + ", " + z + ") → " + Number(e.predict(x, z).toPrecision(6)),
      ].join("|");
    })
    .map((row) => "|" + row + "|\n")
    .join("");
if (process.argv[1]?.endsWith("formulas.js"))
  writeFileSync("docs/FORMULAS.md", formulas);

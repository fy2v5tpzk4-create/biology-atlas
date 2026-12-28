import { samples as slides } from "../src/scope-data.js";
import { samples as diagrams } from "../src/dissectData.js";
import { materials, tools, groups } from "../src/benchModel.js";
const table = (headers, rows) =>
  [headers, headers.map(() => "---"), ...rows]
    .map((row) => "|" + row.join("|") + "|")
    .join("\n");
export const inventory = `# 样本及素材来源 / Asset register

每行对应工程内的稳定标识。图形以代码绘制。标尺和数值均为教学假设。无真实生物标本数据、数字切片、摄影、外部三维文件、音频或字体文件。这些图形由项目原创代码生成，公开快照不附外部图像文件。图标、构建工具和完整条款见[授权清单](LICENSES.md)。[科学来源](SCIENCE.md)提供概念依据，不授予外部图版的复制权。

The diagrams and teaching values are defined in the project source. Nothing here is a patient record, a photomicrograph or an imported textbook figure. See [runtime notices](../THIRD_PARTY) for third-party code and icons. This index is derived from the source by [inventory.js](../scripts/inventory.js).

## 显微图 / ${slides.length} microscope fields

[元数据](../src/scope-data.js)与[矢量路径](../src/scope-art.js)。跨度是 100 个绘图单位对应的模拟 µm，图案可能重复或只占部分跨度。不能将整幅绘图区宽度当作某个细胞的直径。

${table(
  ["ID", "图示", "Slide", "µm / 100 units", "观察线索"],
  slides.map((s) => [s.id, s.zh, s.en, s.width, s.cn]),
)}

## 虚拟解剖 / ${diagrams.length} sections

[剖面与功能](../src/dissectData.js)和[图层](../src/dissect.js)。[局部三维](../src/local3d.js)由同名结构生成。均无长度标定。右侧关联只表示相应组织或系统。

${table(
  ["ID", "样本 / Section", "结构 / Structures", "Related slide", "Body", "3D"],
  diagrams.map((s) => [
    s.id,
    s.zh + " / " + s.en,
    s.parts.map((p) => p.name.replace("|", " / ")).join(" · "),
    slides.find((x) => x.id === s.id).en,
    s.body || "—",
    ["eye", "stem"].includes(s.id) ? "✓" : "—",
  ]),
)}

## 自由实验 / ${tools.length} tools and ${materials.length} materials

[目录与参数](../src/benchModel.js)及[器材示意](../src/benchArt.js)。食材数值为模型输入，无真实检测记录。

${table(
  ["ID", "类别 / Group", "名称", "Name"],
  [...tools, ...materials].map((s) => [
    s.id,
    groups[s.group].join(" / "),
    s.zh,
    s.en,
  ]),
)}

## 其他 / Other project sources

- 人体图及说明来自 [body.js](../src/body.js)，脑、肺、心、肾、肠、胰、脾、骨骼肌均为示意。
- [教学卡](../src/learnModels.js)、[引导题](../src/learnGuides.js)、[识别题](../src/challengeDeck.js)和[营养侦探](../src/challengeNutrients.js)由本项目编写。没有附带教材、真题或官方评分表。
- 表格、曲线、食物网、手绘示例和教学图层均由浏览器渲染。
`;

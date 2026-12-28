# 虚拟解剖室 / Dissection Lab

15 个原创建模样本，61 个可独立选取的结构。依据 0610 的器官、运输与植物生殖主题和 9700 的组织结构主题组织。动物比较解剖为扩展练习。主工作区为二维教学示意，比例、颜色和层次均经过简化。图中可合并不同深度的结构，不代表单一实际组织切片。仅用于虚拟教学，不提供手术指导。

Use the virtual tools on the drawing. In guided mode the active tool advances automatically through a symbolic seam, connector release and overlay removal. Probe a structure to inspect its role. Drag with forceps or use Separate and Replace. Drag the background to pan, tap with the lens to magnify or rotate in 15° steps in the drawing plane. This is a 2D teaching diagram, with some structures shown at different depths in one composite view. It is neither a physical tissue simulation nor a volumetric reconstruction.

识别模式直接进入剖面，限时模式从外观开始，时限为 90 个模拟秒。正确次数除以结构总数加错误次数后四舍五入为百分数。工具顺序错误和探针选错计入错误。没有速度加分。练习不代表官方评分。计时沿用全局模拟时间，切换到其他实验后仍会经过。报告按操作记录。显微镜链接指向相应样本的代表性组织，不保证每个结构都有专用切片。

Identification and timed practice use a shuffled target list. The score is 100 × correct / (targets + errors), rounded to the nearest integer. Timed practice uses 90 global simulation seconds. Related slide links are specimen-level associations. Anatomy references for further review include OpenStax Biology 2e, chapters 30, 34, 39, 40 and 41, and Anatomy and Physiology 2e, chapters 13 and 19.

Run `node --test tests/dissect.js` and `node dissect-smoke.js` with local Chromium (CHROMIUM overrides the executable).

## 局部三维 / Local 3D models

在自由或引导模式可直接打开眼球和双子叶植物茎。当前图层和分数保留。点表面或名称，查看功能，再用「单独查看」隔离结构。可拖动、用方向键旋转，滑条缩放，复位或按 Escape 退出。进入「相关显微样本」会切换到对应装片。身份识别或限时任务进行中隐藏入口。

These two sectional models use original programmatic geometry. The eye is a cutaway with an intact lens. The stem shows early secondary growth with xylem inside the cambial ring and phloem outside. Part sizes, colours and spacing are illustrative. No anatomical measurement is supported. See the [scientific review](SCIENCE.md).

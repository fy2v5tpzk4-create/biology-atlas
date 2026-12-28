# 显微镜 / Microscope

进入显微镜后默认载入洋葱鳞茎表皮装片。切换样本会装入新玻片、盖上盖玻片，并重置焦距、物镜与视野。移除玻片后需重新勾选玻片与盖玻片。移动模式下拖动画面，测量模式下轻点两端或拖线，选择“记录长度”将测量值、端点和光学设置送入报告。点击“复位”回到当前装片的初始状态。测量细胞时请对准细胞的相对两侧。多细胞视野的总宽度不代表单个细胞的大小。

Each specimen loads as a mounted slide. Remove and replace the slide and coverslip to check preparation state. Pan to centre the object before changing objectives. Use either two taps or one drag to place a ruler, then record the length. Align endpoints with opposite edges of the structure. Settings and object-space endpoints are included with the measurement. Changing objective preserves a completed measurement and the field centre in free microscopy. The notebook also preserves measurements across display zoom levels.

## 标定 / Calibration

The virtual eyepiece has field number 18 mm and magnification 10×. The field diameter at the specimen is 18,000 µm divided by objective magnification, assuming a 1× intermediate tube. A graticule interval spans 1/100 of the full field diameter. The central 80 intervals are visible. The scale bar uses the same physical coordinates. The distance between two points in µm is the square root of the sum of squared coordinate differences. Coordinate conversion uses the rendered field width, independent of device pixel density.

| 物镜 / objective | 总倍率 / total | 视场直径 / diameter (µm) | 每格 / division (µm) | 半径 / radius (µm) |
|---|---|---|---|---|
|4×|40×|4500|45|2250|
|10×|100×|1800|18|900|
|40×|400×|450|4.5|225|
|100×|1000×|180|1.8|90|

For example, an image of a 300 µm structure at 100× would measure 30 mm in a calibrated 100× print. Screen dimensions depend on the display. Use the in-view scale. Two displayed decimal places indicate calculation precision only. A one-pixel placement error at 40× objective on a 450 CSS pixel field corresponds to 1 µm per endpoint. The model does not infer measurement uncertainty automatically.

## 适用范围 / Limits

50 张原创矢量教学示意图，尺寸取教学示例值。形态、颜色、数量及排列经过简化。染色、光照和调焦仅模拟视觉效果。高倍物镜假设已满足理想成像条件。不可据此作真实样本鉴定、诊断或精密测量。

The 50 motifs in src/scope-art.js illustrate features named in src/scope-data.js. Width is the approximate span in µm of 100 local drawing units. Some motifs describe groups or tissue fragments. Neighbouring cells are repeated for context. These are idealised virtual examples, with exaggerated outlines and conventional colours. Tint uses a colour filter, light changes field transmission, and blur scales with absolute focus offset and the square root of objective power. The 100× objective assumes immersion. These effects omit wavelength, numerical aperture, aberrations, reaction chemistry and depth-resolved tissue structure. Do not interpret subcellular detail as a prediction of resolving power. No physical specimen preparation is required.

## 对照与测试 / References and checks

- Cambridge [0610, 2026–28](https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf), sections 2.1–2.2. Cells, image size, magnification and units.
- Cambridge [9700, 2025–27](https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf), section 1.1. The calibrated overlay supports eyepiece scale reading. Manual calibration using a separate stage micrometer is outside this demonstration.
- OpenStax [Biology 2e](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells), cell structure, and [Anatomy and Physiology 2e](https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues), tissue organisation. The drawings use illustrative dimensions and have not had independent teacher review.
- Run `node --test tests/scope.js` and `node scope-smoke.js`. The browser check uses Playwright with Chromium and touch emulation, checks for rendered geometry and compares four half-field measurements with the radius column above. It cannot establish anatomical accuracy or physical iPad compatibility.

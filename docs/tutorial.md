# Biology Atlas 1.0.0-rc.6 · 新手教程 / Tutorials

打开 index.html，点击顶部书本图标「新手教程」。两课独立，进入后可以随时返回课程、跳过并退出或只重玩当前课程。重玩会清除该课的练习笔记。计时比赛或私人房间尚未结束时请先结束比赛或离开房间。

Open Tutorials from the book button on the top bar. Either lesson may be taken first. Return to Lessons, skip or exit at any time. Replay clears the selected practice and its notes only. End or leave active competitions before opening tutorials.

## 显微镜 · 5–8 分钟 / Microscope · 5–8 min

- 先用约 2 分钟熟悉 10× 物镜的视野。拖动整个视野中的洋葱表皮，将橙框中心移入圆圈。点选 40× 不会替你居中。
- 用约 2 分钟比较粗调前后的细胞壁和高倍细调前后的核。滑块和逐格按键都可以调焦。直接在视野中点目标结构完成标注。
- 留约 1–4 分钟记录看到的形状和相对位置，可选填笔记。最后组合原因和结果，解释为何先用低倍。时间用于安排练习，不参与判定。

Use the 10× objective to centre the highlighted onion cell by dragging. Focus with the coarse control. Compare the field diameter at 40× and fine focus before tapping the target. Save a structured observation and optionally add a note. Complete a two-part explanation of the benefit of low power. The time estimates are advisory.

The existing microscope draws the specimen. The goal checks a 60 µm centring radius, the low-power coarse focal plane and a fine-focus residual within 0.11 on the simulated dial. The high-power objective has a small illustrative focus offset. The position of a tap is transformed into specimen coordinates and tested against the rendered nucleus ellipse. Notes are not automatically graded.

## 花的结构 · 选修约 3 分钟 / Flower · Optional, about 3 min

比较外观和剖面。直接点花瓣和花药，各一次，顺序不限。重复点击同一结构只算一次。根据所见选择花药对应的功能。仅操作二维教学图层。

Compare the exterior and section. Tap the petals and anthers on the model in either order, then match the anthers to their function. This uses the existing two-dimensional flower model and distinct structure selections.

## 进度与验收 / Progress and verification

- 练习使用独立浏览器存储键 bio-atlas-tutorial-v1。进度不写入正式存档、实验报告或撤销历史。窗口关闭后回到原来的实验。浏览器禁用存储时，进度只在当前页面保留。
- Practice uses separate local storage. Formal backups do not include practice progress. Use the same browser and origin to resume. Offline file storage depends on the browser.
- Run npm run build and npm run tutorial. For WebKit run ENGINE=webkit npm run tutorial. Chromium uses touch events for panning, focus and target taps. WebKit exercises pointer dragging, keyboard adjustments and touch selection. Tests cover errors, reload, language switch, independent lesson completion, layer changes, duplicate selections, replay and save isolation.
- 实体 iPad 未测试。建议课时未经过学生计时验证。没有公开部署。

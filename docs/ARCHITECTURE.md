# 架构与数据边界 / Architecture

The application is an ES module graph compiled to one browser script. The UI uses DOM, inline SVG, CSS, pointer events and a shared simulation clock. It has no remote database, identity service or content CDN.

```text
src/app.js + app.css
    ├─ core.js + validate.js → shared lab state → localStorage / JSON
    ├─ bench, learn, scope, body, eco, dissect, challenge
    │    └─ measurements → report.js + replay.js → local downloads / print
    ├─ tutorial.js → scope + dissect → lesson storage
    └─ blind.js + blindModel.js → scope → blind storage
challenge.js → optional POST /race → server/race.js → memory
build.js → dist/index.html + dist/sw.js + dist/catalog.json
```

|源码|职责 / Responsibilities|
|---|---|
|`src/app.js`, `core.js`, `validate.js`|导航、语言、时钟、模态面板、撤销、切换模式、存档校验与迁移。|
|`bench.js`, `benchArt.js`, `benchModel.js`, `transport.js`|画布交互、矢量示意、容器与传感器、共享水分模型。|
|`learn.js`, `learnGuides.js`, `learnModels.js`|参数网格、预设对照、预测函数和方案。|
|`scope.js`, `scope-art.js`, `scope-data.js`|视野、样本图、标尺、样本空间坐标。|
|`dissect.js`, `dissectData.js`|图层、部件命中、功能与跨模块链接。|
|`body.js`, `eco.js`, `life.js`, `lifeUI.js`|系统视图、共用控件、反馈与食物网更新。|
|`challenge*.js`, `server/`|题库、营养侦探、计分逻辑、可选内存裁判与回放验证。|
|`tutorial.js`, `blind*.js`|课程与盲样分别持有工作副本，复用原图和交互。教学记录不写入正式报告。|
|`tests/`, 根目录验收脚本, `scripts/`, `.github/`|模型测试、浏览器回归、清单与打包、CI 和贡献模板。|

Views implement `mount(element, context)` with optional cleanup. Context supplies translation, serializable state, navigation, simulation time, subscriptions, checkpoints and record writing. Sample IDs connect views without sharing physical state. Only the active view advances its simulation. Panels and hidden tabs suspend the simulation. Races use wall time. Switching languages remounts the current view.

## Persistence / 存档

|Local key|Contents|Full lab backup|
|---|---|---|
|`bio-atlas-v2`|Current schema 2, module state, clock, settings and measurements|Yes, current state|
|`bio-atlas-v2.bak`|Previous valid write for recovery from malformed primary data|No|
|`atlas-slot-<timestamp>`|Named snapshot of lab state|Restore the slot before exporting it|
|`bio-atlas-tutorial-v1`|Tutorial progress and practice notes|No|
|`bio-atlas-blind-v1`|A/B order, optics, marks, conclusions and review state|No|

Schema 1 elapsed time migrates to seconds. Parsing and range checks precede restoration. Autosave compares the last read value and uses browser locks when available. If another tab writes or storage fails, export a backup before reloading. Undo is bounded session history. No server sync or encryption is provided. Labels retain the language used when recorded. Measurement JSON represents the selected series only.

## Build and network / 构建与网络

esbuild generates a minified IIFE targeting Safari 15.4 syntax. That target gives no device compatibility guarantee. The HTML contains a script hash in its CSP, styles, procedural illustrations and license text. The worker uses a scope-specific cache and HTML digest, handling only local entry navigations. On a supported secure origin it caches the page on installation. A direct file needs no worker. The JSON catalog is a generated inspection artifact. Functions remain in source and the UI needs no catalog fetch.

平时的本机学习不发送实验数据。静态站点首次加载及缓存更新会请求本机或所选站点。私人赛由用户选择地址，发送房间操作、令牌、题号和答案。裁判保存临时房间并按接收时间计分。详见[网络与隐私](../SECURITY.md)。

## Classroom records / 课堂记录

[Observation](OBSERVATION.md) is a separate dialog launched by the scope and diagram views. observationModel.js defines the trusted catalog, coordinate transforms, state checks and public task projection. observationArt.js reuses the original SVG renderers and builds script-free reports. observation.js manages input, touch and persistence. Local keys under bio-atlas-observation-v1 separate per-image notebooks and teacher keys from per-task responses, the most recent public task and selected images. Public assignments with identical fields share a response slot within a profile. No classroom key enters ordinary lab backup JSON. Use separate profiles per participant.

## RC.6 / 可视化、计算与检查

- `local3d.js` builds triangle meshes from surfaces of revolution and extrusions. Orthographic projection, interpolated depth and a visible-part buffer share one 640 × 480 canvas. Pointer updates are coalesced with requestAnimationFrame. No remote assets, persistent rendering loop, GPU API or model download. The native dialog owns transient rotation and isolation state. Closing it leaves the layered exercise intact.
- 双向教学链接按稳定样本 ID 和已有器官字段解析，眼与脑为关联关系。考试阶段不显示局部模型入口。教程与盲样不接入自由显微镜的联动控件。
- `life.js` holds the daily mass balance and last-day flows. A separate energy calculation has no effect on population state. The save reader checks species references, history and resource bounds. Additional sugar and oil fields are optional under schema 2. See [compatibility](SCIENCE.md).
- [Build and reproduction](BUILD.md) covers the newly added history, inventory and archive checks. Browser outputs are static builds. The repository is in RC maintenance.

# 授权清单 / License review · 1.0.0-rc.6

项目原创代码和随附原创文档采用[标准 MIT](../LICENSE)。版权行沿用原文件。此授权不覆盖第三方作品。程序从源码生成教学示意，发布清单不含单独图像、字体、音频、模型文件或外部数据集。

The original code and accompanying documentation are under MIT. Dependencies and referenced external materials retain their own terms. The standalone HTML embeds the full project license and runtime notices.

[逐包清单](dependencies.json)覆盖锁文件的 31 个包，包含精确版本、用途、下载地址和 SHA-512 完整性值。[第三方原文](../THIRD_PARTY)来自锁定版本的 LICENSE，保留标点、署名、许可与免责条款。构建核对安装副本与打包图，将完整条款随项目许可证写入 HTML 的 `template#licenses`。运行包同时附纯文本。MIT、ISC 均允许在保留声明的条件下随项目再分发。不能把图标的许可改写成项目许可。

|Component|Use and evidence|Terms and decision|
|---|---|---|
|[Lucide 1.92.0](https://www.npmjs.com/package/lucide/v/1.92.0)|Bundled SVG icon code, installed LICENSE|ISC © 2026 Lucide Icons and Contributors. Feather-derived subset also carries MIT © 2013–present Cole Bemis. Entire subset list and both notices retained.|
|[fflate 0.8.4](https://www.npmjs.com/package/fflate/v/0.8.4)|Bundled ZIP/DOCX support, installed LICENSE|MIT © 2026 Arjun Barrett. Notice retained.|
|esbuild 0.28.2 and 26 optional @esbuild platform packages|Build only. LICENSE.md and lockfile declarations. Linux x64 binary installed for testing.|MIT. Other platform designations rely on registry metadata. No build executables distributed.|
|playwright-core 1.66.0|Browser test driver. LICENSE, NOTICE, ThirdPartyNotices.txt and bundle license sidecars in the package.|Apache-2.0, includes Puppeteer-derived work and separately credited tools. No driver or browser binaries distributed.|
|Prettier 3.10.3|Formatting only. LICENSE and THIRD-PARTY-NOTICES.md in the package.|MIT with separate internal notices. Excluded from delivery.|
|[actions/checkout](https://github.com/actions/checkout/blob/d23441a48e516b6c34aea4fa41551a30e30af803/LICENSE), [actions/setup-node](https://github.com/actions/setup-node/blob/249970729cb0ef3589644e2896645e5dc5ba9c38/LICENSE)|CI references pinned to official v6 commits. Checked both upstream LICENSE files.|MIT © 2018 GitHub, Inc. and contributors. Invoked by GitHub, no action code copied.|

## 其他素材 / Other materials

- `src/benchArt.js`, `scope-art.js`, `dissectData.js`, `body.js` and UI drawing code contain project-defined 2D paths, charts and labels. Two procedural meshes in `src/local3d.js` use project geometry and existing labels. No external photographs, packaged microscopy scans, imported 3D meshes, texture packs, sound, video, model weights or downloaded datasets were found.
- Formula implementations, guides and question banks are local source. [Scientific references](MODELS.md) supply conceptual attribution and links. No syllabus, textbook chapters, figures or examination papers are bundled. No affiliation or endorsement is implied.
- Node.js, npm, Python, browser engines, system fonts and Poppler are host tools. Their redistribution is outside these packages. Reassess all toolchain licenses before bundling a development image, browser or vendored dependencies.

核对依据为受控文件、构建图、安装包声明与锁文件。未逐一下载其余 25 个平台的可执行文件。未对开发工具内部每个后代组件做独立法律鉴定。文件审查无法证明上游所有权或替代所有者、贡献者及法律顾问的确认。

逐项素材及教学来源见[样本索引](ASSETS.md)和[科学报告](SCIENCE.md)。三维部件由本项目参数曲面生成，未沿用第三方模型授权。保留各依赖原有许可。

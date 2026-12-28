# Biology Atlas · 1.0.0-rc.6 · Public source manifest / 公开发布清单

本包以 RC.6 为基础，整理许可、文档及分发文件，保留原版本号。公开快照不附 Git 元数据。解压后将根目录内容连同隐藏的 `.github` 和 `.gitignore` 一起使用。生成本包没有推送仓库或触发部署。

## 文件和许可 / Contents and rights

[逐文件清单](scripts/source-files.txt)列出本 ZIP 的全部文件，包括清单自身。构建校验将其与源码树比对。未列入的文件不得通过打包目录自动加入。

|范围 / Scope|内容 / Contents|依据 / Basis|
|---|---|---|
|`src/`、`server/`、构建和测试脚本|七个工作区、双语课程、公开自测、课堂空白编辑器、可选本地竞赛及测试|项目原创代码，适用[标准 MIT](LICENSE)|
|两份 README、`docs/`、贡献规范、CI 配置和模板|安装、离线、模型与限制、教学及测试说明|项目原创文档及配置。外链只引用来源，未收录外部图版或教材|
|模拟样本及教学参数|源代码中的程序绘图、几何、模型系数、自编练习与示范|项目内实现，见[样本来源](docs/ASSETS.md)。示意图和模拟结果不代表真实检测|
|`package.json`、锁文件和[逐包清单](docs/dependencies.json)|构建与运行依赖的元数据|不含安装目录或浏览器。构建依赖、CI 引用与许可依据见[许可说明](docs/LICENSES.md)|
|[THIRD_PARTY](THIRD_PARTY)|fflate 0.8.4、Lucide 1.92.0 及 Feather 衍生图标|保留各自的 MIT、ISC 和版权声明。构建会核对安装副本并内嵌完整声明|

MIT 适用于本项目原创软件及随附原创文档。第三方作品按各自条款使用。`private: true` 用于防止误发 npm 包。该设置不修改源码许可。

## 历史与隔离 / Exclusions

- 检查本机原仓库全部 6 个提交、分支和标签所及的 237 个文件对象，另扫描 11 个本地不可达文件对象。核对目录、文件类型、版权来源、常见凭据和个人信息模式。历史 5 个旧测试脚本版本中的通用临时路径已人工复核。未发现其他待处理的敏感模式匹配。静态扫描无法证明不存在任何敏感数据或权利瑕疵。
- 历史中含教师专用给分材料，采用无历史的独立源码快照。排除教师答案生成脚本、配套任务答案、教师包、旧发布附件、存档、个人资料、密钥、旧截图和历史测试日志。未纳入地图、史料、实拍图、外部数据集、字体、音频或导入模型。
- 保留原有公开教学示例、练习即时反馈、评分算法及虚构的隔离测试占位符。测试中的哨兵字符串是合成输入。不得把公开源码当作保密考试系统。请分开保管用户自行制作的答案、班级资料及导出文件。

## 本次核对与已知限制 / Checks and known limits

- Linux x64，Node 24.22.3，npm 11.19.1。按锁文件从已有缓存离线安装，禁用安装脚本。构建成功。默认沙箱阻止 WebKit 进程间通信，在获准的本地执行环境中用 WebKit 27.2 断网直接打开构建后的 HTML，核对七个入口、自由实验室挂载和中英切换，未见页面异常或对外 HTTP 请求。
- [完整测试](scripts/verify.sh)与[CI](.github/workflows/test.yml)保留，本次未重跑完整套件、三引擎回归、联网依赖审计或托管 CI。科学与功能文档中的长期运行和回归数据来自同版开发期。首次安装需缓存或联网。浏览器限制本地脚本时按 README 改用回环服务。
- 未验证实体 iPad、手机、Windows、macOS、辅助技术全流程或真实班级并发。未完成独立生物学专家复核和实测数据标定，无官方考试认证。旧存档的糖、油细分值不能完整恢复。浏览器存储可能被清理，实验备份不含独立练习和观察本。
- [安装和构建](docs/BUILD.md) · [功能与测试覆盖](docs/COVERAGE.md) · [科学边界](docs/SCIENCE.md) · [安全说明](SECURITY.md)

**English.** This history-free RC snapshot contains the original MIT-licensed software and documentation, with third-party notices preserved. The file list is exhaustive. Private teacher materials and the generator containing their rubrics, user records, historical screenshots and prior release artifacts are excluded. Student examples, built-in feedback, blank authoring controls and synthetic tests remain. The current check covered installation from a populated cache, a local build and offline WebKit startup with language switching. Full regression, live CI, physical devices, independent scientific validation and external class services were outside this check. No push or deployment was performed.

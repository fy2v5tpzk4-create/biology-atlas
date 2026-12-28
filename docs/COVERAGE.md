# Biology Atlas 1.0.0-rc.6 · 功能覆盖与追溯

本表沿用 RC 开发期功能清单及其测试范围。当前快照检查范围见[发布清单](../PUBLIC-MANIFEST.md)。

## 七个模式

|模式|已实现和本轮核对项|证据与范围边界|
|---|---|---|
|标准教学|45 张中英实验卡、双变量控件、预设、读数、预测、曲线、自动采样、教师方案验证与 JSON|tests/learn*.js、graduation.js、acceptance.js、graduation-smoke.js。45 项 UI 读数核对、PDF 文本和自定义实验得分。器材说明用于概念练习，实验卡不在画布上自动组装。|
|自由实验室|40 种器材、84 种材料。连接、移液、温度等条件、传感器、示例、采样、回放、关联观察|tests/bench.js、transport.js、smoke.js。修订糖的粒子数和油的处理。未穷举任意混合物与每台设备组合。|
|显微镜|50 张模拟装片、4 物镜、载玻片和盖玻片、调焦、光照、染色、平移、标尺、跨倍率测量、观察本|scope-smoke.js、observation-smoke.js、tests/scope.js。新加键盘平移和跨模式导航。无真实显微照片或仪器标定。|
|人体系统|8 个系统、前视图和图层、器官缩放、12 个读数、运动和内分泌等反馈|tests/life.js、graduation.js、graduation-smoke.js。心肺肾脑小肠有双向图示，肌肉有切片。脾和胰未虚构对应图。全身为二维示意。|
|生态沙盒|1–8 物种、编辑关系与气候、养分分库、耐污选择、旱期、180 天历史、种群导出、独立能量示例|tests/life.js、graduation.js、scripts/stress.js。11 组长期测试。模型存量与个体数有别，不能据此推断实地种群。|
|实践考试和挑战|100 条识别、45 项实验组与预测、权重和达标线、营养侦探、每日赛、私人房间、回放|tests/challenge.js、server/smoke.js、server/duel.js。空交拒计、错答重试及 45 项满分。双客户端限回环测试。没有高风险考试防作弊。|
|虚拟解剖|15 个样本、61 个结构、5 个虚拟工具、图层、引导、识别、限时、分离归位和眼球与茎局部三维|tests/dissect.js、dissect-smoke.js、tests/graduation.js。二维逐样本交互，三维仅两例，各部件可选，考核中隐藏辅助链接。未做全身三维或医学级验证。|

# 科学模型与证据边界 / Scientific models

[45 项逐式对照表 / Equation register](FORMULAS.md) 列出全部自变量、控制量、单位、上下限、步长、表达式和默认读数。由源函数直接生成，`npm run check` 校验是否同步。练习与考核复用相同函数，数值回归只能验证实现一致性。独立科学复核仍待完成。本项目没有经济模型。

## 如何读一个实验 / Worked example

第 4 项给出扩散系数 D（µm²/s）和分钟数 t。在一维、无边界且 D 恒定时，均方位移为 2D·60t，故均方根位移为 √(120Dt)。D = 250、t = 10 时约为 547.72 µm，时间增至四倍时距离增至两倍。此结果不代表某个粒子走过的路程。

For the default Aa × Aa cross in lesson 34, x and z count dominant copies. Under equal segregation each parent passes the recessive allele with probability 1−x/2 or 1−z/2. Independence gives 100[1−(1−x/2)(1−z/2)] = 75% dominant phenotype. This is an expected proportion under complete dominance. A small family can differ. Lesson 39 uses a specified 3∶1 null, without a significance decision.

## 机制与近似 / Assumptions

|范围 / Scope|模型与适用限制 / Interpretation|
|---|---|
|1–8 细胞与运输|统一单位后用图长除以倍率。稳态通量使用固定扩散系数。稀非电解质溶液用 −CRT，有压力项时不能直接当作总水势。|
|9–16 酶与检测|初速饱和项 x/(x+k)，pH 响应用 exp(−((x−m)/w)²)。温度、抑制、显色分别简化，未拟合特定仪器数据。|
|17–27 植物与呼吸|光源简化为各向同性点源。气体比较假设同温同压。气泡位移推得的吸水量是蒸腾的近似。|
|28–33 人体|用固定无效腔、指数恢复等局部关系讨论趋势。参数不对应某一位真实个体。|
|34–39 遗传|假设等概率分离、独立位点。多基因模型按二项分布计数，忽略环境差异。选择只推进一代。|
|40–45 生态|重捕假设封闭、充分混合且等捕获率。增长项用固定承载量。耗氧曲线忽略复氧。|

See the [English scope and syllabus map](learn.md). Geometry and unit conversion follow their stated definitions. Saturation constants, response widths, timings, assumed compositions and thresholds are teaching choices. They have no empirical confidence bounds. The references below support concepts and curriculum coverage. They do not validate the application's constants.

### 自由实验与运输 / Bench and transport

In [transport.js](../src/transport.js), target mass m* = m₀[1 + 0.30 tanh(2(Cᵢ−Cₒ))]. Over Δt seconds, Δm = (m*−m)[1−exp(−Δt/120)]. Concentrations are effective mol/L. Potato defaults to 0.35 mol/L inside. Lesson 6 uses a constant reservoir and initial mass 100. The [bench](bench.md) updates finite liquid volume, constrains available water and capacity, and approximates length by the cube root of relative mass. Only modelled solutes contribute. Arbitrary mixtures cannot be predicted.

水汽压差 VPD = 0.6108 exp(17.27T/(237.3+T))(1−RH/100) kPa。T 为摄氏温度，RH 为相对湿度百分数。饱和蒸气压采用 FAO-56 式 11，假定叶温与气温相同。实验台用 22 °C 干空气作相对基准。湿度 100% 时该项为零。额外的吸水系数仅用于教学。

### 成像与图层 / Microscopy and anatomy

With field number 18 mm, objective O and 10× eyepiece, diameter = 18000/O µm, total magnification = 10O. Length = √(Δx²+Δy²) in specimen space. A 10× objective covers four times the diameter of 40×. [Scale and uncertainty](scope.md) explain endpoint errors. Blur, tint and focus are visual approximations. The [blind exercise](../src/blindModel.js) uses cell outlines and nucleus geometry in two specific illustrations. Insufficient evidence remains unclassified. A lone nucleus or a colour is inconclusive. These rules cannot identify arbitrary samples.

[解剖示意](dissect.md)用二维路径、层次和命中区域表达关系。图形可能叠合不同深度。识别得分按 100 × 正确数 /（结构总数 + 错误数）取整。图形仅供虚拟学习。

### 人体与草地 / Dynamic systems

[life.js](../src/life.js) updates each variable by (target−current)(1−exp(−Δt/τ)) in sequence with Δt ≤ 0.2 simulated seconds. For workload fraction e, demand = 1+2e+0.25·defence. Relative CO₂ follows demand/(breathing rate/14) with τ = 6 s. Ventilation responds to CO₂. Hydration influences ADH and in turn urine flow. Times are compressed. No clinical prediction is supported.

草地每模拟秒推进一天，守恒量为矿物、碎屑和各物种存量之和，单位为假定的限制元素。每天 6.5% 碎屑回矿物库。生长势为存量 × 速率 × exp(−((温度−最适温度)/15)²)。生产者还受光、水和 M/(80+M) 限制。单一猎物当日最多被取走 65%，摄入的 30% 进入消费者，其余返还碎屑。外加矿物会改变总量。无空间迁移，不预测真实群落。见[反馈、随机干旱与选择参数](life.md)。

### 统计与考核 / Statistics and scoring

For n recorded values y against simulated seconds t, [core.js](../src/core.js) computes mean Σy/n, sample SD √(Σ(y−ȳ)²/(n−1)), slope Sₜᵧ/Sₜₜ, intercept ȳ−slope·t̄ and R² = Sₜᵧ²/(SₜₜSᵧᵧ), where S denotes centred cross-products summed over rows. Undefined quantities return null. A supplied absolute error bar is independent of the fit. Repeated points from deterministic models are not independent experimental replicates.

实验设计与趋势判断默认各占 50 分，比赛采用正确率百分数 × 1000 + 剩余秒。网络延迟影响速度项。详细规则见[考核与比赛](challenge.md)。

## 参考来源 / References

- Cambridge [0610 2026–28](https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf) and [9700 2025–27](https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf) for topic selection. [Selected syllabus mapping](TEACHING.md).
- OpenStax [Biology 2e](https://openstax.org/details/books/biology-2e), chapters 4–6, 12, 19, 30, 33, 41, 45–46 for cells, metabolism, inheritance, physiology and ecology. [Types of tissues](https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues) for anatomy.
- FAO [Irrigation and Drainage Paper 56, chapter 3](https://www.fao.org/4/x0490e/x0490e07.htm), equation 11 for saturation vapour pressure. Links are documentation references only.

## RC.6

[Scientific review / 科学验收](SCIENCE.md) gives worked checks, explicit scope for all 45 models, aqueous solute contributions, legacy-save limits, the two uncalibrated cutaways, and 550,000 ecosystem steps. [教学指南](TEACHING.md) maps selected objectives and assessment limits. Scientific peer review and empirical calibration are pending.

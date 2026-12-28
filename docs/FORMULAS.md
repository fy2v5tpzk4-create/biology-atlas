# 45 组教学公式 / All 45 teaching functions

由 `node scripts/formulas.js` 从 [模型实现](../src/learnModels.js) 生成。x 为自变量，z 为对照参数，Δ 为可用步长。输出栏给出默认输入的计算结果，保留最多六位有效数字。请同时阅读[假设与来源](MODELS.md)。

Each expression is the actual prediction function in JavaScript notation, with ** for powers, PI for π, exp for the natural exponential and ?: for a conditional. Input ranges are inclusive. Δ is the step. The example gives (x, z) and y at startup rounded to six significant digits. An empty unit denotes a count, ratio or index. Use only the specified grids.

- sat(x,k) = x/(x+k)
- bell(x,m,w) = exp(−((x−m)/w)²)
- choose(n,k) = n!/(k!(n−k)!)
- waterChange and deficit are defined in [Transport](../src/transport.js) and explained in [Models](MODELS.md).

|#|名称 / Name|x|z|y|y(x,z)|Example|
|---|---|---|---|---|---|---|
|1|细胞实际大小 / Cell dimensions|图像长度 / Image length [1, 100] mm Δ1|放大倍数 / Magnification [100, 1000] × Δ50|实际长度 / Actual length µm|`(1000 * x) / z`|(20, 400) → 50|
|2|目镜标定 / Eyepiece calibration|重合目镜格 / Eyepiece divisions [1, 100]  Δ1|物台跨度 / Stage span [10, 500] µm Δ10|每格长度 / Length per division µm|`z / x`|(40, 100) → 2.5|
|3|立方体表面积比 / Cube exchange geometry|边长 / Side [1, 30] mm Δ1|暴露面积比例 / Exposed fraction [0, 100] % Δ1|有效面积体积比 / Exposed area per volume mm⁻¹|`(6 * z) / (100 * x)`|(5, 100) → 1.2|
|4|扩散距离 / Diffusion distance|时间 / Elapsed time [0, 60] min Δ1|扩散系数 / Diffusivity [10, 1000] µm²/s Δ10|单轴均方根位移 / 1D RMS displacement µm|`sqrt(120 * x * z)`|(10, 250) → 547.723|
|5|膜通量 / Membrane flux|浓度差 / Concentration difference [0, 50] mol/m³ Δ1|膜厚 / Thickness [1, 100] µm Δ1|通量 / Flux µmol/m²/s|`(100 * x) / z`|(10, 20) → 50|
|6|马铃薯渗透 / Potato osmosis|外液蔗糖 / External sucrose [0, 1] mol/L Δ0.05|时间 / Elapsed time [0, 60] min Δ1|质量变化 / Mass change %|`waterChange(100, 100, 0.35, x, 60 * z)`|(0.2, 10) → 8.68049|
|7|溶质势 / Solute potential|浓度 / Concentration [0, 100] mmol/L Δ1|温度 / Temperature [0, 70] °C Δ1|溶质势 / Solute potential kPa|`-x * 0.008314 * (273.15 + z)`|(10, 25) → -24.7882|
|8|主动吸收 / Active uptake|浓度 / Concentration [0, 100] mmol/L Δ1|ATP 供应 / ATP supply [0, 100] % Δ1|泵入速率 / Pump influx a.u.|`z * sat(x, 12)`|(10, 80) → 36.3636|
|9|底物饱和 / Substrate saturation|浓度 / Concentration [0, 100] mmol/L Δ1|最大速率 / Maximum rate [0, 100] µmol/min Δ1|初速 / Initial rate µmol/min|`z * sat(x, 20)`|(10, 40) → 13.3333|
|10|温度与酶 / Enzyme thermal response|温度 / Temperature [0, 70] °C Δ1|酶量 / Enzyme amount [0, 100] % Δ1|速率 / Rate a.u.|`(z * 2 ** ((x - 35) / 10)) / (1 + exp((x - 43) / 3))`|(25, 100) → 49.8764|
|11|胃蛋白酶与 pH / Pepsin pH response|酸碱度 / pH [2, 12]  Δ0.1|浓度 / Concentration [0, 100] mmol/L Δ1|速率 / Rate a.u.|`100 * bell(x, 2, 2) * sat(z, 10)`|(7, 10) → 0.0965227|
|12|竞争性抑制 / Competitive inhibition|抑制剂 / Inhibitor [0, 50] mmol/L Δ1|浓度 / Concentration [0, 100] mmol/L Δ1|速率 / Rate a.u.|`100 * sat(z, 10 * (1 + x / 5))`|(5, 10) → 33.3333|
|13|碘液检验淀粉 / Iodine starch test|淀粉 / Starch [0, 20] g/L Δ1|稀释倍数 / Dilution factor [1, 10] × Δ1|蓝黑深度 / Blue-black intensity %|`100 * (1 - exp(-x / z))`|(3, 2) → 77.687|
|14|还原糖检验 / Reducing sugars|浓度 / Concentration [0, 100] mmol/L Δ1|还原糖比例 / Reducing fraction [0, 100] % Δ1|氧化亚铜信号 / Cu₂O signal a.u.|`min(100, (x * z) / 50)`|(10, 80) → 16|
|15|双缩脲检验 / Biuret protein test|蛋白质 / Protein [0, 10] g/L Δ1|光程 / Path length [0.1, 2] cm Δ0.1|吸光度 / Absorbance AU|`0.1 * x * z`|(2, 1) → 0.2|
|16|脂肪乳浊试验 / Lipid emulsion|脂质 / Lipids [0, 100] mg Δ1|总体积 / Total volume [1, 50] mL Δ1|透光率 / Transmission %|`100 * exp((-0.3 * x) / z)`|(20, 10) → 54.8812|
|17|光补偿点 / Light compensation|光强 / Irradiance [0, 100] % Δ1|呼吸速率 / Respiration [0, 12] µmol/h Δ1|净氧释放 / Net oxygen release µmol/h|`20 * sat(x, 25) - z`|(50, 4) → 9.33333|
|18|碳限制 / Carbon limitation|溶解 CO₂ / Dissolved CO₂ [0, 100] µmol/L Δ1|光强 / Irradiance [0, 100] % Δ1|总固碳速率 / Gross carbon fixation µmol/h|`30 * min(sat(x, 15), sat(z, 20))`|(15, 50) → 15|
|19|斑叶产物 / Variegated leaves|绿色占比 / Green fraction [0, 100] % Δ1|各区域遮光率 / Shade cover per region [0, 100] % Δ1|显色面积比例 / Stained area %|`x * (1 - z / 100)`|(70, 20) → 56|
|20|光源距离 / Distance from lamp|灯距 / Distance [10, 100] cm Δ1|辐射功率 / Radiant power [1, 40] W Δ1|辐照度 / Irradiance W/m²|`z / (4 * PI * (x / 100) ** 2)`|(30, 15) → 13.2629|
|21|木质部示踪 / Xylem tracer|时间 / Elapsed time [0, 60] min Δ1|液流速度 / Sap speed [0, 5] mm/min Δ0.1|前沿距离 / Front distance mm|`x * z`|(10, 2) → 20|
|22|气泡蒸腾计 / Bubble potometer|气泡位移 / Bubble travel [0, 100] mm Δ1|毛细管半径 / Tube radius [0.1, 2] mm Δ0.1|吸水量 / Water uptake µL|`PI * z * z * x`|(30, 0.5) → 23.5619|
|23|湿度与蒸腾 / Humidity and transpiration|相对湿度 / Relative humidity [0, 100] % Δ1|叶温与气温 / Leaf and air temperature [5, 40] °C Δ1|蒸汽压亏缺 / Vapour pressure deficit kPa|`deficit(z, x)`|(50, 22) → 1.32197|
|24|萌发条件 / Germination|可用水分 / Available water [0, 100] % Δ1|氧供应 / Oxygen supply [0, 100] % Δ1|预计萌发率 / Expected germination %|`95 * (1 - exp(-x / 25)) * (1 - exp(-z / 30))`|(50, 90) → 78.0535|
|25|向光弯曲 / Phototropism|左右光差 / Light asymmetry [0, 100] % Δ1|生长时长 / Growth interval [0, 24] h Δ1|向光偏角 / Bend toward light °|`0.8 * x * (1 - exp(-z / 8))`|(50, 8) → 25.2848|
|26|发芽种子耗氧 / Seed respirometry|种子质量 / Seed mass [1, 30] g Δ1|时间 / Elapsed time [0, 60] min Δ1|耗氧量 / Oxygen used mL|`0.003 * x * z`|(5, 10) → 0.15|
|27|呼吸商 / Respiratory quotient|释放 CO₂ / CO₂ evolved [0, 100] mL Δ1|消耗 O₂ / O₂ used [1, 100] mL Δ1|呼吸商 / RQ |`x / z`|(35, 50) → 0.7|
|28|运动与心输出量 / Exercise cardiac output|负荷 / Workload [0, 100] % Δ1|每搏量 / Stroke volume [40, 120] mL Δ1|心输出量 / Cardiac output L/min|`((70 + x) * z) / 1000`|(20, 70) → 6.3|
|29|肺泡通气 / Alveolar ventilation|潮气量 / Tidal volume [200, 1500] mL Δ10|呼吸频率 / Breathing frequency [6, 40] /min Δ1|肺泡通气量 / Alveolar ventilation L/min|`((x - 150) * z) / 1000`|(500, 12) → 4.2|
|30|运动恢复 / Pulse recovery|休息时间 / Rest interval [0, 10] min Δ0.1|负荷 / Workload [0, 100] % Δ1|心率 / Pulse bpm|`70 + z * exp(-x / 2)`|(1, 20) → 82.1306|
|31|神经传导 / Nerve conduction|轴突长度 / Axon length [1, 150] cm Δ1|传导速度 / Conduction speed [1, 120] m/s Δ1|传导时间 / Transit time ms|`(10 * x) / z`|(50, 50) → 10|
|32|肾脏水回收 / Renal water balance|水重吸收 / Water reabsorbed [95, 99.9] % Δ0.1|每日滤液 / Daily filtrate [100, 200] L Δ1|尿量 / Urine volume L/d|`z * (1 - x / 100)`|(99, 180) → 1.8|
|33|血糖负反馈 / Glucose feedback|时间 / Elapsed time [0, 60] min Δ1|反馈强度 / Feedback strength [0, 100] % Δ1|血糖 / Glucose mmol/L|`5 + 3 * exp((-x * z) / 2000)`|(10, 60) → 7.22245|
|34|完全显性 / Complete dominance|亲本一的 A 拷贝 / Parent 1 copies of A [0, 2]  Δ1|亲本二的 A 拷贝 / Parent 2 copies of A [0, 2]  Δ1|显性表型概率 / Dominant phenotype %|`100 * (1 - (1 - x / 2) * (1 - z / 2))`|(1, 1) → 75|
|35|杂合子比例 / Heterozygote frequency|亲本一的 A 拷贝 / Parent 1 copies of A [0, 2]  Δ1|亲本二的 A 拷贝 / Parent 2 copies of A [0, 2]  Δ1|Aa 概率 / Probability of Aa %|`25 * (x * (2 - z) + z * (2 - x))`|(1, 0) → 50|
|36|多基因加性性状 / Additive polygenic trait|增效等位基因总数 / Total increasing copies [0, 4]  Δ1|独立位点数 / Independent loci [2, 6]  Δ1|指定拷贝数概率 / Exact count probability %|`(100 * choose(2 * z, x)) / 4 ** z`|(2, 2) → 37.5|
|37|遗传平衡 / Hardy–Weinberg|A 等位基因频率 / Frequency of A [0, 100] % Δ1|群体大小 / Population size [100, 10000]  Δ100|预计 aa 个体 / Expected aa |`z * (1 - x / 100) ** 2`|(40, 1000) → 360|
|38|自然选择 / Natural selection|A 等位基因频率 / Frequency of A [0, 100] % Δ1|aa 选择系数 / Selection against aa [0, 99] % Δ1|选择后 A 频率 / Post-selection A %|`(x === 0 ? 0 : x / (1 - (z / 100) * (1 - x / 100) ** 2))`|(40, 30) → 44.843|
|39|孟德尔拟合检验 / Mendelian goodness of fit|观察到隐性个数 / Recessive count [0, 100]  Δ1|总个数 / Total count [100, 400]  Δ1|卡方值 / Chi-square |`(x - z / 4) ** 2 * (4 / z + 4 / (3 * z))`|(30, 100) → 1.33333|
|40|样方估算 / Quadrat estimate|观察总株数 / Plant count [0, 500]  Δ1|随机样方面积总和 / Random area sampled [1, 50] m² Δ1|估计密度 / Estimated density /m²|`x / z`|(60, 10) → 6|
|41|标记重捕 / Mark–recapture|重捕标记数 / Marked recaptures [1, 40]  Δ1|原标记数 / Initially marked [40, 200]  Δ1|估计数量 / Population estimate |`(40 * z) / x`|(10, 50) → 200|
|42|逻辑斯蒂增长 / Logistic growth|时间 / Time [0, 100] d Δ1|环境容纳量 / Carrying capacity [50, 1000]  Δ1|预计数量 / Expected population |`z / (1 + (z / 20 - 1) * exp(-0.1 * x))`|(20, 400) → 112.002|
|43|营养级传递 / Trophic transfer|传递次数 / Transfers [0, 4]  Δ1|传递效率 / Transfer efficiency [5, 30] % Δ1|可用能量 / Available energy kJ|`10000 * (z / 100) ** x`|(2, 10) → 100|
|44|物种多样性 / Species diversity|第一种占比 / First species share [0, 100] % Δ1|其余等丰度物种数 / Other equally common species [1, 10]  Δ1|辛普森多样性 / Simpson diversity |`1 - (x / 100) ** 2 - (1 - x / 100) ** 2 / z`|(20, 3) → 0.746667|
|45|有机污染耗氧 / Organic loading|最终生化需氧量 / Ultimate BOD [0, 20] mg/L Δ1|封闭时长 / Closed interval [0, 10] d Δ1|剩余溶氧 / Remaining oxygen mg/L|`max(0, 9 - x * (1 - exp(-0.23 * z)))`|(6, 3) → 6.00946|

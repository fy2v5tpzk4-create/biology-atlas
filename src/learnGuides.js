// The first parameter fixes the control. The array lists independent-variable settings.
export const guides = [];
function guide(fixed, inputs, question, interpretation) {
  guides.push({ fixed, inputs, question, interpretation });
}
guide(
  400,
  [10, 20, 40],
  "图像长度加倍，换算的实际长度怎样变化？|What happens to calculated size when image length doubles?",
  "10 mm 相当于 25 µm。在同一放大倍数下，图像越长代表样本越大。|10 mm represents 25 µm. At fixed magnification a longer image indicates a larger specimen.",
);
guide(
  100,
  [20, 40, 80],
  "同一物台长度覆盖更多目镜格时，每格长度怎样变化？|How does the calibration change as more eyepiece divisions fit the same span?",
  "每格从 5 降至 1.25 µm。更换物镜后需重新标定。|Each division falls from 5 to 1.25 µm. Recalibrate after changing objective.",
);
guide(
  100,
  [1, 2, 4],
  "比较相邻两次表面积体积比，解释小细胞的优势。|Compare successive ratios. What advantage does a smaller cell have?",
  "边长加倍，比值减半。单位体积可交换物质的面积随之减小。|Doubling the side halves exchange area per unit volume.",
);
guide(
  250,
  [1, 4, 16],
  "将位移平方除以时间，结果是否恒定？|Does squared displacement divided by time stay constant?",
  "时间增至四倍，均方根位移仅加倍。随机扩散没有恒定的前进速度。|Four times the duration doubles RMS displacement. Random diffusion has no fixed forward speed.",
);
guide(
  20,
  [0, 10, 20],
  "用通量差除以浓度差的变化量，比较两段斜率。|Compare the flux slopes over the two intervals.",
  "两段斜率相同。膜厚固定且无主动运输时，零浓度差对应零净通量。|Slopes match. At fixed thickness without active transport, zero gradient gives no net flux.",
);
guide(
  30,
  [0.2, 0.35, 0.5],
  "质量变化在哪个浓度变号？|Where does mass change switch sign?",
  "0.35 mol/L 处净变化为零，水仍双向移动。高浓度一侧薯条失水。|At 0.35 mol/L water still moves both ways despite zero net change. More concentrated solution causes loss.",
);
guide(
  25,
  [0, 50, 100],
  "比较纯水和两份蔗糖液的溶质势。|Compare solute potential in pure water and two sucrose solutions.",
  "纯水的溶质势为零。浓度加倍，负值的绝对值加倍。总水势还可能含压力项。|Pure water has zero solute potential. Doubling concentration doubles its negative magnitude. Total water potential may include pressure.",
);
guide(
  80,
  [0, 12, 24, 96],
  "比较相同浓度增量对离子泵入速率的影响。|Compare uptake gains for equal concentration increments.",
  "前两个 12 mmol/L 增量的效果依次减小，有限载体逐渐趋于饱和。|The second 12 mmol/L increase gives a smaller gain as finite carriers approach saturation.",
);
guide(
  40,
  [10, 20, 40, 100],
  "找出初速为最大值一半的浓度。|Find the concentration at half the maximum rate.",
  "20 µmol/min 对应 20 mmol/L，即模型的 Km。测得的最高点仍低于理论极限。|20 µmol/min occurs at 20 mmol/L, the model Km. The highest sampled rate remains below the theoretical limit.",
);
guide(
  100,
  [20, 30, 40, 50, 60],
  "找出读数最高的温度，再用较小间隔检查附近。|Locate the highest sampled rate and refine the temperature interval nearby.",
  "峰值靠近 39°C。最高采样值只能近似最适温度，不同酶的峰值会不同。|The peak is near 39°C. A sampled maximum only estimates the optimum, which varies by enzyme.",
);
guide(
  10,
  [2, 4, 7],
  "比较偏酸和中性条件下的活性。能确定整个最适范围吗？|Compare acidic and neutral activity. Can these data establish the entire optimum range?",
  "pH 2 是可测范围下界，无法从这些读数判断更酸时的趋势。|pH 2 is the lower limit here. These readings cannot establish the trend at lower pH.",
);
guide(
  100,
  [0, 5, 10, 20],
  "抑制剂加倍是否让速率减半？|Does doubling inhibitor halve the rate?",
  "抑制剂改变的是表观 Km。速率还受底物浓度影响，不能简单按比例折半。|Inhibitor changes apparent Km. The rate also depends on substrate concentration and does not simply halve.",
);
guide(
  2,
  [0, 1, 2, 10, 20],
  "在哪一段最容易辨别淀粉浓度差异？|Where is a difference in starch concentration easiest to detect?",
  "高浓度时颜色接近饱和。低浓度区域单位浓度变化的信号更明显。|Colour approaches saturation at high concentration. Signal changes per unit concentration are stronger near the low end.",
);
guide(
  80,
  [0, 30, 60, 90, 100],
  "为何两个不同浓度会产生相同的高读数？|Why do two high concentrations produce identical readings?",
  "模型中的试剂上限使信号停在 100。平台上的相同读数不能证明糖浓度相同。|The reagent ceiling caps the signal at 100. Equal plateau readings cannot establish equal sugar concentrations.",
);
guide(
  1,
  [0, 2, 4, 6],
  "以零浓度为空白，计算吸光度曲线的斜率。|Use zero concentration as the blank and estimate the absorbance slope.",
  "每增加 1 g/L，吸光度增加 0.1。该斜率只适用于当前光程和校准条件。|Absorbance rises by 0.1 per g/L. This calibration depends on path length and assay conditions.",
);
guide(
  10,
  [0, 10, 20, 30],
  "每多 10 mg 脂质，透光率减少相同的量还是相同的比例？|Does transmission fall by a fixed amount or a fixed fraction per 10 mg?",
  "相邻读数比约为 0.74。散射使透光率按比例衰减。|Successive readings have a ratio near 0.74. Scattering attenuates transmission by a constant fraction.",
);
guide(
  4,
  [0, 6, 7, 25],
  "用相邻正负读数夹出光补偿点。|Bracket the light compensation point with opposite signs.",
  "补偿点在 6% 与 7% 之间。此时光合和呼吸仍在进行。|Compensation lies between 6% and 7%. Both respiration and photosynthesis continue there.",
);
guide(
  20,
  [0, 10, 15, 30, 60],
  "从何处开始增加二氧化碳不再提高速率？|Where does extra carbon dioxide cease to increase fixation?",
  "15 µmol/L 时两项限制相等，此后光照成为限制因素。|At 15 µmol/L the two limits coincide. Light limits further gains.",
);
guide(
  20,
  [0, 50, 100],
  "叶片全绿时为何显色比例仍不足 100%？|Why is staining incomplete even on a fully green leaf?",
  "每区仍有 20% 受遮挡。显色需要绿色组织与光照重叠。|A fifth of each region is still shaded. Staining requires overlap between green tissue and light.",
);
guide(
  15,
  [10, 20, 40],
  "距离加倍时，辐照度与最初值的比是多少？|What fraction of initial irradiance remains after doubling distance?",
  "每次加倍后剩四分之一。光合速率还受其他因素限制，不一定同比下降。|Each doubling leaves one quarter. Other constraints prevent assuming a proportional fall in photosynthesis.",
);
guide(
  2,
  [0, 5, 15, 30],
  "计算不同时间段中染料前沿的平均速度。|Calculate average tracer speed over distinct intervals.",
  "各段均为 2 mm/min，符合等速假设。真实染料前沿还会扩散。|Each interval gives 2 mm/min under constant flow. A real tracer front also spreads.",
);
guide(
  0.5,
  [0, 10, 20, 30],
  "将吸水量增量除以位移增量，得到哪个几何量？|Which geometric quantity does volume change per displacement give?",
  "每毫米约 0.785 µL，数值等于管截面积的平方毫米数。并非所有吸水都用于蒸腾。|About 0.785 µL/mm corresponds to tube area in mm². Some uptake may be retained.",
);
guide(
  22,
  [0, 50, 100],
  "空气饱和时蒸腾驱动力怎样变化？|What happens to the driving force at saturated humidity?",
  "叶温等于气温时亏缺降至零。若两者温度不同，这个判断可能改变。|The deficit reaches zero at equal leaf and air temperatures. Different temperatures may change that conclusion.",
);
guide(
  90,
  [0, 25, 50, 100],
  "比较低水分与高水分时增加供水的收益。|Compare the benefit of added water at low and high availability.",
  "缺水时收益最大。这里固定了氧供应，没有模拟积水造成的缺氧。|Gains are greatest when dry. Oxygen is fixed, so waterlogging effects are excluded.",
);
guide(
  8,
  [0, 25, 50, 100],
  "同一生长期内，比较光照对称与不对称时的弯曲。|Compare bending under symmetric and asymmetric light for the same interval.",
  "光差为零时无定向弯曲，但两侧仍可生长。偏角只反映两侧生长的差异。|Symmetric light gives no directional bend even if both sides grow. Angle reflects unequal extension.",
);
guide(
  10,
  [1, 5, 10, 20],
  "将总耗氧量除以质量和时间，比较单位质量速率。|Divide uptake by mass and duration to compare mass-specific rates.",
  "各组均为 0.003 mL/g/min。总量增加不能说明单位质量代谢更快。|All groups give 0.003 mL/g/min. More total oxygen use need not mean faster metabolism per gram.",
);
guide(
  50,
  [35, 40, 50],
  "哪个读数符合完全氧化葡萄糖的气体比例？|Which reading matches complete glucose oxidation?",
  "50 mL 对 50 mL 时呼吸商为 1。较低值可与脂肪参与氧化一致，不能单独鉴别底物。|Equal 50 mL volumes give RQ 1. Lower values can fit fat use but cannot uniquely identify a substrate.",
);
guide(
  70,
  [0, 30, 60, 90],
  "计算负荷每提高 30 个百分点增加的心输出量。|Calculate the output gain per 30 percentage points of workload.",
  "每次增加 2.1 L/min，因为每搏量保持恒定。人体运动时每搏量也可能改变。|Each increment adds 2.1 L/min because stroke volume is fixed. In exercise it may also change.",
);
guide(
  12,
  [200, 350, 500],
  "对比总通气量与肺泡通气量之差。|Compare total minute ventilation with alveolar ventilation.",
  "各组相差 1.8 L/min，即 12 次呼吸中的死腔通气量。|Each differs by 1.8 L/min, the dead-space ventilation over twelve breaths.",
);
guide(
  80,
  [0, 2, 4, 6],
  "先减去静息心率 70，再比较每两分钟剩余的比例。|Subtract resting pulse 70 and compare the fraction remaining every two minutes.",
  "每两分钟多余心率约剩 37%。时间常数不同于半衰期。|About 37% of excess pulse remains per two minutes. The time constant differs from the half-life.",
);
guide(
  50,
  [25, 50, 100],
  "比较长度加倍时传导时间的变化。|Compare conduction times after doubling length.",
  "长度加倍使传导时间也加倍。完整反应还涉及突触和效应器延迟。|Transit time doubles with length. A full response also includes synaptic and effector delays.",
);
guide(
  180,
  [98, 99, 99.5],
  "重吸收率由 99% 提高到 99.5% 时尿量减少多少？|How much does urine volume fall from 99% to 99.5% reabsorption?",
  "每天由 1.8 L 降至 0.9 L。排出的比例减半，即使重吸收率只增加 0.5 个百分点。|Volume falls from 1.8 to 0.9 L/day. The excreted fraction halves despite only a half-point rise in reabsorption.",
);
guide(
  60,
  [0, 20, 40, 60],
  "比较相邻时间段血糖下降的幅度。|Compare glucose decreases over successive intervals.",
  "越接近设定点下降越慢。模型没有持续摄入、延迟或过冲。|The fall slows near the set point. This model excludes further intake, delay and overshoot.",
);
guide(
  1,
  [0, 1, 2],
  "在棋盘格中分别计数含 A 的格子。|Count squares with at least one A for each cross.",
  "与 Aa 杂交时，aa、Aa、AA 亲本分别使显性表型概率为 50%、75%、100%。|Crossing aa, Aa and AA with Aa gives dominant phenotypes with probabilities 50%, 75% and 100%.",
);
guide(
  0,
  [0, 1, 2],
  "固定隐性纯合亲本，哪组后代全为杂合子？|With one recessive homozygote fixed, which cross gives only heterozygotes?",
  "AA 与 aa 杂交时，每个子代都从双方各得一种不同等位基因。|In AA × aa each offspring receives different alleles from the two parents.",
);
guide(
  2,
  [0, 1, 2, 3, 4],
  "将五组概率分别乘以 16，比较两端与中央。|Multiply each probability by 16 and compare tails with the centre.",
  "组合数为 1、4、6、4、1。不同基因型组合可得到相同的加性表型。|Counts are 1, 4, 6, 4, 1. Distinct genotypes can produce the same additive phenotype.",
);
guide(
  1000,
  [0, 50, 75, 100],
  "当 a 频率从 50% 减半为 25%，预计 aa 数量如何变化？|How does expected aa count change as a frequency halves from 50% to 25%?",
  "由 250 降为 62.5。期望数可为小数，实际计数一定是整数。|It falls from 250 to 62.5. Expectations may be fractional while observed counts are integers.",
);
guide(
  30,
  [0, 25, 50, 90, 100],
  "比较选择前后频率差，为什么两端没有变化？|Compare before and after frequencies. Why are endpoints unchanged?",
  "选择不能产生缺失的等位基因。当 a 稀少时，多数 a 藏在杂合子中。|Selection cannot create a missing allele. When rare, most a copies occur in heterozygotes.",
);
guide(
  100,
  [15, 25, 35],
  "观察数在期望值两侧等距时，卡方值如何比较？|Compare chi-square for equal deviations either side of expectation.",
  "15 与 35 给出相同统计量，平方消除了方向。数值越大表示偏离越明显。|15 and 35 produce equal statistics because squaring removes sign. Larger values indicate greater discrepancy.",
);
guide(
  10,
  [10, 50, 100],
  "把样方密度外推至 100 平方米，需作什么假设？|What assumption permits extrapolation to 100 square metres?",
  "密度乘以总面积得到估计数。样方必须具有代表性，聚集分布可能增加抽样误差。|Multiply density by area for estimated abundance. Quadrats must be representative and clustering can increase sampling error.",
);
guide(
  50,
  [5, 10, 20],
  "重捕标记数加倍时，估计种群数量如何变化？|How does doubling marked recaptures affect estimated population?",
  "估计数减半。若标记脱落，重捕标记数偏低，估计数可能偏高。|The estimate halves. Lost tags reduce observed recaptures and can inflate the estimate.",
);
guide(
  400,
  [0, 20, 30, 40, 60, 100],
  "用数量增量除以天数，找出增长最快的采样区间。|Divide population increments by elapsed days to locate the fastest sampled interval.",
  "瞬时增长在约 200 个体时最快。接近容纳量时资源限制增强。|Instantaneous growth peaks near 200 individuals. Resource limitation grows stronger near capacity.",
);
guide(
  10,
  [0, 1, 2, 3, 4],
  "从生产者到三级消费者，能量还剩初始值的多少？|What fraction of producer energy reaches a tertiary consumer?",
  "经过三次传递，剩 10 kJ，即初始的 0.1%。呼吸与未摄食等造成损失。|After three transfers 10 kJ remains, or 0.1%. Losses include respiration and uneaten material.",
);
guide(
  3,
  [0, 25, 50, 75, 100],
  "保持另外三种均分剩余比例，哪种分配使多样性最大？|With three species sharing the remainder equally, which allocation maximises diversity?",
  "四种各占 25% 时指数为 0.75。优势度过高会降低均匀度和指数。|Four equal shares give 0.75. Dominance reduces evenness and the index.",
);
guide(
  5,
  [0, 5, 10, 15, 20],
  "曲线到零后，能否根据溶氧区分更大的需氧量？|Can dissolved oxygen distinguish higher demands once it reaches zero?",
  "氧被耗尽后读数不能继续下降，剩余需氧量仍可能不同。|Once oxygen is exhausted the reading cannot fall further, although unmet demand can differ.",
);

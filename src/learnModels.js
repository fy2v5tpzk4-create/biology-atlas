import { waterChange, deficit } from "./transport.js";
// Quantitative teaching models. Coefficients and observation windows are illustrative.
const { exp, sqrt, min, max, abs, PI } = Math;
const sat = (x, k) => x / (x + k),
  bell = (x, m, w) => exp(-(((x - m) / w) ** 2));
const v = (label, unit, max, initial, min = 0, step = 1) => ({
  label,
  unit,
  min,
  max,
  step,
  initial,
});
const pct = (label, i = 50) => v(label, "%", 100, i);
const temp = v("温度|Temperature", "°C", 70, 25),
  time = v("时间|Elapsed time", "min", 60, 10);
const light = pct("光强|Irradiance"),
  ph = v("酸碱度|pH", "", 12, 7, 2, 0.1);
const conc = v("浓度|Concentration", "mmol/L", 100, 10);
const exercise = pct("负荷|Workload", 20);
const freq = pct("A 等位基因频率|Frequency of A", 40);
const scope = "载玻片、显微镜|Slide and microscope";
const pond = "水草、光源、氧传感器|Pondweed, lamp and oxygen sensor";
const seed = "种子、培养皿、直尺|Seeds, dish and ruler";
const pop = "种群计数器|Population counter";
const enzyme = "酶模型、计时器、比色计|Enzyme model, timer and colorimeter";
const output = "速率|Rate";
export const experiments = [];
function add(title, tools, x, z, out, unit, predict, principle) {
  experiments.push({
    id: experiments.length + 1,
    title,
    tools,
    x,
    z,
    output: out,
    unit,
    predict,
    principle,
  });
}
// Structure, membranes
add(
  "细胞实际大小|Cell dimensions",
  scope,
  v("图像长度|Image length", "mm", 100, 20, 1),
  v("放大倍数|Magnification", "×", 1000, 400, 100, 50),
  "实际长度|Actual length",
  "µm",
  (x, z) => (1000 * x) / z,
  "图像长度除以放大倍数，统一单位。|Divide image length by magnification after converting units.",
);
add(
  "目镜标定|Eyepiece calibration",
  "测微尺、目镜|Stage micrometer and eyepiece",
  v("重合目镜格|Eyepiece divisions", "", 100, 40, 1),
  v("物台跨度|Stage span", "µm", 500, 100, 10, 10),
  "每格长度|Length per division",
  "µm",
  (x, z) => z / x,
  "同一物台跨度内格数越多，每格代表的长度越小。|More divisions across a fixed span mean fewer micrometres per division.",
);
add(
  "立方体表面积比|Cube exchange geometry",
  "琼脂块、直尺|Agar cube and ruler",
  v("边长|Side", "mm", 30, 5, 1),
  pct("暴露面积比例|Exposed fraction", 100),
  "有效面积体积比|Exposed area per volume",
  "mm⁻¹",
  (x, z) => (6 * z) / (100 * x),
  "立方体面积按边长平方增长，体积按立方增长。|Area scales with side squared, volume with side cubed.",
);
add(
  "扩散距离|Diffusion distance",
  "染料、凝胶、计时器|Dye, gel and timer",
  time,
  v("扩散系数|Diffusivity", "µm²/s", 1000, 250, 10, 10),
  "单轴均方根位移|1D RMS displacement",
  "µm",
  (x, z) => sqrt(120 * x * z),
  "无界随机扩散的均方位移与时间成正比。|Mean squared displacement grows linearly in unbounded diffusion.",
);
add(
  "膜通量|Membrane flux",
  "双室膜、浓度计|Membrane chambers and meter",
  v("浓度差|Concentration difference", "mol/m³", 50, 10),
  v("膜厚|Thickness", "µm", 100, 20, 1),
  "通量|Flux",
  "µmol/m²/s",
  (x, z) => (100 * x) / z,
  "稳态通量正比于浓度梯度，设扩散系数为 10⁻¹⁰ m²/s。|Steady flux follows the concentration gradient at D = 10⁻¹⁰ m²/s.",
);
add(
  "马铃薯渗透|Potato osmosis",
  "薯条、蔗糖液、天平|Potato strips, sucrose and balance",
  v("外液蔗糖|External sucrose", "mol/L", 1, 0.2, 0, 0.05),
  time,
  "质量变化|Mass change",
  "%",
  (x, z) => waterChange(100, 100, 0.35, x, 60 * z),
  "假设等渗点 0.35 mol/L，水净移向较低水势。|Water moves toward lower water potential. Assumed isotonic point 0.35 mol/L.",
);
add(
  "溶质势|Solute potential",
  "水势计、蔗糖|Water potential meter and sucrose",
  conc,
  temp,
  "溶质势|Solute potential",
  "kPa",
  (x, z) => -x * 0.008314 * (273.15 + z),
  "理想稀溶液中非电解质的溶质势为 −CRT。|For a dilute ideal non-electrolyte, solute potential is −CRT.",
);
add(
  "主动吸收|Active uptake",
  "根毛模型、离子计|Root hair model and ion meter",
  conc,
  pct("ATP 供应|ATP supply", 80),
  "泵入速率|Pump influx",
  "a.u.",
  (x, z) => z * sat(x, 12),
  "逆梯度运输需要能量，载体数量限制最大通量。|Uphill transport requires energy and has finite carrier capacity.",
);
// Biochemistry
add(
  "底物饱和|Substrate saturation",
  enzyme,
  conc,
  v("最大速率|Maximum rate", "µmol/min", 100, 40),
  "初速|Initial rate",
  "µmol/min",
  (x, z) => z * sat(x, 20),
  "米氏模型中底物达到 Km (20 mmol/L) 时初速为最大值一半。|Michaelis–Menten rate is half maximal at Km (20 mmol/L).",
);
add(
  "温度与酶|Enzyme thermal response",
  enzyme,
  temp,
  pct("酶量|Enzyme amount", 100),
  output,
  "a.u.",
  (x, z) => (z * 2 ** ((x - 35) / 10)) / (1 + exp((x - 43) / 3)),
  "升温提高碰撞频率，但高温降低活性酶比例。|Warming speeds collisions while heat reduces the active enzyme fraction.",
);
add(
  "胃蛋白酶与 pH|Pepsin pH response",
  enzyme,
  ph,
  conc,
  output,
  "a.u.",
  (x, z) => 100 * bell(x, 2, 2) * sat(z, 10),
  "胃蛋白酶偏好强酸性，活性位点受电离影响。|Pepsin favours acidic conditions as ionisation affects its active site.",
);
add(
  "竞争性抑制|Competitive inhibition",
  enzyme,
  v("抑制剂|Inhibitor", "mmol/L", 50, 5),
  conc,
  output,
  "a.u.",
  (x, z) => 100 * sat(z, 10 * (1 + x / 5)),
  "竞争性抑制提高表观 Km，最大速率不变。|Competitive inhibition increases apparent Km without changing Vmax.",
);
add(
  "碘液检验淀粉|Iodine starch test",
  "碘液、点滴板|Iodine and spotting tile",
  v("淀粉|Starch", "g/L", 20, 3),
  v("稀释倍数|Dilution factor", "×", 10, 2, 1),
  "蓝黑深度|Blue-black intensity",
  "%",
  (x, z) => 100 * (1 - exp(-x / z)),
  "碘与直链淀粉形成有色复合物，深色区分辨力下降。|Iodine colours amylose and the signal saturates at high concentration.",
);
add(
  "还原糖检验|Reducing sugars",
  "本尼迪特试剂、色卡|Benedict reagent and colour chart",
  conc,
  pct("还原糖比例|Reducing fraction", 80),
  "氧化亚铜信号|Cu₂O signal",
  "a.u.",
  (x, z) => min(100, (x * z) / 50),
  "在统一虚拟条件下，还原糖产生沉淀，试剂可成为限制因素。|Under fixed virtual conditions reducing sugars form precipitate until reagent limits the signal.",
);
add(
  "双缩脲检验|Biuret protein test",
  "双缩脲试剂、比色计|Biuret reagent and colorimeter",
  v("蛋白质|Protein", "g/L", 10, 2),
  v("光程|Path length", "cm", 2, 1, 0.1, 0.1),
  "吸光度|Absorbance",
  "AU",
  (x, z) => 0.1 * x * z,
  "肽键显紫色，在线性范围内吸光度正比于浓度和光程。|Peptide bonds produce violet colour. Absorbance scales with concentration and path length in the linear range.",
);
add(
  "脂肪乳浊试验|Lipid emulsion",
  "乳浊液、透光计|Emulsion and photometer",
  v("脂质|Lipids", "mg", 100, 20),
  v("总体积|Total volume", "mL", 50, 10, 1),
  "透光率|Transmission",
  "%",
  (x, z) => 100 * exp((-0.3 * x) / z),
  "固定液滴大小时，脂滴散射使透光率降低。|At fixed droplet size, lipid scattering reduces transmission.",
);
// Plants and respiration
add(
  "光补偿点|Light compensation",
  pond,
  light,
  v("呼吸速率|Respiration", "µmol/h", 12, 4),
  "净氧释放|Net oxygen release",
  "µmol/h",
  (x, z) => 20 * sat(x, 25) - z,
  "净产氧量是光合作用产氧量减呼吸耗氧量。|At compensation photosynthetic oxygen balances respiratory consumption.",
);
add(
  "碳限制|Carbon limitation",
  pond,
  v("溶解 CO₂|Dissolved CO₂", "µmol/L", 100, 15),
  light,
  "总固碳速率|Gross carbon fixation",
  "µmol/h",
  (x, z) => 30 * min(sat(x, 15), sat(z, 20)),
  "最小值近似模型中增加非限制因素不能提高速率。|In a minimum model increasing a non-limiting factor has no effect.",
);
add(
  "斑叶产物|Variegated leaves",
  "斑叶、碘液|Variegated leaf and iodine",
  pct("绿色占比|Green fraction", 70),
  pct("各区域遮光率|Shade cover per region", 20),
  "显色面积比例|Stained area",
  "%",
  (x, z) => x * (1 - z / 100),
  "假定预先无淀粉，仅受光的绿色组织积累可检淀粉。|Only illuminated green tissue accumulates detectable starch in an initially destarched model.",
);
add(
  "光源距离|Distance from lamp",
  pond,
  v("灯距|Distance", "cm", 100, 30, 10),
  v("辐射功率|Radiant power", "W", 40, 15, 1),
  "辐照度|Irradiance",
  "W/m²",
  (x, z) => z / (4 * PI * (x / 100) ** 2),
  "理想各向同性点光源的辐照度遵循平方反比。|An isotropic point source obeys the inverse-square law.",
);
add(
  "木质部示踪|Xylem tracer",
  "茎、染料、直尺|Stem, dye and ruler",
  time,
  v("液流速度|Sap speed", "mm/min", 5, 2, 0, 0.1),
  "前沿距离|Front distance",
  "mm",
  (x, z) => x * z,
  "忽略扩散，示踪剂随木质部水流等速移动。|Neglecting diffusion, tracer follows the xylem stream.",
);
add(
  "气泡蒸腾计|Bubble potometer",
  "蒸腾计、枝条|Potometer and shoot",
  v("气泡位移|Bubble travel", "mm", 100, 30),
  v("毛细管半径|Tube radius", "mm", 2, 0.5, 0.1, 0.1),
  "吸水量|Water uptake",
  "µL",
  (x, z) => PI * z * z * x,
  "吸水量等于管截面积乘位移，仅近似蒸腾损失。|Cross-section times displacement gives uptake, a proxy for transpiration.",
);
add(
  "湿度与蒸腾|Humidity and transpiration",
  "叶片、湿度计|Leaf and hygrometer",
  pct("相对湿度|Relative humidity"),
  v("叶温与气温|Leaf and air temperature", "°C", 40, 22, 5),
  "蒸汽压亏缺|Vapour pressure deficit",
  "kPa",
  (x, z) => deficit(z, x),
  "叶内饱和时，空气越湿蒸腾驱动力越小。|Humid air lowers the driving force for water loss from a saturated leaf interior.",
);
add(
  "萌发条件|Germination",
  seed,
  pct("可用水分|Available water"),
  pct("氧供应|Oxygen supply", 90),
  "预计萌发率|Expected germination",
  "%",
  (x, z) => 95 * (1 - exp(-x / 25)) * (1 - exp(-z / 30)),
  "假设种子无休眠、温度适宜，水和氧共同限制萌发。|At suitable temperature, water and oxygen limit non-dormant seed germination.",
);
add(
  "向光弯曲|Phototropism",
  seed,
  pct("左右光差|Light asymmetry"),
  v("生长时长|Growth interval", "h", 24, 8),
  "向光偏角|Bend toward light",
  "°",
  (x, z) => 0.8 * x * (1 - exp(-z / 8)),
  "茎背光侧伸长较快，弯曲逐渐趋于饱和。|Faster extension on the shaded shoot side causes a saturating bend.",
);
add(
  "发芽种子耗氧|Seed respirometry",
  "呼吸计、萌发种子|Respirometer and germinating seeds",
  v("种子质量|Seed mass", "g", 30, 5, 1),
  time,
  "耗氧量|Oxygen used",
  "mL",
  (x, z) => 0.003 * x * z,
  "固定温压且扣除 CO₂ 影响时，气体减少反映耗氧。|At fixed temperature and pressure with CO₂ removed, volume loss tracks oxygen uptake.",
);
add(
  "呼吸商|Respiratory quotient",
  "气体分析仪|Gas analyser",
  v("释放 CO₂|CO₂ evolved", "mL", 100, 35),
  v("消耗 O₂|O₂ used", "mL", 100, 50, 1),
  "呼吸商|RQ",
  "",
  (x, z) => x / z,
  "同温同压时呼吸商为释放 CO₂ 与消耗 O₂ 体积之比。|RQ compares CO₂ output with oxygen uptake at equal temperature and pressure.",
);
// Physiology
add(
  "运动与心输出量|Exercise cardiac output",
  "脉搏计、心室模型|Pulse meter and ventricle",
  exercise,
  v("每搏量|Stroke volume", "mL", 120, 70, 40),
  "心输出量|Cardiac output",
  "L/min",
  (x, z) => ((70 + x) * z) / 1000,
  "示例心率为 70 加负荷百分数，心输出量为心率乘每搏量。|Illustrative pulse equals 70 plus workload percent. Multiply by stroke volume.",
);
add(
  "肺泡通气|Alveolar ventilation",
  "肺量计|Spirometer",
  v("潮气量|Tidal volume", "mL", 1500, 500, 200, 10),
  v("呼吸频率|Breathing frequency", "/min", 40, 12, 6),
  "肺泡通气量|Alveolar ventilation",
  "L/min",
  (x, z) => ((x - 150) * z) / 1000,
  "每次潮气量扣除假设的 150 mL 死腔再乘频率。|Subtract assumed dead space of 150 mL before multiplying by breathing frequency.",
);
add(
  "运动恢复|Pulse recovery",
  "脉搏计、秒表|Pulse meter and stopwatch",
  v("休息时间|Rest interval", "min", 10, 1, 0, 0.1),
  exercise,
  "心率|Pulse",
  "bpm",
  (x, z) => 70 + z * exp(-x / 2),
  "假设超出静息心率部分的恢复时间常数为两分钟。|Excess pulse above rest decays with a two-minute time constant.",
);
add(
  "神经传导|Nerve conduction",
  "反应计时模型|Latency model",
  v("轴突长度|Axon length", "cm", 150, 50, 1),
  v("传导速度|Conduction speed", "m/s", 120, 50, 1),
  "传导时间|Transit time",
  "ms",
  (x, z) => (10 * x) / z,
  "忽略突触延迟时，传导时间等于距离除以速度。|Excluding synaptic delay, transit time is distance divided by speed.",
);
add(
  "肾脏水回收|Renal water balance",
  "肾单位模型|Nephron model",
  v("水重吸收|Water reabsorbed", "%", 99.9, 99, 95, 0.1),
  v("每日滤液|Daily filtrate", "L", 200, 180, 100),
  "尿量|Urine volume",
  "L/d",
  (x, z) => z * (1 - x / 100),
  "简化水量平衡中，未重吸收的滤液水分排出。|A simple water balance excretes the fraction of filtered water left after reabsorption.",
);
add(
  "血糖负反馈|Glucose feedback",
  "内分泌模型|Endocrine model",
  time,
  pct("反馈强度|Feedback strength", 60),
  "血糖|Glucose",
  "mmol/L",
  (x, z) => 5 + 3 * exp((-x * z) / 2000),
  "从 8 mmol/L 起，净反馈使浓度趋向假设稳态 5 mmol/L。|From 8 mmol/L, feedback drives glucose toward a model set point of 5 mmol/L.",
);
// Genetics
const parentA = v("亲本一的 A 拷贝|Parent 1 copies of A", "", 2, 1);
const parentB = v("亲本二的 A 拷贝|Parent 2 copies of A", "", 2, 1);
const cards = "染色体卡、棋盘格|Chromosome cards and Punnett square";
export function punnett(a, b) {
  const alleles = (n) => ["aa", "Aa", "AA"][n].split("");
  return alleles(a).map((m) => alleles(b).map((p) => [m, p].sort().join("")));
}
add(
  "完全显性|Complete dominance",
  cards,
  parentA,
  parentB,
  "显性表型概率|Dominant phenotype",
  "%",
  (x, z) => 100 * (1 - (1 - x / 2) * (1 - z / 2)),
  "二倍体随机受精，至少一个 A 表现显性，aa 表现隐性。|Random fertilisation in diploids. A is dominant and only aa is recessive.",
);
add(
  "杂合子比例|Heterozygote frequency",
  cards,
  parentA,
  { ...parentB, initial: 0 },
  "Aa 概率|Probability of Aa",
  "%",
  (x, z) => 25 * (x * (2 - z) + z * (2 - x)),
  "杂合子可由两个方向的 A 与 a 配对产生。|Either parent may supply A in a heterozygote.",
);
export function choose(n, k) {
  let a = 1;
  for (let i = 1; i <= k; i++) a *= (n - i + 1) / i;
  return Math.round(a);
}
add(
  "多基因加性性状|Additive polygenic trait",
  cards,
  v("增效等位基因总数|Total increasing copies", "", 4, 2),
  v("独立位点数|Independent loci", "", 6, 2, 2),
  "指定拷贝数概率|Exact count probability",
  "%",
  (x, z) => (100 * choose(2 * z, x)) / 4 ** z,
  "双亲各位点均杂合，作用等大且无环境差异。总拷贝数为二项分布，可查前五类。|Both parents heterozygous at all loci. Equal effects without environmental variation give binomial counts. Explore the first five classes.",
);
add(
  "遗传平衡|Hardy–Weinberg",
  pop,
  freq,
  v("群体大小|Population size", "", 10000, 1000, 100, 100),
  "预计 aa 个体|Expected aa",
  "",
  (x, z) => z * (1 - x / 100) ** 2,
  "大群体随机交配，无选择、突变和迁移时 aa 频率为 q²。|In a large randomly mating population without selection, mutation or migration, aa frequency is q².",
);
add(
  "自然选择|Natural selection",
  pop,
  freq,
  v("aa 选择系数|Selection against aa", "%", 99, 30),
  "选择后 A 频率|Post-selection A",
  "%",
  (x, z) => (x === 0 ? 0 : x / (1 - (z / 100) * (1 - x / 100) ** 2)),
  "初始随机交配，AA、Aa 适合度为 1，aa 为 1−s。|Start in equilibrium with fitness 1 for AA and Aa, 1−s for aa.",
);
experiments[experiments.length - 1].z.max = 99;
add(
  "孟德尔拟合检验|Mendelian goodness of fit",
  cards,
  v("观察到隐性个数|Recessive count", "", 100, 30),
  v("总个数|Total count", "", 400, 100, 100),
  "卡方值|Chi-square",
  "",
  (x, z) => (x - z / 4) ** 2 * (4 / z + 4 / (3 * z)),
  "Aa 自交预期显隐 3:1，分别计算偏差平方除以期望值再相加。|Aa self-cross predicts 3 to 1. Sum squared deviations divided by expected counts.",
);
// Ecology
add(
  "样方估算|Quadrat estimate",
  "样方、卷尺|Quadrat and tape",
  v("观察总株数|Plant count", "", 500, 60),
  v("随机样方面积总和|Random area sampled", "m²", 50, 10, 1),
  "估计密度|Estimated density",
  "/m²",
  (x, z) => x / z,
  "代表性随机样本中总株数除以总抽样面积。|Divide total count by representative sampled area.",
);
add(
  "标记重捕|Mark–recapture",
  "标记卡、计数器|Tags and counter",
  v("重捕标记数|Marked recaptures", "", 40, 10, 1),
  v("原标记数|Initially marked", "", 200, 50, 40),
  "估计数量|Population estimate",
  "",
  (x, z) => (40 * z) / x,
  "第二次抽取 40 只，假设封闭、充分混合、标记不脱落且捕获概率相等。|Second catch of 40 with full mixing, closed population, retained marks and equal capture probability.",
);
add(
  "逻辑斯蒂增长|Logistic growth",
  pop,
  v("时间|Time", "d", 100, 20),
  v("环境容纳量|Carrying capacity", "", 1000, 400, 50),
  "预计数量|Expected population",
  "",
  (x, z) => z / (1 + (z / 20 - 1) * exp(-0.1 * x)),
  "初始 20，内禀增长率每日 0.1，密度制约使增长放缓。|Start at 20 with intrinsic rate 0.1 per day. Density dependence slows growth.",
);
add(
  "营养级传递|Trophic transfer",
  "能量金字塔|Energy pyramid",
  v("传递次数|Transfers", "", 4, 2),
  v("传递效率|Transfer efficiency", "%", 30, 10, 5),
  "可用能量|Available energy",
  "kJ",
  (x, z) => 10000 * (z / 100) ** x,
  "从 10000 kJ 生物量能量开始，每级仅转移固定比例。|Start with 10000 kJ in biomass. A constant fraction transfers at each step.",
);
add(
  "物种多样性|Species diversity",
  "物种清单|Species list",
  pct("第一种占比|First species share", 20),
  v("其余等丰度物种数|Other equally common species", "", 10, 3, 1),
  "辛普森多样性|Simpson diversity",
  "",
  (x, z) => 1 - (x / 100) ** 2 - (1 - x / 100) ** 2 / z,
  "有放回抽两次，物种不同的概率为 1−Σp²。|With replacement, two draws differ in species with probability 1−Σp².",
);
add(
  "有机污染耗氧|Organic loading",
  "溶氧仪、水样|Oxygen meter and water",
  v("最终生化需氧量|Ultimate BOD", "mg/L", 20, 6),
  v("封闭时长|Closed interval", "d", 10, 3),
  "剩余溶氧|Remaining oxygen",
  "mg/L",
  (x, z) => max(0, 9 - x * (1 - exp(-0.23 * z))),
  "初始 9 mg/L，无复氧和光合，一级耗氧近似在缺氧时截断。|Initially 9 mg/L without reaeration or photosynthesis. First-order demand is capped by oxygen supply.",
);

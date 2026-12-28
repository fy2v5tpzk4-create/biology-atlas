// Each block is a set of ten possible identifications with a shared vocabulary.
const deck = `蛋白质合成的直接场所|Direct site of protein synthesis|核糖体|Ribosome
含遗传物质且有双膜包围的细胞控制中心|Double-membrane control centre containing chromatin|细胞核|Nucleus
有氧呼吸中产生大部分ATP的细胞器|Organelle producing most ATP in aerobic respiration|线粒体|Mitochondrion
叶肉内吸收光能的细胞器|Light-harvesting organelle in mesophyll|叶绿体|Chloroplast
由纤维素构成的植物细胞外层|Outer cellulose layer of a plant cell|细胞壁|Cell wall
选择性控制物质进出细胞的薄层|Thin selective boundary controlling cell entry and exit|细胞膜|Cell membrane
成熟植物细胞中充满细胞液的大腔|Large cell-sap compartment of mature plant cells|中央液泡|Central vacuole
对分泌蛋白进行分拣包装的扁囊堆|Stack sorting and packaging secreted proteins|高尔基体|Golgi apparatus
动物细胞内含酸性水解酶的小泡|Animal cell vesicle with acid hydrolases|溶酶体|Lysosome
附有核糖体的膜网络|Membrane network bearing ribosomes|粗面内质网|Rough ER

碘液呈蓝黑色的未知物|Unknown turning iodine blue-black|淀粉|Starch
双缩脲呈紫色指示哪类大分子|Macromolecule class giving violet Biuret result|蛋白质|Protein
乙醇乳化试验出现乳白色指示哪类物质|Class indicated by a milky ethanol emulsion test|脂质|Lipids
本尼迪克特试验呈砖红色指示哪类糖|Sugar class indicated by a brick-red Benedict result|还原糖|Reducing sugars
构成蛋白质的单体|Protein monomers|氨基酸|Amino acids
构成DNA的单体|DNA monomers|核苷酸|Nucleotides
缺乏可致坏血病的营养素|Deficiency causes scurvy|维生素C|Vitamin C
缺乏可致儿童佝偻病的维生素|Vitamin deficiency associated with childhood rickets|维生素D|Vitamin D
合成血红蛋白所需的金属元素|Metal needed in haemoglobin|铁|Iron
合成叶绿素所需的金属元素|Metal in chlorophyll|镁|Magnesium

小肠表面增大吸收面积的指状突起|Finger-like projections of the small intestine|绒毛|Villi
肺内发生气体交换的小气囊|Tiny sacs for pulmonary gas exchange|肺泡|Alveoli
肾单位中负责过滤的毛细血管团|Capillary tuft for renal filtration|肾小球|Glomerulus
将血从右心室送至肺的血管|Carries blood from right ventricle to lungs|肺动脉|Pulmonary artery
将血从肺送至左心房的血管|Returns blood from lungs to left atrium|肺静脉|Pulmonary vein
由左心室向体循环供血的大血管|Main systemic vessel leaving left ventricle|主动脉|Aorta
将肠道富营养血液运至肝脏|Takes nutrient-rich blood from gut to liver|肝门静脉|Hepatic portal vein
运输尿液从肾至膀胱|Carries urine from kidney to bladder|输尿管|Ureter
吸气时收缩变平的肌肉|Muscle flattening during inhalation|膈肌|Diaphragm
调节瞳孔大小的有色结构|Pigmented structure adjusting pupil size|虹膜|Iris

调节气孔开闭的一对细胞|Paired cells regulating stomatal aperture|保卫细胞|Guard cells
具长突起利于吸收矿物离子的表皮细胞|Epidermal cell with long projection for mineral uptake|根毛细胞|Root hair cell
由死细胞构成的木质化输水管道|Lignified dead water-conducting tubes|木质部导管|Xylem vessels
运输蔗糖的活细胞管道|Living tubes transporting sucrose|韧皮部筛管|Phloem sieve tubes
典型双子叶上表皮下紧密排列的光合组织|Closely packed photosynthetic tissue below upper epidermis of typical dicot leaf|栅栏叶肉|Palisade mesophyll
有大量气隙的疏松叶肉组织|Loose leaf tissue with extensive air spaces|海绵叶肉|Spongy mesophyll
叶片外层减少蒸发的蜡质层|Waxy outer layer reducing leaf evaporation|角质层|Cuticle
产生花粉的花部结构|Flower part producing pollen|花药|Anther
接受花粉的花部表面|Pollen-receiving floral surface|柱头|Stigma
受精后发育成种子的结构|Develops into a seed after fertilisation|胚珠|Ovule

水通过部分透性膜从高水势处向低水势处净移动|Net water movement down a water potential gradient through a partially permeable membrane|渗透|Osmosis
氧分子顺浓度梯度穿过脂双层|Oxygen moves down its concentration gradient through a lipid bilayer|简单扩散|Simple diffusion
消耗能量逆浓度梯度摄取离子|Energy-dependent ion uptake against a concentration gradient|主动运输|Active transport
水蒸气从叶片向外散失|Loss of water vapour from leaves|蒸腾|Transpiration
蔗糖从源到库的运输|Sucrose transport from source to sink|转运|Translocation
细胞膜与植物细胞壁分离|Cell membrane pulls away from plant cell wall|质壁分离|Plasmolysis
配子细胞核融合|Fusion of gamete nuclei|受精|Fertilisation
染色体数目减半的细胞分裂|Division halving chromosome number|减数分裂|Meiosis
保持染色体数目的核分裂|Nuclear division conserving chromosome number|有丝分裂|Mitosis
水解大分子为可吸收物质|Hydrolysis of dietary macromolecules for absorption|化学消化|Chemical digestion

降低血糖的胰岛激素|Pancreatic hormone lowering blood glucose|胰岛素|Insulin
升高血糖的胰岛激素|Pancreatic hormone raising blood glucose|胰高血糖素|Glucagon
提高集合管水通透性的激素|Hormone increasing collecting duct water permeability|抗利尿激素|ADH
应急时由肾上腺髓质释放|Released by adrenal medulla in fight or flight|肾上腺素|Adrenaline
峰值触发排卵的垂体激素|Pituitary hormone whose surge triggers ovulation|黄体生成素|LH
促进卵泡发育的垂体激素|Pituitary hormone promoting follicle growth|促卵泡激素|FSH
排卵后黄体分泌以维持子宫内膜的主要激素|Main hormone from corpus luteum maintaining uterine lining|孕酮|Progesterone
水解淀粉的酶|Enzyme hydrolysing starch|淀粉酶|Amylase
催化甘油三酯水解的酶|Enzyme hydrolysing triglycerides|脂肪酶|Lipase
在胃的酸性环境中消化蛋白质的酶|Protein-digesting enzyme of the acidic stomach|胃蛋白酶|Pepsin

单个基因的不同版本|Alternative version of a gene|等位基因|Allele
同一位点两个等位基因不同的个体|Individual with different alleles at one locus|杂合子|Heterozygote
同一位点两个等位基因相同的个体|Individual with identical alleles at one locus|纯合子|Homozygote
可观察的性状集合|Set of observable characteristics|表型|Phenotype
个体的遗传组成|Genetic makeup of an individual|基因型|Genotype
杂合子中两个等位基因均完整表达|Both alleles fully expressed in heterozygote|共显性|Codominance
DNA碱基序列发生改变|Change in DNA base sequence|基因突变|Gene mutation
用纯合隐性个体检测未知基因型的杂交|Cross with homozygous recessive to infer unknown genotype|测交|Test cross
小种群中随机抽样导致基因频率改变|Allele frequencies change by chance sampling in a small population|遗传漂变|Genetic drift
具有可遗传优势的个体留下更多后代|Differential reproduction favouring heritable advantages|自然选择|Natural selection

食物链中固定光能的生物|Organism fixing light energy in a food chain|生产者|Producer
仅以生产者为食的动物|Animal feeding only on producers|初级消费者|Primary consumer
分解死亡物质并释放无机养分的真菌属哪类|Role of fungi releasing inorganic nutrients from dead material|分解者|Decomposer
同种生物在某地区同一时间的集合|One species in an area at a given time|种群|Population
某地所有种群构成的整体|All populations in one area|群落|Community
群落及其非生物环境的相互作用系统|Interacting community and physical environment|生态系统|Ecosystem
营养盐输入过多引发水体藻类激增的过程|Nutrient enrichment causing algal blooms|富营养化|Eutrophication
持久污染物浓度随营养级上升而增加|Persistent pollutant concentration increases up trophic levels|生物放大|Biomagnification
环境能长期维持的最大种群数量|Maximum population sustainable long term|环境容纳量|Carrying capacity
两种生物争夺相同有限资源|Two species use the same limiting resource to each other's detriment|种间竞争|Interspecific competition

由受体向中枢传递神经冲动|Conducts impulses from receptor to CNS|感觉神经元|Sensory neurone
由中枢向骨骼肌传递神经冲动|Conducts impulses from CNS to skeletal muscle|运动神经元|Motor neurone
神经元之间传递信号的连接处|Signalling junction between neurones|突触|Synapse
弱光下视觉的感受细胞|Photoreceptor for dim vision|视杆细胞|Rod
负责色觉的感受细胞|Photoreceptor for colour vision|视锥细胞|Cone
吞噬异物的白细胞|White cell engulfing foreign particles|吞噬细胞|Phagocyte
分泌大量抗体的分化B细胞|Differentiated B cell secreting abundant antibodies|浆细胞|Plasma cell
参与止血的细胞碎片|Cell fragments involved in clotting|血小板|Platelets
哺乳动物血液中无核的双凹圆盘状细胞|Enucleated biconcave cells of mammalian blood|红细胞|Red cells
连接肌肉与骨的结缔组织|Connective tissue joining muscle to bone|肌腱|Tendon

实验者有意改变的因素|Factor deliberately changed|自变量|Independent variable
用于评估变化影响的测量结果|Measured response to a change|因变量|Dependent variable
各处理组保持相同的因素|Factor kept constant across treatments|控制变量|Controlled variable
仪表未归零造成的持续偏差|Persistent bias from a zero offset|系统误差|Systematic error
多次读数不可预测的波动|Unpredictable fluctuations across readings|随机误差|Random error
按大小排列后的中间值（奇数个数据）|Middle ordered value for an odd sample size|中位数|Median
最大值与最小值之差|Maximum minus minimum|极差|Range
描述测量值围绕均值分散程度且与数据同单位的统计量|Spread around the mean in original units among these options|标准差|Standard deviation
检验观察频数与预期频数是否吻合的统计方法|Test of fit between observed and expected counts|卡方检验|Chi-squared test
沿环境梯度系统调查物种分布的取样线|Sampling line across an environmental gradient|样带线|Line transect`;
export const cards = deck.split(/\n+/).map((row) => row.split("|"));
export function random(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function shuffle(list, r) {
  for (let i = list.length - 1; i; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function round(seed, count = 10) {
  const r = random(seed);
  return shuffle(
    cards.map((_, i) => i),
    r,
  )
    .slice(0, count)
    .map((i) => question(seed, i));
}
export function question(seed, i) {
  const r = random(seed + "-" + i);
  const pool = shuffle(
    cards
      .map((_, j) => j)
      .filter((j) => Math.floor(i / 10) === Math.floor(j / 10) && i !== j),
    r,
  );
  return { i, choices: shuffle([i, ...pool.slice(0, 3)], r) };
}
export function grade(seed, log, seconds) {
  const qs = round(seed);
  const accuracy =
    10 * qs.filter(({ i, choices }, j) => choices[log[j]?.choice] === i).length;
  return {
    accuracy,
    seconds,
    score: accuracy * 1000 + Math.max(0, 120 - seconds),
  };
}

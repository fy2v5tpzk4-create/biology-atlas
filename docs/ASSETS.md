# 样本及素材来源 / Asset register

每行对应工程内的稳定标识。图形以代码绘制。标尺和数值均为教学假设。无真实生物标本数据、数字切片、摄影、外部三维文件、音频或字体文件。这些图形由项目原创代码生成，公开快照不附外部图像文件。图标、构建工具和完整条款见[授权清单](LICENSES.md)。[科学来源](SCIENCE.md)提供概念依据，不授予外部图版的复制权。

The diagrams and teaching values are defined in the project source. Nothing here is a patient record, a photomicrograph or an imported textbook figure. See [runtime notices](../THIRD_PARTY) for third-party code and icons. This index is derived from the source by [inventory.js](../scripts/inventory.js).

## 显微图 / 50 microscope fields

[元数据](../src/scope-data.js)与[矢量路径](../src/scope-art.js)。跨度是 100 个绘图单位对应的模拟 µm，图案可能重复或只占部分跨度。不能将整幅绘图区宽度当作某个细胞的直径。

|ID|图示|Slide|µm / 100 units|观察线索|
|---|---|---|---|---|
|onion|洋葱表皮|Onion epidermis|300|长方形细胞壁，鳞茎表皮无叶绿体|
|leaf|保卫细胞|Guard cells|38|气孔两侧有含叶绿体的保卫细胞|
|root|根毛|Root hair|600|表皮延伸增加吸收面积|
|stem|木质部|Xylem|85|环状加厚的导管|
|flower|花粉|Pollen|70|外壁有刺突|
|seed|子叶储藏细胞|Cotyledon storage cell|85|密集淀粉粒|
|elodea|水草叶片|Pondweed leaf|95|叶绿体沿细胞壁分布|
|palisade|栅栏组织|Palisade mesophyll|140|柱状细胞紧密排列|
|spongy|海绵组织|Spongy mesophyll|210|细胞间气隙利于扩散|
|phloem|韧皮部|Phloem|56|筛板与伴胞|
|cork|木栓|Cork|62|死细胞形成空腔|
|tip|根尖分生组织|Root meristem|60|分裂细胞的凝缩染色体|
|fern|蕨类孢子囊|Fern sporangium|280|环带与孢子|
|moss|苔藓叶|Moss leaf|450|狭长细胞围绕中肋|
|needle|松针横切|Pine needle section|950|两个维管束与树脂道|
|heart|心肌|Cardiac muscle|160|分支肌纤维与闰盘|
|lung|肺泡|Alveoli|500|共享薄隔的气腔|
|kidney|肾小体|Renal corpuscle|200|肾小囊包围毛细血管团|
|eye|视网膜|Retina|120|杆状与锥状感光细胞|
|brain|神经元|Neuron|150|多条树突与一条轴突|
|intestine|小肠绒毛|Intestinal villus|350|指状突起与中央乳糜管|
|frog|蛙红细胞|Frog erythrocyte|24|有核卵圆形细胞|
|fish|鱼鳃|Fish gill|420|鳃丝两侧的次级鳃小片|
|insect|昆虫复眼|Compound eye|115|多个小眼的六角形表面|
|cheek|口腔上皮|Cheek epithelium|65|扁平不规则轮廓，无细胞壁|
|rbc|人红细胞|Human erythrocyte|7.6|中央淡染，无核|
|lymph|淋巴细胞|Lymphocyte|10|大而圆的细胞核|
|neut|中性粒细胞|Neutrophil|14|多叶核与颗粒|
|bone|密质骨|Compact bone|240|围绕中央管的同心骨板|
|cartilage|软骨|Cartilage|115|陷窝内的软骨细胞|
|fat|脂肪组织|Adipose tissue|110|大脂滴将核挤到一侧|
|muscle|骨骼肌|Skeletal muscle|160|横纹与周边多核|
|smooth|平滑肌|Smooth muscle|145|梭形细胞，无横纹|
|artery|动脉|Artery|850|厚肌层围绕管腔|
|vein|静脉|Vein|950|薄壁与不规则管腔|
|trachea|气管上皮|Tracheal epithelium|72|纤毛与杯状细胞|
|liver|肝小叶|Liver lobule|1200|肝细胞索围绕中央静脉|
|thyroid|甲状腺滤泡|Thyroid follicle|205|单层上皮包围胶质|
|skin|皮肤|Skin|1450|表皮与毛囊|
|scale|鱼鳞|Fish scale|1800|生长环与辐射沟|
|butterfly|蝶翼鳞片|Butterfly scale|80|纵脊与齿状边缘|
|yeast|酵母|Yeast|9|母细胞与小芽|
|amoeba|变形虫|Amoeba|380|伪足与液泡|
|para|草履虫|Paramecium|220|周身纤毛与口沟|
|euglena|眼虫|Euglena|65|眼点与鞭毛|
|spiro|水绵|Spirogyra|85|螺旋叶绿体|
|volvox|团藻|Volvox|520|球形群体内有子群体|
|diatom|硅藻|Diatom|105|硅质壳上的条纹|
|rotifer|轮虫|Rotifer|280|头端纤毛冠与足|
|desmid|鼓藻|Desmid|75|两个半细胞由缢部相连|

## 虚拟解剖 / 15 sections

[剖面与功能](../src/dissectData.js)和[图层](../src/dissect.js)。[局部三维](../src/local3d.js)由同名结构生成。均无长度标定。右侧关联只表示相应组织或系统。

|ID|样本 / Section|结构 / Structures|Related slide|Body|3D|
|---|---|---|---|---|---|
|heart|心脏 / Heart|主动脉 / Aorta · 右心房 / Right atrium · 右心室 / Right ventricle · 左心房 / Left atrium · 左心室 / Left ventricle|Cardiac muscle|heart|—|
|lung|肺 / Lungs|右肺 / Right lung · 左肺 / Left lung · 气管 / Trachea · 支气管 / Bronchi|Alveoli|lung|—|
|kidney|肾脏 / Kidney|肾皮质 / Cortex · 肾髓质 / Medulla · 肾盂 / Renal pelvis · 输尿管 / Ureter|Renal corpuscle|kidney|—|
|eye|眼球 / Eye|视网膜 / Retina · 角膜 / Cornea · 虹膜 / Iris · 晶状体 / Lens · 视神经 / Optic nerve|Retina|brain|✓|
|brain|脑 / Brain|大脑 / Cerebrum · 胼胝体 / Corpus callosum · 脑干 / Brainstem · 小脑 / Cerebellum|Neuron|brain|—|
|intestine|消化系统 / Digestive system|食管 / Oesophagus · 肝脏 / Liver · 胃 / Stomach · 小肠 / Small intestine · 大肠 / Large intestine|Intestinal villus|intestine|—|
|frog|蛙 / Frog|肺 / Lungs · 心脏 / Heart · 胃 / Stomach · 肝脏 / Liver · 膀胱 / Bladder|Frog erythrocyte|—|—|
|fish|硬骨鱼 / Bony fish|鳃 / Gills · 鱼鳔 / Swim bladder · 脊柱 / Vertebral column · 肠 / Intestine|Fish gill|—|—|
|insect|昆虫 / Insect|复眼 / Compound eyes · 胸肌 / Thoracic muscles · 中肠 / Midgut · 气管网 / Tracheal network|Compound eye|—|—|
|flower|花 / Flower|花瓣 / Petals · 花药 / Anthers · 柱头 / Stigma|Pollen|—|—|
|seed|菜豆种子 / Bean seed|子叶 / Cotyledon · 胚芽 / Plumule · 胚根 / Radicle|Cotyledon storage cell|—|—|
|root|双子叶植物根 / Eudicot root|皮层 / Cortex · 内皮层 / Endodermis · 木质部 / Xylem · 韧皮部 / Phloem|Root hair|—|—|
|stem|双子叶植物茎 / Eudicot stem|髓 / Pith · 木质部 / Xylem · 形成层 / Cambium · 韧皮部 / Phloem|Xylem|—|✓|
|leaf|叶片 / Leaf|叶肉 / Mesophyll · 侧脉 / Lateral veins · 主脉 / Midrib · 叶柄 / Petiole|Guard cells|—|—|
|onion|洋葱鳞茎 / Onion bulb|肉质鳞叶 / Fleshy scales · 芽 / Bud · 茎盘 / Basal plate|Onion epidermis|—|—|

## 自由实验 / 40 tools and 84 materials

[目录与参数](../src/benchModel.js)及[器材示意](../src/benchArt.js)。食材数值为模型输入，无真实检测记录。

|ID|类别 / Group|名称|Name|
|---|---|---|---|
|beaker|容器 / Vessels|烧杯|Beaker|
|tube|容器 / Vessels|试管|Test tube|
|flask|容器 / Vessels|锥形瓶|Conical flask|
|dish|容器 / Vessels|培养皿|Petri dish|
|cylinder|容器 / Vessels|量筒|Graduated cylinder|
|boil|容器 / Vessels|沸腾管|Boiling tube|
|tray|容器 / Vessels|浅盘|Trough|
|cuvette|容器 / Vessels|比色皿|Cuvette|
|drop|移液 / Transfer|滴管|Dropper|
|micro|移液 / Transfer|微量移液器|Micropipette|
|pipette|移液 / Transfer|移液管|Pipette|
|syringe|移液 / Transfer|注射器|Syringe|
|burette|移液 / Transfer|滴定管|Burette|
|balance|测量 / Sensors|天平|Balance|
|ruler|测量 / Sensors|直尺|Ruler|
|caliper|测量 / Sensors|游标卡尺|Caliper|
|timer|测量 / Sensors|秒表|Stopwatch|
|thermo|测量 / Sensors|温度计|Thermometer|
|ph|测量 / Sensors|酸碱计|pH meter|
|lux|测量 / Sensors|照度计|Light meter|
|humidity|测量 / Sensors|湿度计|Hygrometer|
|wind|测量 / Sensors|风速计|Anemometer|
|oxygen|测量 / Sensors|氧气探头|O₂ sensor|
|carbon|测量 / Sensors|二氧化碳探头|CO₂ sensor|
|volume|测量 / Sensors|液位计|Volume sensor|
|potometer|测量 / Sensors|蒸腾计|Potometer|
|respirometer|测量 / Sensors|呼吸计|Respirometer|
|colorimeter|测量 / Sensors|比色计|Colorimeter|
|salinity|测量 / Sensors|盐度计|Salinometer|
|glucose|测量 / Sensors|葡萄糖仪|Glucose meter|
|starchSensor|测量 / Sensors|淀粉探头|Starch probe|
|protein|测量 / Sensors|蛋白质探头|Protein probe|
|area|测量 / Sensors|叶面积仪|Leaf area meter|
|bath|条件 / Controls|恒温水浴|Water bath|
|lamp|条件 / Controls|光源|Lamp|
|fan|条件 / Controls|风扇|Fan|
|mist|条件 / Controls|加湿器|Humidifier|
|buffer|条件 / Controls|酸碱调节器|pH controller|
|scope|观察 / Observe|显微镜|Microscope|
|dissect|观察 / Observe|解剖镜|Dissection scope|
|heart|组织 / Tissues|心脏|Heart|
|lung|组织 / Tissues|肺|Lung|
|kidney|组织 / Tissues|肾|Kidney|
|eye|组织 / Tissues|眼球|Eye|
|brain|组织 / Tissues|脑|Brain|
|intestine|组织 / Tissues|消化系统|Digestive system|
|frog|组织 / Tissues|蛙|Frog|
|fish|组织 / Tissues|鱼|Fish|
|insect|组织 / Tissues|昆虫|Insect|
|flower|组织 / Tissues|花|Flower|
|seed|组织 / Tissues|种子|Seed|
|root|组织 / Tissues|根|Root|
|stem|组织 / Tissues|茎|Stem|
|leaf|组织 / Tissues|叶|Leaf|
|onion|组织 / Tissues|洋葱|Onion|
|elodea|植物 / Plants|水草|Pondweed|
|ivy|植物 / Plants|常春藤|Ivy|
|mint|植物 / Plants|薄荷|Mint|
|cactus|植物 / Plants|仙人掌|Cactus|
|fern|植物 / Plants|蕨|Fern|
|grass|植物 / Plants|草|Grass|
|spinach|植物 / Plants|菠菜|Spinach|
|basil|植物 / Plants|罗勒|Basil|
|oak|植物 / Plants|橡树枝|Oak shoot|
|maize|植物 / Plants|玉米苗|Maize|
|bean|植物 / Plants|豆苗|Bean seedling|
|sunflower|植物 / Plants|向日葵|Sunflower|
|potato|食材 / Foods|马铃薯|Potato|
|rice|食材 / Foods|米饭|Rice|
|bread|食材 / Foods|面包|Bread|
|cracker|食材 / Foods|饼干|Cracker|
|banana|食材 / Foods|香蕉|Banana|
|apple|食材 / Foods|苹果|Apple|
|carrot|食材 / Foods|胡萝卜|Carrot|
|beet|食材 / Foods|甜菜根|Beetroot|
|cucumber|食材 / Foods|黄瓜|Cucumber|
|celery|食材 / Foods|芹菜|Celery|
|tomato|食材 / Foods|番茄|Tomato|
|turnip|食材 / Foods|芜菁|Turnip|
|grape|食材 / Foods|葡萄|Grape|
|pear|食材 / Foods|梨|Pear|
|melon|食材 / Foods|甜瓜|Melon|
|egg|食材 / Foods|蛋白|Egg white|
|cheese|食材 / Foods|奶酪|Cheese|
|butter|食材 / Foods|黄油|Butter|
|peanut|食材 / Foods|花生|Peanut|
|lentil|食材 / Foods|扁豆|Lentil|
|oat|食材 / Foods|燕麦|Oats|
|tofu|食材 / Foods|豆腐|Tofu|
|avocado|食材 / Foods|牛油果|Avocado|
|walnut|食材 / Foods|核桃|Walnut|
|pea|食材 / Foods|豌豆|Peas|
|water|溶液 / Solutions|蒸馏水|Distilled water|
|saline|溶液 / Solutions|生理盐水|Isotonic saline|
|brine|溶液 / Solutions|浓盐水|Brine|
|sucrose|溶液 / Solutions|蔗糖液|Sucrose|
|dextrose|溶液 / Solutions|葡萄糖液|Glucose|
|maltose|溶液 / Solutions|麦芽糖液|Maltose|
|fructose|溶液 / Solutions|果糖液|Fructose|
|lactose|溶液 / Solutions|乳糖液|Lactose|
|starch|溶液 / Solutions|淀粉液|Starch|
|albumin|溶液 / Solutions|白蛋白液|Albumin|
|milk|溶液 / Solutions|牛奶|Milk|
|oil|溶液 / Solutions|食用油|Oil|
|honey|溶液 / Solutions|蜂蜜水|Dilute honey|
|lemon|溶液 / Solutions|柠檬汁|Lemon juice|
|tea|溶液 / Solutions|茶水|Tea|
|dye|溶液 / Solutions|蓝色染料|Blue dye|
|red|溶液 / Solutions|红色染料|Red dye|
|ink|溶液 / Solutions|墨水|Ink|
|weak|溶液 / Solutions|稀蔗糖液|Dilute sucrose|
|strong|溶液 / Solutions|浓蔗糖液|Concentrated sucrose|
|iodine|试剂 / Reagents|碘液|Iodine|
|benedict|试剂 / Reagents|本尼迪克特试剂|Benedict’s|
|biuret|试剂 / Reagents|双缩脲试剂|Biuret|
|sudan|试剂 / Reagents|苏丹Ⅲ|Sudan III|
|amylase|试剂 / Reagents|淀粉酶|Amylase|
|protease|试剂 / Reagents|蛋白酶|Protease|
|lipase|试剂 / Reagents|脂肪酶|Lipase|
|invertase|试剂 / Reagents|蔗糖酶|Invertase|
|indicator|试剂 / Reagents|通用指示剂|Universal indicator|
|acid|试剂 / Reagents|酸性缓冲液|Acid buffer|
|alkali|试剂 / Reagents|碱性缓冲液|Alkaline buffer|
|neutral|试剂 / Reagents|中性缓冲液|Neutral buffer|

## 其他 / Other project sources

- 人体图及说明来自 [body.js](../src/body.js)，脑、肺、心、肾、肠、胰、脾、骨骼肌均为示意。
- [教学卡](../src/learnModels.js)、[引导题](../src/learnGuides.js)、[识别题](../src/challengeDeck.js)和[营养侦探](../src/challengeNutrients.js)由本项目编写。没有附带教材、真题或官方评分表。
- 表格、曲线、食物网、手绘示例和教学图层均由浏览器渲染。

// Original schematic sections. Paths in a 320 × 320 specimen plane.
// Each structure is a movable anatomical unit including its internal detail.
const p = (name, fn, color, d, lines = "") => ({ name, fn, color, d, lines });
const s = (id, zh, en, outline, veins, parts, body) => ({
  id,
  zh,
  en,
  outline,
  veins,
  parts,
  body,
});
const oval = (x, y, a, b = a) =>
  "M" +
  (x - a) +
  " " +
  y +
  "a" +
  a +
  " " +
  b +
  " 0 1 0 " +
  2 * a +
  " 0a" +
  a +
  " " +
  b +
  " 0 1 0 " +
  -2 * a +
  " 0Z";
const ring = (x, y, a, b) => oval(x, y, a) + oval(x, y, b);
const radial = (n, draw) =>
  Array.from({ length: n }, (_, i) => {
    let a = (i * Math.PI * 2) / n;
    return draw((r, w = 0) =>
      [
        160 + Math.round(r * Math.cos(a) - w * Math.sin(a)),
        160 + Math.round(r * Math.sin(a) + w * Math.cos(a)),
      ].join(" "),
    );
  }).join("");
const heart =
  "M55 112Q25 57 92 61L92 26H118V68Q130 22 153 23L152 7H167L171 23Q221 23 212 75L253 61L259 86L236 100Q289 174 209 287Q195 306 148 267Q26 202 55 112Z";
const lung =
  "M142 112V23H176V112Q210 42 243 103Q289 177 278 255Q251 289 183 247L160 174L136 252Q57 287 36 242Q25 122 86 76Q119 55 142 112Z";
const kidney =
  "M177 156C316 75 137 -38 76 79C-4 237 146 360 217 251Q239 201 177 177L251 203L250 179Z";
const brain =
  "M165 242Q95 274 79 229C12 223 5 132 52 109Q71 43 131 56Q203 31 236 77C303 88 317 186 262 201Q269 263 212 245L210 286H185Z";
const fish =
  "M20 161Q88 62 177 107L148 65L221 98L215 122L252 146L299 99L286 162L301 218L253 181Q148 247 20 172Z";
const frog =
  "M105 64C93 13 137 7 144 39H175C192 5 234 32 212 68L222 102L277 158L267 171L219 145L221 205Q312 125 270 239L233 298L205 295L241 226Q157 297 79 227L112 295H83L38 202Q27 151 100 205L101 143L48 173L43 155L98 105Z";
const insect =
  "M133 69Q101 29 154 26Q204 26 188 70Q210 83 192 128Q244 270 161 298Q89 281 126 128Q108 94 133 69Z";
const leaf = "M35 273C63 170 8 57 291 26Q285 298 35 273Z";
const seed =
  "M174 80C221 6 320 108 263 208C185 341 14 274 52 140Q72 48 174 80Z";
const petal = radial(
  6,
  (f) => "M160 160C" + f(146, -122) + " " + f(146, 122) + " 160 160Z",
);
const gut =
  "M140 16H163L165 81Q248 55 258 130L272 248L177 269V308H145V269L49 257L53 120Q48 58 140 80Z";
export const samples = [
  s(
    "heart",
    "心脏",
    "Heart",
    heart,
    "M144 268Q154 171 95 146L57 151M98 151L134 121L209 106L217 77M172 205L190 145L231 128M138 216L88 198",
    [
      p(
        "主动脉|Aorta",
        "将左心室的血输送到体循环|Carries blood from the left ventricle into systemic circulation",
        0,
        "M171 176L128 84Q109 19 162 20Q216 10 211 71L191 74Q182 25 154 54Q142 63 193 157Z",
        "M145 41L176 34",
      ),
      p(
        "右心房|Right atrium",
        "接收来自体循环的静脉血|Receives systemic venous return",
        1,
        "M91 28H117V74Q144 97 116 136L64 147Q33 82 91 74Z",
        "M74 96Q95 78 109 98M81 105L94 118",
      ),
      p(
        "右心室|Right ventricle",
        "向肺循环泵血|Pumps into pulmonary circulation",
        1,
        "M63 155L124 142Q138 206 180 264Q77 215 63 155Z",
        "M80 161L105 169L117 158M88 176L117 198L127 189",
      ),
      p(
        "左心房|Left atrium",
        "接收来自肺的血液|Receives blood returning from the lungs",
        0,
        "M185 132Q160 82 209 77L252 62L256 82L231 96L241 124Z",
        "M200 96L218 95",
      ),
      p(
        "左心室|Left ventricle",
        "厚肌壁产生较高的体循环压力|Thick muscle generates high systemic pressure",
        0,
        "M150 151L238 135Q261 206 202 277Q167 219 150 151Z",
        "M171 165L218 156Q226 206 199 239Z M194 204L204 174L179 168",
      ),
    ],
    "heart",
  ),
  s(
    "lung",
    "肺",
    "Lungs",
    lung,
    "M44 174L125 159M40 204L119 182M200 201L279 178",
    [
      p(
        "右肺|Right lung",
        "三叶肺，包含气体交换表面|Three lobes containing gas exchange surfaces",
        0,
        "M133 115L134 241Q54 280 42 230Q36 127 83 82Q119 58 133 115Z",
        "M45 160L133 157M53 224L130 159",
      ),
      p(
        "左肺|Left lung",
        "心切迹为心脏留出空间|Cardiac notch accommodates the heart",
        0,
        "M184 119Q212 54 241 110Q277 173 271 243Q255 275 190 240Q223 203 183 175Z",
        "M198 183L264 160",
      ),
      p(
        "气管|Trachea",
        "软骨维持气道开放|Cartilage holds the airway open",
        4,
        "M144 23H175V128H144Z",
        Array.from(
          { length: 9 },
          (_, i) => "M145 " + (29 + i * 11) + "h29",
        ).join(""),
      ),
      p(
        "支气管|Bronchi",
        "将空气分送至左右肺|Conduct air into each lung",
        3,
        "M144 129H175L216 157L231 130L226 163L252 190L224 178L222 221L210 167L160 143L103 176L85 222L91 174L65 183L94 161L85 117L103 154Z",
        "M155 136L115 157M168 135L211 161",
      ),
    ],
    "lung",
  ),
  s(
    "kidney",
    "肾脏",
    "Kidney",
    kidney,
    "M202 86Q180 126 150 133L118 92M69 191L129 167L166 170L195 236",
    [
      p(
        "肾皮质|Cortex",
        "含肾小球，发生超滤|Contains glomeruli where ultrafiltration occurs",
        0,
        "M185 136C274 60 120 -10 78 92C11 251 183 330 209 232L175 201C143 273 54 181 116 93Q150 61 165 135Z",
        "M86 100Q121 20 193 76M68 156Q76 231 125 249",
      ),
      p(
        "肾髓质|Medulla",
        "含髓袢与集合管，参与浓缩尿液|Loops and collecting ducts contribute to urine concentration",
        2,
        "M110 95Q131 77 151 98L158 145Z M88 127L150 162L91 182Z M111 214L158 184L148 234Z",
        "M127 98L152 137M94 150L142 162M124 216L151 193",
      ),
      p(
        "肾盂|Renal pelvis",
        "收集流向输尿管的尿液|Collects urine flowing to the ureter",
        3,
        "M153 125L180 154L204 165L192 188L163 182L147 207L150 178L124 161L160 159Z",
      ),
      p(
        "输尿管|Ureter",
        "以蠕动输送尿液至膀胱|Peristalsis transports urine to the bladder",
        4,
        "M200 165Q259 167 262 295H242Q241 194 191 187Z",
        "M203 178Q249 184 252 289",
      ),
    ],
    "kidney",
  ),
  s(
    "eye",
    "眼球",
    "Eye",
    oval(163, 159, 124, 112) + "M274 141L311 151V177L272 175Z",
    "M43 126Q98 153 44 194M96 70L151 99L207 95M101 243L145 214L185 225",
    [
      p(
        "视网膜|Retina",
        "感光细胞将光转换为神经信号|Photoreceptors convert light to neural signals",
        2,
        "M111 64C326 8 326 314 111 254C302 281 302 38 111 64Z",
        "M208 82Q289 152 211 231",
      ),
      p(
        "角膜|Cornea",
        "折射入射光，提供大部分屈光力|Provides most of the eye’s refraction",
        1,
        "M79 79Q-11 160 79 239Q17 160 79 79Z",
      ),
      p(
        "虹膜|Iris",
        "改变瞳孔直径，调节进光量|Regulates light by changing pupil diameter",
        5,
        "M74 87L98 85L89 140H76Z M76 180H89L98 233L74 231Z",
        "M84 92V130M84 190V225",
      ),
      p(
        "晶状体|Lens",
        "改变曲率实现调焦|Changes curvature for accommodation",
        4,
        oval(119, 160, 24, 57),
        "M119 106Q83 160 119 214M119 106Q155 160 119 214",
      ),
      p(
        "视神经|Optic nerve",
        "将视网膜信号传向脑|Carries retinal signals to the brain",
        3,
        "M263 142L311 151V177L263 171Z",
        "M266 154L307 162M266 164L307 170",
      ),
    ],
    "brain",
  ),
  s(
    "brain",
    "脑",
    "Brain",
    brain,
    "M46 150Q62 129 91 155T151 125T213 142T276 148M81 99Q105 127 142 87T220 107M101 211Q113 178 141 201T205 186",
    [
      p(
        "大脑|Cerebrum",
        "参与感觉整合、思考与随意运动|Integrates sensation, thought and voluntary movement",
        0,
        "M162 215Q91 265 77 213C9 218 21 121 59 113Q84 45 131 62Q205 38 229 83Q294 89 286 166L218 176Z",
        "M46 150Q62 129 91 155T151 125T213 142T276 148M81 99Q105 127 142 87T220 107M71 191Q113 178 122 210M159 69L155 92M247 145L252 111",
      ),
      p(
        "胼胝体|Corpus callosum",
        "连接左右大脑半球|Connects the cerebral hemispheres",
        4,
        "M93 162C64 95 225 75 229 159L210 158Q160 92 109 166Z",
      ),
      p(
        "脑干|Brainstem",
        "调控呼吸等基本功能|Regulates basic functions including breathing",
        3,
        "M154 151Q191 151 193 192Q218 203 205 230L211 284H186L173 229Q152 215 161 193Z",
        "M168 200L193 203M172 210L197 214",
      ),
      p(
        "小脑|Cerebellum",
        "协调运动与平衡|Coordinates movement and balance",
        2,
        oval(244, 212, 42, 35),
        "M207 208L277 195M211 219L282 207M217 229L281 219M228 239L274 231M215 199L260 186",
      ),
    ],
    "brain",
  ),
  s(
    "intestine",
    "消化系统",
    "Digestive system",
    gut,
    "M70 121H245V247H74ZM101 151Q198 202 116 222",
    [
      p(
        "食管|Oesophagus",
        "蠕动推进食团|Peristalsis propels a bolus",
        0,
        "M140 16H163L173 88L151 92Z",
        "M146 21L157 83",
      ),
      p(
        "肝脏|Liver",
        "产生胆汁，参与代谢调节|Produces bile and regulates metabolism",
        6,
        "M53 116Q49 47 164 70L138 111L59 139Z",
        "M100 82L105 116",
      ),
      p(
        "胃|Stomach",
        "混合食物并启动蛋白质消化|Mixes food and initiates protein digestion",
        2,
        "M154 89Q216 37 225 86T148 131L127 148L115 132L161 111Z",
        "M180 90Q201 68 206 92T165 117",
      ),
      p(
        "小肠|Small intestine",
        "主要的营养吸收部位|Main site of nutrient absorption",
        3,
        "M107 140H197Q234 160 207 184L123 190L207 196Q229 224 198 232H89L82 217L184 214L103 207Q76 188 101 173L192 163L109 158Z",
        "M113 148H198M112 181L192 175M103 225H194",
      ),
      p(
        "大肠|Large intestine",
        "吸收剩余水分和部分盐类|Absorbs residual water and some salts",
        0,
        "M56 236V127H262V268H175V303H149V245H236V152H83V236Z",
        "M58 160H80M58 188H80M58 214H80M137 129V150M178 129V150M217 129V150M238 170H260M238 200H260M238 231H260M209 247V266",
      ),
    ],
    "intestine",
  ),
  s(
    "frog",
    "蛙",
    "Frog",
    frog,
    oval(127, 39, 9) + oval(191, 39, 9) + "M99 83Q161 98 221 83M160 119V226",
    [
      p(
        "肺|Lungs",
        "在空气和血液间交换气体|Exchange gases between air and blood",
        1,
        oval(124, 123, 23, 36) + oval(197, 123, 23, 36),
        "M111 109L132 127L115 134M204 108L189 125L215 136",
      ),
      p(
        "心脏|Heart",
        "两心房和一个心室驱动循环|Two atria and one ventricle drive circulation",
        0,
        "M160 143Q115 83 160 98Q205 83 160 143Z",
        "M145 111H175M160 99V111",
      ),
      p(
        "胃|Stomach",
        "暂存并消化食物|Stores and digests food",
        3,
        "M186 128Q232 170 199 207L168 199Q197 188 186 128Z",
      ),
      p(
        "肝脏|Liver",
        "分泌胆汁并储存糖原|Produces bile and stores glycogen",
        6,
        "M101 147Q133 119 195 143L182 177L157 155L139 183L130 159L99 181Z",
      ),
      p(
        "膀胱|Bladder",
        "储尿，也参与水分调节|Stores urine and contributes to water balance",
        4,
        "M161 248Q85 183 161 214Q237 183 161 248Z",
      ),
    ],
  ),
  s(
    "fish",
    "硬骨鱼",
    "Bony fish",
    fish,
    oval(60, 143, 9) +
      "M87 118Q122 149 85 195M107 161H253M265 152L292 120M264 177L292 201",
    [
      p(
        "鳃|Gills",
        "鳃丝表面与水交换气体|Filaments support gas exchange with water",
        0,
        "M74 121Q140 146 83 199L64 183Q98 151 67 141Z",
        "M77 132L101 150M83 147L104 160M81 161L101 173M73 176L92 188",
      ),
      p(
        "鱼鳔|Swim bladder",
        "调节浮力|Adjusts buoyancy",
        4,
        oval(166, 147, 53, 16),
        "M126 144Q159 133 203 143",
      ),
      p(
        "脊柱|Vertebral column",
        "支撑躯体，保护脊髓|Supports the trunk and protects the spinal cord",
        3,
        "M80 111Q183 94 262 153L262 167Q165 110 80 126Z",
        "M113 109V121M141 111V124M169 114V128M196 121V134M219 131V144M241 141V154",
      ),
      p(
        "肠|Intestine",
        "吸收消化后的营养物质|Absorbs digested nutrients",
        2,
        "M108 165H191Q216 173 196 186H146L181 194L148 206L113 191Q102 177 166 176L109 174Z",
      ),
    ],
  ),
  s(
    "insect",
    "昆虫",
    "Insect",
    insect,
    "M141 31L93 5M176 31L225 5M123 83L73 60L55 26M122 104L66 113L40 165M127 121L81 163L64 257M194 83L247 60L265 26M198 104L254 113L280 165M193 121L239 163L256 257M124 157H196M119 194H204M121 228H200M133 258H189",
    [
      p(
        "复眼|Compound eyes",
        "多个小眼采集视觉信息|Many ommatidia sample the visual field",
        1,
        oval(134, 50, 12, 16) + oval(185, 50, 12, 16),
        "M125 44L144 50L126 55M177 44L194 50L177 55",
      ),
      p(
        "胸肌|Thoracic muscles",
        "驱动附肢运动|Power appendage movement",
        0,
        oval(143, 102, 15, 27) + oval(175, 102, 15, 27),
        "M141 81V119M150 87V114M171 87V114M179 81V119",
      ),
      p(
        "中肠|Midgut",
        "消化与吸收|Digestion and absorption",
        3,
        "M148 139Q128 190 151 237H167Q194 191 170 139Z",
        "M145 160H173M142 184H178M146 211H172",
      ),
      p(
        "气管网|Tracheal network",
        "向组织输送氧气|Delivers oxygen to tissues",
        4,
        "M123 144L140 162L159 148L140 171V200L156 184L139 211L151 265L124 219L134 214L130 179L117 192L130 166Z M192 141L178 173L162 161L180 189L171 239L192 201L206 214L191 182L201 173L188 168Z",
      ),
    ],
  ),
  s(
    "flower",
    "花",
    "Flower",
    petal,
    radial(6, (f) => "M160 160L" + f(95)),
    [
      p(
        "花瓣|Petals",
        "在许多种类中吸引传粉者|Attract pollinators in many species",
        0,
        petal,
        radial(6, (f) => "M160 160Q" + f(60, 16) + " " + f(100)),
      ),
      p(
        "花药|Anthers",
        "产生花粉|Produce pollen",
        3,
        radial(
          6,
          (f) =>
            "M" +
            f(59, -16) +
            "Q" +
            f(98) +
            " " +
            f(59, 16) +
            "Q" +
            f(43) +
            " " +
            f(59, -16) +
            "Z",
        ),
        radial(6, (f) => "M" + f(61, -10) + "L" + f(61, 10)),
      ),
      p(
        "柱头|Stigma",
        "接收花粉|Receives pollen",
        5,
        oval(160, 160, 29),
        radial(6, (f) => "M160 160L" + f(21)),
      ),
    ],
  ),
  s(
    "seed",
    "菜豆种子",
    "Bean seed",
    seed,
    "M115 98Q156 120 176 87L197 112Q178 133 152 129",
    [
      p(
        "子叶|Cotyledon",
        "储存萌发所需物质|Stores reserves for germination",
        3,
        "M171 103C242 33 283 161 232 211C134 317 11 183 108 100Q119 185 189 172Z",
        "M93 156Q142 276 227 171M135 209L120 223",
      ),
      p(
        "胚芽|Plumule",
        "发育成幼苗的地上部分|Develops into the young shoot",
        5,
        "M143 147Q94 88 135 99L153 131Q153 76 168 100L164 149Z",
        "M128 112L148 138",
      ),
      p(
        "胚根|Radicle",
        "发育成初生根|Develops into the primary root",
        4,
        "M141 145Q168 130 199 114Q199 171 145 164Z",
      ),
    ],
  ),
  s(
    "root",
    "双子叶植物根",
    "Eudicot root",
    oval(160, 160, 129),
    radial(16, (f) => "M" + f(121) + "L" + f(145)),
    [
      p(
        "皮层|Cortex",
        "参与水分径向运输及储存|Radial transport and storage",
        3,
        ring(160, 160, 123, 80),
        radial(18, (f) => "M" + f(82) + "L" + f(121)) + oval(160, 160, 102),
      ),
      p(
        "内皮层|Endodermis",
        "限制无选择的质外体运输|Restricts unrestricted apoplastic flow",
        5,
        ring(160, 160, 79, 66),
        radial(20, (f) => "M" + f(66) + "L" + f(79)),
      ),
      p(
        "木质部|Xylem",
        "输送水和无机离子|Transports water and mineral ions",
        1,
        radial(
          4,
          (f) => "M160 160L" + f(19, -18) + "L" + f(65) + "L" + f(19, 18) + "Z",
        ),
        oval(160, 160, 12),
      ),
      p(
        "韧皮部|Phloem",
        "运输蔗糖等同化产物|Translocates assimilates including sucrose",
        2,
        radial(4, (f) => "M" + f(19, 29) + "q16 -19 26 0q-11 26 -26 0Z"),
      ),
    ],
  ),
  s(
    "stem",
    "双子叶植物茎",
    "Eudicot stem",
    oval(160, 160, 132),
    oval(160, 160, 122) + oval(160, 160, 114),
    [
      p(
        "髓|Pith",
        "薄壁细胞可储存物质|Parenchyma can store reserves",
        4,
        oval(160, 160, 58),
        radial(8, (f) => "M160 160L" + f(55)) + oval(160, 160, 32),
      ),
      p(
        "木质部|Xylem",
        "位于维管束内侧，运输水分|Conducts water on the inner side of each bundle",
        1,
        radial(
          10,
          (f) => "M" + f(62) + "L" + f(88, -18) + "L" + f(88, 18) + "Z",
        ),
        radial(10, (f) => "M" + f(71) + "L" + f(84)),
      ),
      p(
        "形成层|Cambium",
        "分裂产生次生维管组织|Produces secondary vascular tissue",
        5,
        ring(160, 160, 96, 90),
      ),
      p(
        "韧皮部|Phloem",
        "位于维管束外侧，运输同化产物|Translocates assimilates on the outer side of each bundle",
        2,
        radial(
          10,
          (f) => "M" + f(99, -17) + "Q" + f(132) + " " + f(99, 17) + "Z",
        ),
      ),
    ],
  ),
  s(
    "leaf",
    "叶片",
    "Leaf",
    leaf,
    "M26 282L281 35M84 228L68 166M132 188L136 98M166 156L240 159",
    [
      p(
        "叶肉|Mesophyll",
        "富含叶绿体，进行光合作用|Chloroplast-rich tissue for photosynthesis",
        5,
        leaf,
        "M65 210Q132 118 201 89M109 243Q202 208 254 110",
      ),
      p(
        "侧脉|Lateral veins",
        "连接主脉和叶肉附近的细脉|Connect midrib to finer veins near mesophyll",
        4,
        "M90 220L71 140L102 210L157 180L126 81L164 164L241 148L162 180L188 213L107 218L130 243Z",
      ),
      p(
        "主脉|Midrib",
        "支持叶片并运送水与同化产物|Supports the blade and transports water and assimilates",
        3,
        "M35 259L288 28L47 277Z",
      ),
      p(
        "叶柄|Petiole",
        "连接叶片与茎|Connects the blade to the stem",
        5,
        "M36 257L51 274L16 308L6 292Z",
      ),
    ],
  ),
  s(
    "onion",
    "洋葱鳞茎",
    "Onion bulb",
    "M130 74L120 20H196L190 74C390 198 238 287 160 283C33 295 -22 161 130 74Z",
    "M131 84Q-3 206 140 275M179 84Q319 206 180 275M147 89Q82 203 159 275",
    [
      p(
        "肉质鳞叶|Fleshy scales",
        "储存水分和糖类|Store water and sugars",
        4,
        "M132 82Q-21 192 141 258Q63 190 132 82Z M187 82Q340 192 179 258Q257 190 187 82Z",
        "M109 116Q36 198 122 241M206 116Q283 198 197 241",
      ),
      p(
        "芽|Bud",
        "形成新叶|Forms new leaves",
        5,
        "M159 253Q78 191 157 60Q240 182 159 253Z",
        "M159 253V104M159 236L131 158M159 208L181 137",
      ),
      p(
        "茎盘|Basal plate",
        "短缩的茎，承载鳞叶和根|Short stem supporting scales and roots",
        3,
        "M101 254H213L188 281H132Z",
        "M141 281L120 307M152 281L149 309M166 281L169 304M178 281L193 309",
      ),
    ],
  ),
];

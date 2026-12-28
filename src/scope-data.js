// Widths are illustrative in µm. Labels name the illustrated feature.
export const samples =
  `onion 洋葱表皮 Onion_epidermis 300 长方形细胞壁，鳞茎表皮无叶绿体 Rectangular_walls,_no_chloroplasts_in_bulb_epidermis
leaf 保卫细胞 Guard_cells 38 气孔两侧有含叶绿体的保卫细胞 Paired_chloroplast-bearing_cells_flank_a_pore
root 根毛 Root_hair 600 表皮延伸增加吸收面积 Epidermal_extension_increases_absorbing_area
stem 木质部 Xylem 85 环状加厚的导管 Vessel_with_annular_thickening
flower 花粉 Pollen 70 外壁有刺突 Spines_on_the_outer_coat
seed 子叶储藏细胞 Cotyledon_storage_cell 85 密集淀粉粒 Packed_starch_grains
elodea 水草叶片 Pondweed_leaf 95 叶绿体沿细胞壁分布 Peripheral_chloroplasts
palisade 栅栏组织 Palisade_mesophyll 140 柱状细胞紧密排列 Tightly_packed_columnar_cells
spongy 海绵组织 Spongy_mesophyll 210 细胞间气隙利于扩散 Air_spaces_facilitate_diffusion
phloem 韧皮部 Phloem 56 筛板与伴胞 Sieve_plate_and_companion_cell
cork 木栓 Cork 62 死细胞形成空腔 Empty_compartments_of_dead_cells
tip 根尖分生组织 Root_meristem 60 分裂细胞的凝缩染色体 Condensed_chromosomes_in_dividing_cells
fern 蕨类孢子囊 Fern_sporangium 280 环带与孢子 Annulus_and_spores
moss 苔藓叶 Moss_leaf 450 狭长细胞围绕中肋 Narrow_cells_flank_the_costa
needle 松针横切 Pine_needle_section 950 两个维管束与树脂道 Two_bundles_and_resin_ducts
heart 心肌 Cardiac_muscle 160 分支肌纤维与闰盘 Branches_and_intercalated_discs
lung 肺泡 Alveoli 500 共享薄隔的气腔 Air_spaces_share_thin_septa
kidney 肾小体 Renal_corpuscle 200 肾小囊包围毛细血管团 Capsule_surrounds_capillary_tuft
eye 视网膜 Retina 120 杆状与锥状感光细胞 Rod_and_cone_photoreceptors
brain 神经元 Neuron 150 多条树突与一条轴突 Dendrites_and_one_axon
intestine 小肠绒毛 Intestinal_villus 350 指状突起与中央乳糜管 Finger_projection_with_central_lacteal
frog 蛙红细胞 Frog_erythrocyte 24 有核卵圆形细胞 Oval_nucleated_cell
fish 鱼鳃 Fish_gill 420 鳃丝两侧的次级鳃小片 Secondary_lamellae_along_filament
insect 昆虫复眼 Compound_eye 115 多个小眼的六角形表面 Hexagonal_facets_of_ommatidia
cheek 口腔上皮 Cheek_epithelium 65 扁平不规则轮廓，无细胞壁 Flat_irregular_outline_without_wall
rbc 人红细胞 Human_erythrocyte 7.6 中央淡染，无核 Central_pallor,_no_nucleus
lymph 淋巴细胞 Lymphocyte 10 大而圆的细胞核 Large_round_nucleus
neut 中性粒细胞 Neutrophil 14 多叶核与颗粒 Lobed_nucleus_and_granules
bone 密质骨 Compact_bone 240 围绕中央管的同心骨板 Concentric_lamellae_around_canal
cartilage 软骨 Cartilage 115 陷窝内的软骨细胞 Chondrocytes_in_lacunae
fat 脂肪组织 Adipose_tissue 110 大脂滴将核挤到一侧 Lipid_droplet_displaces_nucleus
muscle 骨骼肌 Skeletal_muscle 160 横纹与周边多核 Striations_and_peripheral_nuclei
smooth 平滑肌 Smooth_muscle 145 梭形细胞，无横纹 Spindle_cells_without_striations
artery 动脉 Artery 850 厚肌层围绕管腔 Thick_muscular_wall
vein 静脉 Vein 950 薄壁与不规则管腔 Thin_wall_and_irregular_lumen
trachea 气管上皮 Tracheal_epithelium 72 纤毛与杯状细胞 Cilia_and_goblet_cell
liver 肝小叶 Liver_lobule 1200 肝细胞索围绕中央静脉 Cords_around_central_vein
thyroid 甲状腺滤泡 Thyroid_follicle 205 单层上皮包围胶质 Epithelial_ring_encloses_colloid
skin 皮肤 Skin 1450 表皮与毛囊 Epidermis_and_hair_follicle
scale 鱼鳞 Fish_scale 1800 生长环与辐射沟 Growth_rings_and_radii
butterfly 蝶翼鳞片 Butterfly_scale 80 纵脊与齿状边缘 Longitudinal_ridges_and_toothed_edge
yeast 酵母 Yeast 9 母细胞与小芽 Bud_on_parent_cell
amoeba 变形虫 Amoeba 380 伪足与液泡 Pseudopods_and_vacuoles
para 草履虫 Paramecium 220 周身纤毛与口沟 Cilia_and_oral_groove
euglena 眼虫 Euglena 65 眼点与鞭毛 Eyespot_and_flagellum
spiro 水绵 Spirogyra 85 螺旋叶绿体 Spiral_chloroplasts
volvox 团藻 Volvox 520 球形群体内有子群体 Daughter_colonies_within_sphere
diatom 硅藻 Diatom 105 硅质壳上的条纹 Striated_silica_frustule
rotifer 轮虫 Rotifer 280 头端纤毛冠与足 Ciliated_crown_and_foot
desmid 鼓藻 Desmid 75 两个半细胞由缢部相连 Two_semicells_joined_at_isthmus`
    .split("\n")
    .map((row) => {
      let [id, zh, en, width, cn, note] = row.replaceAll("_", "~").split(" ");
      return {
        id,
        zh,
        en: en.replaceAll("~", " "),
        width: +width,
        cn,
        note: note.replaceAll("~", " "),
      };
    });

import { waterChange, deficit } from "./transport.js";
// Volumes mL, mass g, time s. Values are illustrative and apply only to the virtual specimens.
export const groups = [
  ["容器", "Vessels"],
  ["移液", "Transfer"],
  ["测量", "Sensors"],
  ["条件", "Controls"],
  ["观察", "Observe"],
  ["组织", "Tissues"],
  ["植物", "Plants"],
  ["食材", "Foods"],
  ["溶液", "Solutions"],
  ["试剂", "Reagents"],
];
export const tools = [],
  materials = [];
function rows(list, group, source, parse) {
  for (const row of source.split("\n")) {
    const [id, zh, en, ...fields] = row.split(" ");
    list.push({
      id,
      zh,
      en: en.replaceAll("_", " "),
      group,
      ...parse(...fields),
    });
  }
}
rows(
  tools,
  0,
  `beaker 烧杯 Beaker 100
tube 试管 Test_tube 10
flask 锥形瓶 Conical_flask 150
dish 培养皿 Petri_dish 20
cylinder 量筒 Graduated_cylinder 50
boil 沸腾管 Boiling_tube 25
tray 浅盘 Trough 300
cuvette 比色皿 Cuvette 4`,
  (cap) => ({ cap: +cap }),
);
rows(
  tools,
  1,
  `drop 滴管 Dropper 0.1
micro 微量移液器 Micropipette 0.02
pipette 移液管 Pipette 1
syringe 注射器 Syringe 5
burette 滴定管 Burette 10`,
  (dose) => ({ dose: +dose }),
);
rows(
  tools,
  2,
  `balance 天平 Balance mass g 2
ruler 直尺 Ruler length mm 0
caliper 游标卡尺 Caliper length mm 1
timer 秒表 Stopwatch age s 1
thermo 温度计 Thermometer temp °C 1
ph 酸碱计 pH_meter ph pH 2
lux 照度计 Light_meter light lx 0
humidity 湿度计 Hygrometer humidity % 0
wind 风速计 Anemometer wind m/s 1
oxygen 氧气探头 O₂_sensor oxygen µmol 2
carbon 二氧化碳探头 CO₂_sensor carbon µmol 2
volume 液位计 Volume_sensor volume mL 2
potometer 蒸腾计 Potometer uptake mL 3
respirometer 呼吸计 Respirometer consumed µmol_O₂ 2
colorimeter 比色计 Colorimeter absorbance AU 3
salinity 盐度计 Salinometer salt g/L 2
glucose 葡萄糖仪 Glucose_meter glucose g/L 2
starchSensor 淀粉探头 Starch_probe starch g/L 2
protein 蛋白质探头 Protein_probe protein g/L 2
area 叶面积仪 Leaf_area_meter area cm² 2`,
  (key, unit, dp) => ({ key, unit, dp: +dp }),
);
export const limits = {
  temp: [0, 95, 1],
  light: [0, 50000, 100],
  wind: [0, 5, 0.1],
  humidity: [0, 100, 1],
  ph: [2, 12, 0.1],
};
rows(
  tools,
  3,
  `bath 恒温水浴 Water_bath temp
lamp 光源 Lamp light
fan 风扇 Fan wind
mist 加湿器 Humidifier humidity
buffer 酸碱调节器 pH_controller ph`,
  (key) => ({ key }),
);
rows(
  tools,
  4,
  `scope 显微镜 Microscope
dissect 解剖镜 Dissection_scope`,
  () => ({}),
);
rows(
  materials,
  5,
  `heart 心脏 Heart 310
lung 肺 Lung 440
kidney 肾 Kidney 146
eye 眼球 Eye 7
brain 脑 Brain 1320
intestine 消化系统 Digestive_system 100
frog 蛙 Frog 21
fish 鱼 Fish 35
insect 昆虫 Insect 0.3
flower 花 Flower 2
seed 种子 Seed 0.6
root 根 Root 5
stem 茎 Stem 7
leaf 叶 Leaf 2
onion 洋葱 Onion 0.2`,
  (mass) => ({ mass: +mass }),
);
rows(
  materials,
  6,
  `elodea 水草 Pondweed 16 1.3
ivy 常春藤 Ivy 35 .7
mint 薄荷 Mint 32 1.2
cactus 仙人掌 Cactus 18 .12
fern 蕨 Fern 48 1.5
grass 草 Grass 12 1.1
spinach 菠菜 Spinach 58 1.4
basil 罗勒 Basil 22 .94
oak 橡树枝 Oak_shoot 42 .82
maize 玉米苗 Maize 36 1.3
bean 豆苗 Bean_seedling 33 1.05
sunflower 向日葵 Sunflower 90 1.2`,
  (area, conduct) => ({ area: +area, conduct: +conduct, mass: +area * 0.12 }),
);
rows(
  materials,
  7,
  `potato 马铃薯 Potato 18 0.5 2 .1 .35
rice 米饭 Rice 27 .1 2.6 .3
bread 面包 Bread 41 3 9 3
cracker 饼干 Cracker 54 4 8 14
banana 香蕉 Banana 5 10 1 .3 .55
apple 苹果 Apple 0 8 .3 .2 .50
carrot 胡萝卜 Carrot 1 2 .9 .2 .38
beet 甜菜根 Beetroot 0 1 1.6 .2 .45
cucumber 黄瓜 Cucumber 0 1.6 .7 .1 .18
celery 芹菜 Celery 0 1 .7 .2 .22
tomato 番茄 Tomato 0 2.5 .9 .2 .32
turnip 芜菁 Turnip 0 3 .9 .1 .28
grape 葡萄 Grape 0 15 .7 .2 .8
pear 梨 Pear 0 7 .4 .1 .49
melon 甜瓜 Melon 0 4 .8 .2 .43
egg 蛋白 Egg_white 0 .7 11 .2
cheese 奶酪 Cheese 0 .4 25 33
butter 黄油 Butter 0 .1 .9 81
peanut 花生 Peanut 5 1 26 49
lentil 扁豆 Lentil 43 1 25 1
oat 燕麦 Oats 55 .5 17 7
tofu 豆腐 Tofu 0 .3 8 5
avocado 牛油果 Avocado 0 .4 2 15
walnut 核桃 Walnut 0 .5 15 65
pea 豌豆 Peas 8 2 5 .4`,
  (starch, sugar, protein, fat, iso) => ({
    mass: 5,
    starch: +starch,
    sugar: +sugar,
    protein: +protein,
    fat: +fat,
    iso: +iso || 0,
  }),
);
rows(
  materials,
  8,
  `water 蒸馏水 Distilled_water none 0 #92def4
saline 生理盐水 Isotonic_saline salt 9 #a6cfea
brine 浓盐水 Brine salt 30 #6ebbe0
sucrose 蔗糖液 Sucrose sucrose 171 #f6ce75
dextrose 葡萄糖液 Glucose glucose 50 #ffd891
maltose 麦芽糖液 Maltose sugar 60 #fbba68
fructose 果糖液 Fructose sugar 40 #dd9639
lactose 乳糖液 Lactose sugar 25 #e7b591
starch 淀粉液 Starch starch 20 #c2c1dd
albumin 白蛋白液 Albumin protein 40 #ecdda3
milk 牛奶 Milk milk 1 #f4f0dc
oil 食用油 Oil fat 920 #ffca39
honey 蜂蜜水 Dilute_honey sugar 100 #d78223
lemon 柠檬汁 Lemon_juice acid 1 #f2cb31
tea 茶水 Tea dye .4 #b77630
dye 蓝色染料 Blue_dye dye 1 #1c70cc
red 红色染料 Red_dye dye .8 #d42562
ink 墨水 Ink dye 2 #353669
weak 稀蔗糖液 Dilute_sucrose sucrose 68.4 #e9db95
strong 浓蔗糖液 Concentrated_sucrose sucrose 342 #dfc26a`,
  liquid,
);
rows(
  materials,
  9,
  `iodine 碘液 Iodine iodine 1 #a55719
benedict 本尼迪克特试剂 Benedict’s benedict 1 #20a5d2
biuret 双缩脲试剂 Biuret biuret 1 #448dd9
sudan 苏丹Ⅲ Sudan_III sudan 1 #d95b33
amylase 淀粉酶 Amylase amylase 1 #8dcad3
protease 蛋白酶 Protease protease 1 #66cebd
lipase 脂肪酶 Lipase lipase 1 #8eda90
invertase 蔗糖酶 Invertase invertase 1 #e8a961
indicator 通用指示剂 Universal_indicator indicator 1 #91be56
acid 酸性缓冲液 Acid_buffer acid 2 #ec6575
alkali 碱性缓冲液 Alkaline_buffer base 2 #7875c7
neutral 中性缓冲液 Neutral_buffer neutral 1 #5abc7c`,
  liquid,
);
function liquid(key, c, color) {
  return { solute: key, c: +c, color };
}
export const catalog = Object.fromEntries(
  [...tools, ...materials].map((x) => [x.id, x]),
);
export function create(id, uid, x, y) {
  const d = catalog[id];
  return {
    id,
    uid,
    x,
    y,
    angle: 0,
    age: 0,
    temp: 22,
    light: 3000,
    ph: 7,
    wind: 0.2,
    humidity: 60,
    stock: d.solute ? 100 : 0,
    volume: 0,
    mass: d.mass || 0,
    area: d.area || 0,
    length: d.iso ? 30 : undefined,
    oxygen: 0,
    carbon: 0,
    consumed: 0,
    uptake: 0,
    mix: {},
    activity: {},
    dispersion: 0,
    heated: false,
  };
}
export function compatible(d, e) {
  if (
    [
      "oxygen",
      "carbon",
      "uptake",
      "area",
      "wind",
      "light",
      "humidity",
      "consumed",
    ].includes(d.key)
  )
    return !!e.area;
  if (d.key === "length") return !!e.iso;
  if (
    [
      "glucose",
      "protein",
      "starch",
      "salt",
      "absorbance",
      "volume",
      "ph",
    ].includes(d.key)
  )
    return !!e.cap;
  return !!(e.cap || e.mass);
}
export function connect(a, b) {
  const d = catalog[a.id],
    e = catalog[b.id];
  if (d.dose) {
    if (e.solute && !a.load && b.stock >= d.dose) {
      a.load = b.id;
      b.stock = +(b.stock - d.dose).toFixed(4);
      return true;
    }
    if (!e.cap || !a.load || b.volume + d.dose > e.cap + 1e-7) return false;
    const { solute: k, c, color } = catalog[a.load];
    if (k === "milk") {
      for (const [i, j] of Object.entries({ sugar: 48, protein: 33, fat: 35 }))
        b.mix[i] = (b.mix[i] || 0) + j * d.dose;
    }
    // The reducing-sugar assay combines mono- and disaccharides. Osmosis
    // needs the number of molecules, so keep the monosaccharide share too.
    if (a.load === "fructose" || a.load === "honey")
      b.monoSugar = (b.monoSugar ?? 0) + d.dose * c;
    if (a.load === "oil") b.oilVolume = (b.oilVolume ?? 0) + d.dose;
    b.mix[k] = (b.mix[k] || 0) + d.dose * c;
    if (enzymes[k]) b.activity[k] = (b.activity[k] || 0) + d.dose * c;
    if (k === "acid" || k === "base" || k === "neutral")
      b.ph = k === "base" ? 10 : k === "neutral" ? 7 : 5 - c;
    b.volume = +(b.volume + d.dose).toFixed(4);
    b.color = color;
    b.dispersion = 0;
    a.load = null;
    return true;
  }
  if (d.key && !compatible(d, e)) return false;
  if (d.key && (e.cap || e.mass)) {
    if (d.group === 3 && Object.hasOwn(limits, d.key)) b[d.key] = a[d.key];
    a.target = b.uid;
    return true;
  }
  if (d.group === 7 && e.cap && !b.sample && !a.target) {
    b.sample = a.id;
    a.target = b.uid;
    return true;
  }
  return false;
}
const enzymes = {
  amylase: ["starch", 7],
  lipase: ["fat", 8],
  protease: ["protein", 8],
  invertase: ["sucrose", 4.5],
};
// mg / (mg per mmol) / mL gives mol/L. Legacy pooled sugars default
// to disaccharide equivalents. Count only the aqueous phase.
export function osmolarity(b) {
  const m = b.mix;
  const liquid = b.volume - (b.oilVolume ?? 0);
  if (liquid < 1e-8) return null;
  const sugar = m.sugar || 0,
    mono = Math.min(sugar, b.monoSugar ?? 0);
  return (
    ((2 * (m.salt || 0)) / 58.44 +
      ((m.sucrose || 0) + sugar - mono) / 342 +
      ((m.glucose || 0) + mono) / 180) /
    liquid
  );
}
export function advance(items, dt) {
  const map = new Map(items.map((a) => [a.uid, a]));
  for (const a of items) {
    const d = catalog[a.id],
      b = map.get(a.target);
    if (b && d.group === 3) b[d.key] = a[d.key];
  }
  for (const a of items) {
    const d = catalog[a.id],
      m = a.mix,
      b = map.get(a.target);
    a.age += dt;
    if (d.area) {
      const f = Math.min(3, 2 ** ((a.temp - 22) / 10)),
        light = a.light / (a.light + 6000);
      const resp = 0.0002 * a.area * f,
        photo = 0.002 * a.area * light * Math.exp(-(((a.temp - 26) / 17) ** 2));
      a.oxygen += (photo - resp) * dt;
      a.carbon = -a.oxygen;
      a.consumed += resp * dt;
      a.uptake +=
        d.conduct *
        a.area *
        0.00005 *
        (deficit(a.temp, a.humidity) / deficit(22, 0)) *
        (1 + 0.25 * a.wind) *
        (0.05 + light) *
        dt;
    }
    if (d.iso && b?.volume) {
      const osm = osmolarity(b);
      if (osm === null) continue;
      const delta = waterChange(d.mass, a.mass, a.iso ?? d.iso, osm, dt);
      const flow = Math.max(
        b.volume - catalog[b.id].cap,
        Math.min((b.volume - (b.oilVolume ?? 0)) * 0.99, delta),
      );
      a.mass += flow;
      b.volume -= flow;
      a.length = 30 * Math.cbrt(a.mass / d.mass);
    }
    if (!a.volume) continue;
    a.dispersion =
      1 - (1 - a.dispersion) * Math.exp((-dt * 0.04 * (a.temp + 273)) / 295);
    if (
      a.temp >= 70 &&
      m.benedict &&
      ((m.sugar || 0) + (m.glucose || 0) >= a.volume ||
        catalog[a.sample]?.sugar >= 1)
    )
      a.heated = true;
    for (const [key, [substrate, opt]] of Object.entries(enzymes)) {
      if (!a.activity[key]) continue;
      const decay = Math.max(0, a.temp - 45) ** 2 * 0.0001,
        active = a.activity[key];
      a.activity[key] *= Math.exp(-dt * decay);
      if (!m[substrate]) continue;
      const rate =
        0.1 * 2 ** ((a.temp - 37) / 10) * Math.exp(-(((a.ph - opt) / 2) ** 2));
      const amount =
        m[substrate] *
        (1 -
          Math.exp(
            (-rate *
              (decay ? (active - a.activity[key]) / decay : active * dt)) /
              a.volume,
          ));
      m[substrate] -= amount;
      if (key === "amylase") m.sugar = (m.sugar || 0) + (amount * 342) / 324;
      if (key === "invertase") {
        m.glucose = (m.glucose || 0) + (amount * 180) / 342;
        a.monoSugar = (a.monoSugar ?? 0) + (amount * 180) / 342;
        m.sugar = (m.sugar || 0) + (amount * 180) / 342;
      }
      if (key === "lipase")
        a.ph = Math.max(2, a.ph - (amount / a.volume) * 0.2);
    }
  }
}
export function reading(a, key) {
  if (key === "mass") return a.mass + a.volume;
  if (key === "absorbance")
    return ((a.mix.dye || 0) * a.dispersion) / (a.volume || 1);
  if (["glucose", "salt", "starch", "protein"].includes(key))
    return (a.mix[key] || 0) / (a.volume || 1);
  return a[key];
}
export function hue(a) {
  const m = a.mix,
    d = catalog[a.sample] || {};
  if (!a.volume) return a.color;
  if (m.iodine)
    return (m.starch || 0) >= 0.01 * a.volume || d.starch >= 1
      ? "#262443"
      : "#a55719";
  if (m.biuret)
    return (m.protein || 0) >= a.volume || d.protein >= 2
      ? "#8445b1"
      : "#318ac9";
  if (m.benedict) return a.heated ? "#d44c26" : "#20a5d2";
  if (m.sudan)
    return (m.fat || 0) >= a.volume || d.fat >= 1 ? "#bf331b" : "#eeac86";
  if (m.indicator)
    return a.ph < 5
      ? "#e04238"
      : a.ph < 7
        ? "#edb426"
        : a.ph < 8
          ? "#61b04b"
          : a.ph < 10
            ? "#278fca"
            : "#8530af";
  return a.color;
}

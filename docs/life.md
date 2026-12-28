# 人体与生态 | Human physiology and ecology

## 人体 / Physiology

八个系统与十二项读数。示意图为前视投影，结构重叠与比例简化。心肺缩放由相位积分驱动。调整运动量，观察通气和心率的补偿，以及抗利尿激素和尿流的变化。每个滑块表示持续输入，免疫刺激仅为抽象信号。模型不预测个体健康。

State variables relax toward coupled targets by adding (target − current) × (1 − exp(−dt/τ)), with sequential updates at steps up to 0.2 simulated seconds. Heart and breathing phase integrate cycles per minute divided by 60. Rest is a fixed point apart from phase. Demand increases with exercise and immune response. CO₂ is a proxy for production divided by ventilation. Oxygen adequacy is relative supply divided by demand, with supply linked to ambient oxygen and the geometric mean of relative pulse and ventilation. Neural drive and ventilation respond to CO₂. Glucose stimulates insulin and the insulin term lowers the glucose target. Falling hydration increases ADH, which reduces urine flow and opposes further water loss. Aerobic output is limited by the smallest relative supply index. Targets, time constants and saturation limits in src/life.js are illustrative, with deliberately compressed timescales. No clinical interpretation, detailed organ transport, discrete meals or predictive immune dynamics.

## 草地 / Meadow

每模拟秒一步，代表一天。质量单位是任意单位的限制性元素，不等同于能量或个体数。新增种群扣除矿物，移除种群转入碎屑库。只有外加矿物增加系统总质量。停止污染可以恢复生长条件，已灭绝种群需手动重新投放。随机干旱持续七天，重复事件延长旱期。可用完整存档交换配置。

Daily accounting uses a closed limiting-element pool. Litter releases 6.5% to minerals. Potential demand is mass × rate × exp(−((temperature − optimum)/15)²). Producer demand is multiplied by light fraction, water fraction (×0.28 in drought) and M/(80+M) for mineral stock M. Requests are scaled proportionally if they exceed M. Consumer demand for prey of mass B is weighted by B/(55 + total edible mass) × B/(8+B), giving a low-density refuge. Combined intake is capped at 65% per prey per day. 30% of intake becomes consumer mass, the balance enters litter. This transfer efficiency represents nutrient retention. Mortality also returns to litter. Two clonal types differ in pollution sensitivity (0.095 vs 0.025 times pollution fraction), with a daily cost of 0.004 for tolerance. Equal reproduction and differential survival change frequencies. Below 0.04 units the entire remainder enters litter. No mutation, migration or spatial dynamics. Drought starts with daily probability 0.024 using a seeded linear congruential generator. The default community need not maintain all species indefinitely.

## Reference scope

Conceptual references for feedback, population dynamics and cycling, independent of the illustrative parameters above.

- OpenStax Biology 2e [Homeostasis](https://openstax.org/books/biology-2e/pages/33-3-homeostasis), [Hormonal control of osmoregulation](https://openstax.org/books/biology-2e/pages/41-5-hormonal-control-of-osmoregulatory-functions)
- OpenStax Biology 2e [Community ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), [Biogeochemical cycles](https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles)
- Cambridge Biology 0610 topics 7–9, 11, 13–14, 18–20 and 9700 topics 8–9, 14–15, 17–18.

## 两种量 / Two quantities

上一日流量显示生产者吸收、消费者总摄入、死亡与矿化，均为限制元素单位 u。小于 1 的存量在图上保留小于号。独立示例从生产者 10,000 kJ 开始，后续营养级每级乘相同效率 η，范围 5–30%。它与第 43 课使用同一关系，未由食物网存量换算。

The efficiency control is an independent thought experiment. Nutrients can cycle. Usable energy is transferred and dissipated. The same efficiency for every level is an assumption. See [11 stress tests](../scripts/stress.js) and [interpretation](SCIENCE.md).

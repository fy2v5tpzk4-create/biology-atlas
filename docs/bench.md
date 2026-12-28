# 自由实验 / Free canvas

在任一仓库搜索，点击或拖入。移液工具先连接原瓶吸取，再选容器注入。食材浸入、传感器及控制器连接都由选中项下方完成。空白处拖动画布，双指缩放，⊡ 适配所有对象。选中组织可进入显微或解剖模式。渗透演示使用同一移液及测量接口，点击天平记录读数。

Search and tap or drag to add. Select a transfer tool and draw from a bottle. Select a vessel and dispense. Use the inspector to immerse foods and attach controls and sensors. Drag empty space to pan, pinch to zoom and use ⊡ to fit all. Select tissue to inspect or dissect. The osmosis example uses ordinary transfers and connections. Record balance readings over time.

## Scope

Cambridge 0610 (2026–28) sections 3, 4, 5, 6, 8 and 12 inform qualitative trends. The formulas in src/benchModel.js are original teaching approximations. Values in materials are illustrative, unsuitable for nutrition, diagnosis or lab predictions.

- Bottle stocks and vessel limits are in mL. Transfer tools have fixed doses. A vessel mass reading excludes the container and immersed solid. Liquid density is approximated by 1 g/mL. Sensor readings are rounded to display precision. A timer reports time since the subject was added.
- The osmosis model applies to foods with an iso value in effective mol/L. The aqueous model counts ideal NaCl, glucose and fructose equivalents, sucrose, maltose and lactose. Honey sugars are treated as hexoses and milk sugars as lactose. New oil transfers are excluded from water volume. Legacy pooled sugars use disaccharide equivalents and legacy mixtures lack oil volume metadata. Other solutes, dissociation effects beyond ideal NaCl and emulsions are omitted. Water follows an exponential approach over 120 seconds to a bounded mass change, limited by available water and vessel capacity. Length assumes isotropic expansion. Use pure water, sucrose or saline for this exercise.
- Use one food test per vessel. Food composition is g/100 g. The illustrative thresholds are 2 for protein and 1 for starch, reducing sugars and lipids. In prepared solutions the limits are 1 g/L except 0.01 g/L for starch. The Benedict colour switch also requires the heated state. Reagent interactions and arbitrary mixtures are outside the model.
- Solution enzymes show first-order depletion with pH and temperature response and irreversible thermal loss. Controls impose conditions immediately. Dye absorbance tends towards concentration times a fixed optical factor as mixing progresses.
- Plants are short-run, well-watered shoots under constant external supply. Gas values are cumulative net exchange with a 1:1 gas ratio. Respiratory oxygen consumption is gross. Uptake approximates transpiration. Avoid extrapolating the empirical light and temperature curves to extreme conditions or long-run growth.
- The 15 tissue links share specimen identity across modes. Each view retains separate state. Original SVG illustrations use botanical silhouettes, food sections and instrument-specific probes. Shapes are schematic and not to scale. Vessel contents are not physical fluid dynamics.

Run `node --test tests/bench.js` for catalog, transfer, response and calculation checks.

## Shared transport

For potato, the teaching reservoir and free simulation share a default isotonic equivalent of 0.35 mol/L and the relaxation function in src/transport.js. A finite vessel changes concentration as water moves. The guided experiment assumes a constant external concentration. Set a specimen's isotonic equivalent or leaf area in its inspector. Altering leaf area changes future fluxes. Leaf water uptake scales with vapour pressure deficit relative to 22 °C dry air. Sampling every five simulated seconds captures the first computed state at or after each interval. The replay uses recorded positions, connections, liquid contents and sensor values. It does not infer movements between measurements.

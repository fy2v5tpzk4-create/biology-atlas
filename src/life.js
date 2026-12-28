const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(x, a));
export const baseline = () => ({
  effort: 0,
  air: 100,
  meal: 0,
  water: 0,
  challenge: 0,
  stress: 0,
  pulse: 70,
  resp: 14,
  oxygen: 1,
  co2: 1,
  glucose: 1,
  insulin: 1,
  hydration: 1,
  adh: 1,
  alert: 0,
  defence: 0,
  power: 0,
  beat: 0,
  breath: 0,
  urine: 1,
});
export function physiology(s, seconds) {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 86400)
    throw new RangeError("Invalid time step");
  for (let remain = seconds; remain > 0; remain -= 0.2) {
    const dt = Math.min(remain, 0.2);
    const follow = (key, target, tau) =>
      (s[key] += (target - s[key]) * (1 - Math.exp(-dt / tau)));
    const need = s.effort / 100,
      load = 1 + 2 * need + 0.25 * s.defence;
    follow(
      "alert",
      clamp(s.stress / 100 + 0.6 * need + Math.max(0, s.co2 - 1)),
      2,
    );
    follow("defence", s.challenge / 100, 25);
    follow(
      "pulse",
      70 +
        55 * need +
        30 * s.alert +
        30 * Math.max(0, 1 - s.oxygen) +
        30 * Math.max(0, 1 - s.hydration),
      4,
    );
    follow(
      "resp",
      14 + 14 * need + 20 * Math.max(0, s.co2 - 1) + 4 * s.alert,
      3,
    );
    follow("co2", load / (s.resp / 14), 6);
    follow(
      "oxygen",
      clamp(
        ((s.air / 100) * Math.sqrt(((s.pulse / 70) * s.resp) / 14)) / load,
        0,
        1.05,
      ),
      5,
    );
    follow("insulin", clamp(1 + 3 * (s.glucose - 1), 0.05, 3), 9);
    follow(
      "glucose",
      clamp(
        1 + (0.8 * s.meal) / 100 - 0.3 * need - 0.3 * (s.insulin - 1),
        0.25,
        2,
      ),
      14,
    );
    follow("adh", clamp(1 + 5 * (1 - s.hydration), 0.25, 3), 8);
    follow("urine", 1 / s.adh, 5);
    follow(
      "hydration",
      clamp(
        1 + (0.32 * s.water) / 100 - 0.22 * need - 0.12 * (s.urine - 1),
        0.55,
        1.5,
      ),
      18,
    );
    follow("power", need * Math.min(1, s.oxygen, s.glucose, s.hydration), 3);
    s.beat = (s.beat + (dt * s.pulse) / 60) % 1;
    s.breath = (s.breath + (dt * s.resp) / 60) % 1;
  }
  return s;
}
export const meadow = () => ({
  day: 0,
  seed: 617,
  events: true,
  last: -1,
  light: 85,
  temp: 22,
  water: 78,
  pollution: 5,
  mineral: 340,
  litter: 30,
  history: [],
  species: [
    ["草", "Grass", 120, 20, []],
    ["三叶草", "Clover", 85, 25, []],
    ["蝗虫", "Grasshopper", 35, 25, [0, 1]],
    ["田鼠", "Vole", 22, 19, [0, 1, 2]],
    ["猫头鹰", "Owl", 9, 18, [3, 2]],
  ].map(([zh, en, n, opt, food], i) => ({
    zh,
    en,
    n,
    opt,
    food,
    producer: i < 2,
    tolerant: 0.1,
    rate: i < 2 ? 0.15 : 0.16,
  })),
});
export const mass = (s) =>
  s.species.reduce((v, x) => v + x.n, s.mineral + s.litter);
function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
export function nextDay(s) {
  s.day++;
  const drought = s.events && random(s) < 0.024;
  if (drought) s.last = s.day;
  const dry = s.last >= 0 && s.day - s.last < 7;
  const recycle = s.litter * 0.065;
  s.flux = { recycle, growth: 0, intake: 0, mortality: 0 };
  s.litter -= recycle;
  s.mineral += recycle;
  const env = (((s.light / 100) * s.water) / 100) * (dry ? 0.28 : 1);
  const P = s.pollution / 100;
  const A = s.species;
  const requests = A.map(
    (x) => x.n * x.rate * Math.exp(-(((s.temp - x.opt) / 15) ** 2)),
  );
  const growth = A.map((x, i) =>
    x.producer ? (requests[i] * env * s.mineral) / (80 + s.mineral) : 0,
  );
  const factor = Math.min(
    1,
    s.mineral /
      Math.max(
        1e-12,
        growth.reduce((a, b) => a + b, 0),
      ),
  );
  const food = A.map((x, i) => {
    const total = x.food.reduce((a, k) => a + A[k].n, 0);
    return A.map((y, j) =>
      !x.producer && x.food.includes(j)
        ? (requests[i] * y.n * y.n) / (total + 55) / (y.n + 8)
        : 0,
    );
  });
  const eaten = A.map((x, i) => {
    const demand = food.reduce((v, row) => v + row[i], 0);
    const scale = Math.min(1, (0.65 * x.n) / Math.max(demand, 1e-12));
    food.forEach((row) => (row[i] *= scale));
    return demand * scale;
  });
  A.forEach((x, i) => {
    const gain = Math.min(s.mineral, growth[i] * factor);
    s.flux.growth += gain;
    s.mineral -= gain;
    const intake = food[i].reduce((a, b) => a + b, 0);
    s.flux.intake += intake;
    s.litter += 0.7 * intake;
    const gross = x.n - eaten[i] + gain + 0.3 * intake;
    const loss =
      (x.producer ? 0.017 : 0.014) +
      0.008 * Math.min(2, Math.abs(s.temp - x.opt) / 12);
    const resistant = gross * x.tolerant * (1 - loss - 0.004 - 0.025 * P);
    const normal = gross * (1 - x.tolerant) * (1 - loss - 0.095 * P);
    x.n = resistant + normal;
    if (x.n < 0.04) x.n = 0;
    if (x.n) x.tolerant = clamp(resistant / x.n);
    s.flux.mortality += gross - x.n;
    s.litter += gross - x.n;
  });
  s.history.push(A.map((x) => x.n));
  if (s.history.length > 180) s.history.shift();
  return s;
}

// A separate energy pyramid, not a conversion from the nutrient ledger.
export function energyPyramid(efficiency) {
  if (!Number.isFinite(efficiency) || efficiency < 0 || efficiency > 100)
    throw RangeError("Invalid efficiency");
  const result = [10000];
  while (result.length < 4) result.push((result.at(-1) * efficiency) / 100);
  return result;
}
export function validMeadow(s) {
  const range = (v, min = 0, max = 100) =>
    Number.isFinite(v) && v >= min && v <= max;
  const amount = (v) => range(v, 0, 1e9);
  const a = s?.species;
  return (
    Array.isArray(a) &&
    a.length > 0 &&
    a.length <= 8 &&
    Number.isSafeInteger(s.day) &&
    s.day >= 0 &&
    s.day < Number.MAX_SAFE_INTEGER &&
    Number.isInteger(s.seed) &&
    range(s.seed, 0, 4294967295) &&
    Number.isInteger(s.last) &&
    range(s.last, -1, s.day) &&
    typeof s.events === "boolean" &&
    range(s.temp, -5, 45) &&
    range(s.light) &&
    range(s.water) &&
    range(s.pollution) &&
    amount(s.mineral) &&
    amount(s.litter) &&
    a.every(
      (x, i) =>
        x &&
        typeof x.en === "string" &&
        typeof x.zh === "string" &&
        typeof x.producer === "boolean" &&
        amount(x.n) &&
        range(x.rate, 0, 1) &&
        range(x.opt, 0, 40) &&
        range(x.tolerant, 0, 1) &&
        Array.isArray(x.food) &&
        (!x.producer || !x.food.length) &&
        new Set(x.food).size === x.food.length &&
        x.food.every(
          (k) => Number.isInteger(k) && k >= 0 && k < a.length && k !== i,
        ),
    ) &&
    amount(mass(s)) &&
    Array.isArray(s.history) &&
    s.history.length <= 180 &&
    s.history.every(
      (row) =>
        Array.isArray(row) && row.length === a.length && row.every(amount),
    ) &&
    (s.flux === undefined ||
      ["growth", "intake", "mortality", "recycle"].every((k) =>
        amount(s.flux?.[k]),
      ))
  );
}

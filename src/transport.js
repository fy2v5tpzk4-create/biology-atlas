// Passive water exchange. For constant external osmolarity the relaxation is exact.
export function waterChange(initial, current, inside, outside, seconds) {
  return (
    (initial * (1 + 0.3 * Math.tanh(2 * (inside - outside))) - current) *
    -Math.expm1(-seconds / 120)
  );
}
export function deficit(temp, humidity) {
  return (
    0.6108 * Math.exp((17.27 * temp) / (237.3 + temp)) * (1 - humidity / 100)
  );
}

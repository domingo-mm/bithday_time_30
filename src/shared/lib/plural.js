/** Polska odmiana: 1 osoba, 2 osoby, 5 osób, 12 osób, 22 osoby. */
export function plural(n, one, few, many) {
  if (n === 1) return one;
  const d = n % 10, h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}
export const peopleLabel = (n) => `${n} ${plural(n, "osoba", "osoby", "osób")}`;

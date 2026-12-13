/** Kto stoi w kadrze: Ty, ewentualnie druga połówka i dzieciaki. Zwraca nazwy rysunków. */
export function characters({ partner = false, kids = 0 } = {}) {
  return ["gosc", ...(partner ? ["partner"] : []), ...Array.from({ length: kids }, (_, i) => `dziecko-${(i % 3) + 1}`)];
}

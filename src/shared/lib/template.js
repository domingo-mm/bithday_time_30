/** Podmienia {klucz} na wartość. Nieznane klucze zostawia bez zmian. */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);

/** To samo dla całego pliku z tekstami. */
export function fillTexts(node, values) {
  if (typeof node === "string") return fill(node, values);
  if (Array.isArray(node)) return node.map((n) => fillTexts(n, values));
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, fillTexts(v, values)]));
}

/** "a *b* c" → [{text:"a "},{text:"b",em:true},{text:" c"}] */
export const parseEmphasis = (text) =>
  text.split(/\*([^*]+)\*/).map((part, i) => ({ text: part, em: i % 2 === 1 })).filter((p) => p.text);

// Wtyczka Vite: pilnuje plików z content/, uzupełnia podgląd linku.
import { existsSync, readFileSync } from "node:fs";
import { createEvent } from "../src/entities/event/lib/create-event.js";
import { fillTexts } from "../src/shared/lib/template.js";

const root = new URL("../", import.meta.url);

function readJson(path) {
  try { return JSON.parse(readFileSync(new URL(path, root), "utf8")); }
  catch (e) { throw new Error(`\n\n❌ ${path}: to nie jest poprawny JSON. Najczęściej brakuje przecinka lub cudzysłowu.\n   ${e.message}\n`); }
}

/** Mały walidator: zwraca listę problemów po polsku. */
export function check(value, schema, path = "") {
  const type = Array.isArray(value) ? "array" : typeof value;
  const at = path || "plik";
  if (type !== schema.type) return [`„${at}”: powinno być ${{ string: "tekstem w cudzysłowie", number: "liczbą", boolean: "true albo false", array: "listą [ ]", object: "grupą { }" }[schema.type]}`];
  if (type === "string" && schema.minLength && value.length < schema.minLength) return [`„${at}”: nie może być puste`];
  if (type === "string" && schema.pattern && !new RegExp(schema.pattern).test(value)) return [`„${at}”: zły zapis „${value}”. ${schema.description ?? ""}`];
  if (type === "array") return [...(value.length < (schema.minItems ?? 0) ? [`„${at}”: za mało elementów`] : []), ...value.flatMap((v, i) => check(v, schema.items, `${path}[${i + 1}]`))];
  if (type === "object") return [
    ...(schema.required ?? []).filter((k) => !(k in value)).map((k) => `brakuje pola „${path ? path + "." : ""}${k}”`),
    ...Object.entries(value).flatMap(([k, v]) => schema.properties[k] ? check(v, schema.properties[k], path ? `${path}.${k}` : k) : []),
  ];
  return [];
}

export function loadContent() {
  const event = readJson("content/impreza.json"), texts = readJson("content/teksty.json");
  const problems = [
    ...check(event, readJson("content/schemat/impreza.schema.json")).map((p) => `impreza.json → ${p}`),
    ...check(texts, readJson("content/schemat/teksty.schema.json")).map((p) => `teksty.json → ${p}`),
  ];
  if (!problems.length) {
    for (const k of ["start", "potwierdzDo"]) {
      const iso = event[k].length === 10 ? event[k] + "T00:00" : event[k], d = new Date(iso + "Z");
      if (isNaN(d) || d.toISOString().slice(0, 16) !== iso) problems.push(`impreza.json → „${k}”: nie ma takiej daty (${event[k]})`);
    }
    if (!event.email && !event.sheetUrl) problems.push("impreza.json → wpisz „email” albo „sheetUrl”, inaczej odpowiedzi nie mają dokąd trafić");
    for (const z of texts.zdjecia) if (!existsSync(new URL(`public/img/${z.plik}`, root))) problems.push(`teksty.json → nie ma pliku public/img/${z.plik}`);
  }
  if (problems.length) throw new Error("\n\n❌ Popraw treści w folderze content/:\n   • " + problems.join("\n   • ") + "\n");
  return { event, texts };
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function tresci() {
  return {
    name: "tresci",
    buildStart() { loadContent(); },
    transformIndexHtml(html) {
      const { event, texts } = loadContent();
      const { tytul, opis } = fillTexts(texts, createEvent(event).placeholders).podgladLinku;
      // SITE_URL ustawia GitHub Actions, dzięki temu podgląd w Messengerze ma pełny adres obrazka
      const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/*$/, "/") : "";
      return html.replaceAll("{{tytul}}", esc(tytul)).replaceAll("{{opis}}", esc(opis)).replaceAll("{{site}}", esc(site));
    },
  };
}

import { rawEvent } from "@/shared/content";

export const counter = $state({ people: 0 });

/** Pobiera z arkusza samą liczbę potwierdzonych osób. Gdy się nie uda, licznik po prostu się nie pokaże. */
export async function refreshCounter() {
  if (!rawEvent.sheetUrl || !rawEvent.pokazLicznik) return;
  try {
    const data = await (await fetch(rawEvent.sheetUrl)).json();
    counter.people = Number.parseInt(data.osoby, 10) || 0;
  } catch { /* licznik jest tylko dodatkiem */ }
}

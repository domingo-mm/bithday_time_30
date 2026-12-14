// Czysta logika formularza, bez Svelte. Sprawdzają ją testy (pnpm test).
import { peopleLabel } from "../../../shared/lib/plural.js";

// Te wartości czyta skrypt arkusza. Napisy na przyciskach zmieniasz w content/teksty.json.
const YES = "Tak, będę!", NO = "Nie dam rady";

export const emptyAnswers = () => ({ name: "", email: "", coming: "tak", partner: "", kids: "", kidsCount: 1, notes: "", honey: "" });

export const isComing = (a) => a.coming === "tak";
export const kidsIn = (a) => (a.kids === "tak" ? Math.max(0, Math.min(10, Math.trunc(Number(a.kidsCount)) || 0)) : 0);
export const countPeople = (a) => (isComing(a) ? 1 + (a.partner === "tak" ? 1 : 0) + kidsIn(a) : 0);

/** Zwraca błędy w kolejności pól, np. { email: "…" }. */
export function validate(a, messages) {
  const e = {};
  if (a.name.trim().split(/\s+/).length < 2) e.name = messages.imie;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.email.trim())) e.email = messages.email;
  if (isComing(a)) {
    if (!a.partner) e.partner = messages.wybor;
    if (!a.kids) e.kids = messages.wybor;
    const n = Number(a.kidsCount);
    if (a.kids === "tak" && !(Number.isInteger(n) && n >= 1 && n <= 10)) e.kidsCount = messages.dzieci;
  }
  return e;
}

const yesNo = (a, v) => (isComing(a) ? (v === "tak" ? "Tak" : "Nie") : "-");

/** Dane dla Google Apps Script (google/google-apps-script.gs). */
export const toSheet = (a) => ({
  imie: a.name.trim(), email: a.email.trim(), obecnosc: isComing(a) ? YES : NO,
  partner: yesNo(a, a.partner), dzieci: yesNo(a, a.kids), liczbaDzieci: isComing(a) ? kidsIn(a) : 0,
  razem: countPeople(a), uwagi: a.notes.trim() || "-", _honey: a.honey,
});

/** Dane dla FormSubmit (sam mail, bez arkusza). */
export function toMail(a) {
  const s = toSheet(a);
  return {
    "Imię i nazwisko": s.imie, "E-mail": s.email, "Obecność": s.obecnosc, "Z osobą towarzyszącą": s.partner,
    "Z dziećmi": s.dzieci, "Liczba dzieci": String(s.liczbaDzieci), "Razem osób": String(s.razem), "Uwagi": s.uwagi,
    _subject: `🎂 30-tka: ${s.imie} – ${isComing(a) ? `BĘDZIE (${peopleLabel(s.razem)})` : "nie przyjdzie"}`,
    _replyto: s.email, _template: "table", _captcha: "false", _honey: a.honey,
  };
}

import assert from "node:assert/strict";
import { test } from "node:test";
import { check, loadContent } from "../scripts/tresci.mjs";
import { createEvent } from "../src/entities/event/lib/create-event.js";
import { googleCalendarUrl } from "../src/entities/event/lib/google-calendar.js";
import { countPeople, emptyAnswers, toMail, toSheet, validate } from "../src/features/rsvp/lib/rsvp.js";
import { peopleLabel } from "../src/shared/lib/plural.js";

const ok = { ...emptyAnswers(), name: "Anna Nowak", email: "anna@przyklad.pl", partner: "tak", kids: "tak", kidsCount: 2 };
const msg = { imie: "i", email: "e", wybor: "w", dzieci: "d" };

test("polska odmiana", () => {
  assert.deepEqual([1, 2, 5, 12, 22, 112].map(peopleLabel), ["1 osoba", "2 osoby", "5 osób", "12 osób", "22 osoby", "112 osób"]);
});
test("liczenie osób", () => {
  assert.equal(countPeople(ok), 4);
  assert.equal(countPeople({ ...ok, kids: "nie" }), 2);
  assert.equal(countPeople({ ...ok, coming: "nie" }), 0);
});
test("walidacja", () => {
  assert.deepEqual(validate(ok, msg), {});
  assert.deepEqual(Object.keys(validate(emptyAnswers(), msg)), ["name", "email", "partner", "kids"]);
  assert.deepEqual(validate({ ...ok, kidsCount: 11 }, msg), { kidsCount: "d" });
  assert.deepEqual(validate({ ...emptyAnswers(), name: "A B", email: "a@b.pl", coming: "nie" }, msg), {});
});
test("dane do arkusza i maila", () => {
  assert.deepEqual(toSheet(ok), { imie: "Anna Nowak", email: "anna@przyklad.pl", obecnosc: "Tak, będę!", partner: "Tak", dzieci: "Tak", liczbaDzieci: 2, razem: 4, uwagi: "-", _honey: "" });
  assert.equal(toMail(ok)._subject, "🎂 30-tka: Anna Nowak – BĘDZIE (4 osoby)");
  const no = toSheet({ ...ok, coming: "nie" });
  assert.deepEqual([no.obecnosc, no.partner, no.liczbaDzieci, no.razem], ["Nie dam rady", "-", 0, 0]);
});
test("data i kalendarz nie zależą od strefy czasowej", () => {
  const e = createEvent({ imie: "X", start: "2027-02-06T15:30", czasTrwaniaGodz: 10, miejsce: "Sala", adres: "ul. A 1, Miasto", potwierdzDo: "2027-01-24" });
  assert.equal(e.date, "Sobota, 06.02.2027");
  const q = new URL(googleCalendarUrl(e)).searchParams;
  assert.equal(q.get("dates"), "20270206T153000/20270207T013000");
  assert.equal(q.get("ctz"), "Europe/Warsaw");
  assert.equal(q.get("location"), "Sala, ul. A 1, Miasto");
});
test("link do mapy: własna pinezka albo wyszukiwanie po adresie", () => {
  const base = { imie: "X", start: "2027-02-06T15:30", czasTrwaniaGodz: 6, miejsce: "Sala", adres: "ul. A 1", potwierdzDo: "2027-01-24" };
  assert.equal(createEvent({ ...base, mapa: "https://maps.app.goo.gl/abc" }).mapUrl, "https://maps.app.goo.gl/abc");
  assert.equal(createEvent({ ...base, mapa: "" }).mapUrl, "https://www.google.com/maps/search/?api=1&query=Sala%2C%20ul.%20A%201");
  assert.equal(createEvent(base).mapUrl, createEvent({ ...base, mapa: " " }).mapUrl);
});
test("treści w content/ są poprawne", () => { loadContent(); });
test("walidator treści łapie błędy", () => {
  assert.equal(check({ a: 1 }, { type: "object", required: ["a", "b"], properties: { a: { type: "string" } } }).length, 2);
});

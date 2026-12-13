// Daty traktujemy jako „czas na ścianie” w Polsce, niezależnie od strefy telefonu czy serwera.
const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];

export const dotDate = (iso, sep = ".") => iso.slice(0, 10).split("-").reverse().join(sep);
export const weekday = (iso) => DAYS[new Date(iso.slice(0, 10) + "T00:00Z").getUTCDay()];
/** "2027-02-06T15:30" + 6 h → "2027-02-06T21:30" */
export const addHours = (iso, hours) => new Date(Date.parse(iso + "Z") + hours * 3600000).toISOString().slice(0, 16);

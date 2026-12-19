import { addHours, dotDate, weekday } from "../../../shared/lib/date.js";

/** Z surowego impreza.json robi gotowe do pokazania dane imprezy. */
export function createEvent(raw) {
  const place = [raw.miejsce, raw.adres].map((s) => s.trim()).filter(Boolean).join(", ");
  const date = `${weekday(raw.start)}, ${dotDate(raw.start)}`, time = raw.start.slice(11), deadline = dotDate(raw.potwierdzDo);
  return {
    host: raw.imie, date, time, deadline,
    stamp: dotDate(raw.start, " · "),
    start: raw.start, end: addHours(raw.start, raw.czasTrwaniaGodz),
    venue: raw.miejsce.trim(), address: raw.adres.trim(), place,
    // własna pinezka z Google Maps ma pierwszeństwo, inaczej szukamy po nazwie i adresie
    mapUrl: raw.mapa?.trim() || (place ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place) : ""),
    placeholders: { imie: raw.imie, data: date, godzina: time, termin: deadline },
  };
}

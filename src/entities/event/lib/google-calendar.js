const stamp = (iso) => iso.replace(/[-:]/g, "") + "00";

/** Link, który otwiera Kalendarz Google z wypełnionym wydarzeniem. Gość klika tylko „Zapisz”. */
export function googleCalendarUrl(event) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `30. urodziny – ${event.host}`,
    dates: `${stamp(event.start)}/${stamp(event.end)}`,
    ctz: "Europe/Warsaw",
  });
  if (event.place) {
    params.set("location", event.place);
    params.set("details", `Mapa: ${event.mapUrl}`);
  }
  return `https://calendar.google.com/calendar/render?${params}`;
}

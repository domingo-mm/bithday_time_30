import { rawEvent, rawTexts } from "@/shared/content";
import { fillTexts } from "@/shared/lib/template.js";
import { createEvent } from "../lib/create-event.js";
import { googleCalendarUrl } from "../lib/google-calendar.js";

export const event = createEvent(rawEvent);
export const calendarUrl = googleCalendarUrl(event);
/** Wszystkie teksty strony z podstawionymi {imie}, {data}, {godzina}, {termin}. */
export const texts = fillTexts(rawTexts, event.placeholders);

import { rawEvent } from "@/shared/content";
import { toMail, toSheet } from "../lib/rsvp.js";

/** Wysyła odpowiedź do arkusza, a gdy go nie ma, mailem przez FormSubmit. Rzuca błąd, gdy się nie uda. */
export async function sendRsvp(answers) {
  const signal = AbortSignal.timeout(30000);
  const request = rawEvent.sheetUrl
    ? fetch(rawEvent.sheetUrl, { method: "POST", body: JSON.stringify(toSheet(answers)), signal }) // text/plain = bez preflight CORS
    : fetch(`https://formsubmit.co/ajax/${rawEvent.email}`, {
        method: "POST", signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(toMail(answers)),
      });
  const data = await (await request).json();
  if (String(data.success) !== "true") throw new Error(data.message);
}

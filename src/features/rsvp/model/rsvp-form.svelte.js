import { refreshCounter } from "@/entities/guest";
import { sendRsvp } from "../api/send-rsvp.js";
import { countPeople, emptyAnswers, isComing, kidsIn, validate } from "../lib/rsvp.js";

export class RsvpForm {
  answers = $state(emptyAnswers());
  errors = $state({});
  /** "editing" | "sending" | "failed" | "sent" */
  status = $state("editing");

  coming = $derived(isComing(this.answers));
  people = $derived(countPeople(this.answers));
  kids = $derived(kidsIn(this.answers));

  clearError = (field) => { delete this.errors[field]; };

  /** Zwraca nazwę pierwszego błędnego pola (żeby ustawić na nim kursor) albo null. */
  async submit(messages) {
    if (this.status === "sending" || this.answers.honey) return null;
    this.errors = validate(this.answers, messages);
    const [firstBad] = Object.keys(this.errors);
    if (firstBad) return firstBad;
    this.status = "sending";
    try {
      await sendRsvp($state.snapshot(this.answers));
      this.status = "sent";
      refreshCounter();
    } catch (error) {
      console.error("Nie wysłano zgłoszenia:", error); // gość widzi prosty komunikat, przyczyna jest w konsoli (F12)
      this.status = "failed";
    }
    return null;
  }

  reset() {
    this.answers = emptyAnswers();
    this.errors = {};
    this.status = "editing";
  }
}

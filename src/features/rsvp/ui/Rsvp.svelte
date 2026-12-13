<script>
  import { tick } from "svelte";
  import { RsvpForm } from "../model/rsvp-form.svelte.js";
  import Form from "./RsvpForm.svelte";
  import Done from "./RsvpDone.svelte";

  /** calendar: przycisk kalendarza podany z widgetu (funkcje nie importują się nawzajem) */
  let { calendar } = $props();
  const form = new RsvpForm();
  async function again() {
    form.reset();
    await tick();
    document.getElementById("rsvp-name")?.focus();
  }
</script>

{#if form.status === "sent"}<Done {form} onagain={again} {calendar} />{:else}<Form {form} />{/if}

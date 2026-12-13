<script>
  import { tick } from "svelte";
  import { texts } from "@/entities/event";
  import { GuestFrame } from "@/entities/guest";
  import { peopleLabel } from "@/shared/lib/plural.js";
  import { Button, Field, Segmented, Stepper } from "@/shared/ui";

  let { form } = $props();
  const t = texts.formularz;
  const yesNo = (yes, no) => [{ value: "tak", label: yes }, { value: "nie", label: no }];
  const sending = $derived(form.status === "sending");

  async function onsubmit(e) {
    e.preventDefault();
    const bad = await form.submit(texts.bledy);
    if (!bad) return;
    await tick();
    document.getElementById(`rsvp-${bad}`)?.focus();
  }
  const describe = (id, hint) => [hint && `${id}-hint`, `${id}-err`].filter(Boolean).join(" ");
</script>

<form novalidate {onsubmit}>
  <input class="honey" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" bind:value={form.answers.honey} />

  <Field id="rsvp-name" label={t.imie} error={form.errors.name}>
    <input id="rsvp-name" autocomplete="name" placeholder={t.imiePrzyklad} required aria-invalid={!!form.errors.name} aria-describedby={describe("rsvp-name")}
      bind:value={form.answers.name} oninput={() => form.clearError("name")} />
  </Field>

  <Field id="rsvp-email" label={t.email} hint={t.emailPodpowiedz} error={form.errors.email}>
    <input id="rsvp-email" type="email" inputmode="email" autocomplete="email" placeholder={t.emailPrzyklad} required aria-invalid={!!form.errors.email} aria-describedby={describe("rsvp-email", true)}
      bind:value={form.answers.email} oninput={() => form.clearError("email")} />
  </Field>

  <Field id="rsvp-coming" label={t.obecnosc} group>
    <Segmented id="rsvp-coming" options={yesNo(t.obecnoscTak, t.obecnoscNie)} bind:value={form.answers.coming} />
  </Field>

  {#if form.coming}
    <Field id="rsvp-partner" label={t.partner} error={form.errors.partner} group>
      <Segmented id="rsvp-partner" options={yesNo(t.partnerTak, t.partnerNie)} bind:value={form.answers.partner} onchange={() => form.clearError("partner")} />
    </Field>
    <Field id="rsvp-kids" label={t.dzieci} error={form.errors.kids} group>
      <Segmented id="rsvp-kids" options={yesNo(t.dzieciTak, t.dzieciNie)} bind:value={form.answers.kids} onchange={() => form.clearError("kids")} />
    </Field>
    {#if form.answers.kids === "tak"}
      <Field id="rsvp-kidsCount" label={t.ileDzieci} error={form.errors.kidsCount}>
        <Stepper id="rsvp-kidsCount" lessLabel="Mniej dzieci" moreLabel="Więcej dzieci" describedby="rsvp-kidsCount-err"
          bind:value={form.answers.kidsCount} oninput={() => form.clearError("kidsCount")} />
      </Field>
    {/if}
    <GuestFrame partner={form.answers.partner === "tak"} kids={form.kids}>
      {#snippet caption()}{t.razem} <b>{peopleLabel(form.people)}</b>{/snippet}
    </GuestFrame>
  {/if}

  <Field id="rsvp-notes" label={t.uwagi} optional={t.opcjonalnie}>
    <textarea id="rsvp-notes" rows="2" maxlength="500" placeholder={t.uwagiPrzyklad} bind:value={form.answers.notes}></textarea>
  </Field>

  <Button type="submit" block disabled={sending}>{sending ? t.wysylam : form.coming ? t.wyslijTak : t.wyslijNie}</Button>
  <div role="alert">{#if form.status === "failed"}<p class="failed">{texts.bledy.wysylka}</p>{/if}</div>
  <p class="privacy">{t.prywatnosc}</p>
</form>

<style>
  form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; }
  .honey { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
  .failed { margin: 0; padding: 12px 14px; font-weight: 600; color: var(--danger); background: #fbe5e1; border: 2px solid var(--danger); border-radius: var(--wobble-s); }
  [role="alert"]:empty { display: none; }
  .privacy { margin: 0; font-size: 14px; color: var(--muted); text-align: center; }
</style>

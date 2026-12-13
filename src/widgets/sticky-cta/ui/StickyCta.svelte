<script>
  import { texts } from "@/entities/event";
  import { Button } from "@/shared/ui";

  /** Pasek na telefonie: od minięcia przycisków u góry do wejścia w formularz. */
  let { after, until } = $props();
  let show = $state(false);

  $effect(() => {
    const update = () => {
      const passed = document.getElementById(after)?.getBoundingClientRect().bottom < 0;
      const reached = document.getElementById(until)?.getBoundingClientRect().top < innerHeight * 0.9;
      show = passed && !reached;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  });
</script>

<div class:show inert={!show}><Button href="#{until}" block>{texts.pasekNaTelefonie}</Button></div>

<style>
  div { position: fixed; z-index: 50; left: 14px; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); transform: translateY(200%); visibility: hidden; transition: transform 0.25s, visibility 0.25s; }
  .show { transform: none; visibility: visible; }
  @media (min-width: 960px) { div { display: none; } }
</style>

<script>
  import { calendarUrl } from "@/entities/event";
  import { Button } from "@/shared/ui";
  let { label, variant = "ghost" } = $props();
</script>

<Button href={calendarUrl} {variant} target="_blank" rel="noopener">{label}</Button>

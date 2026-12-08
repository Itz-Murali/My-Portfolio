<script lang="ts">
  let { to, run }: { to: number; run: boolean } = $props();

  let value = $state(0);

  $effect(() => {
    if (!run) return;
    let frame = 0;
    const begin = performance.now() + 500;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - begin) / 1100));
      value = Math.round(to * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

{value}

<script lang="ts">
  import { untrack } from 'svelte';
  import { mountCodeParticles } from '$lib/three/codeParticles';

  type Props = { shapes: string[]; index: number; active: boolean; dark: boolean; onFail?: () => void };

  let { shapes, index, active, dark, onFail }: Props = $props();

  let host: HTMLDivElement;
  let ready = $state(false);

  const control = untrack(() => ({ index }));

  $effect(() => {
    control.index = index;
  });

  $effect(() => {
    if (!active) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;

    mountCodeParticles(
      host,
      {
        shapes,
        control,
        dark,
        onReady: () => {
          ready = true;
        },
        onFail
      },
      () => cancelled
    ).then((dispose) => {
      if (cancelled) dispose();
      else teardown = dispose;
    });

    return () => {
      cancelled = true;
      ready = false;
      teardown?.();
    };
  });
</script>

<div bind:this={host} class="relative h-full w-full">
  {#if !ready}
    <div aria-hidden="true" class="absolute inset-0 flex items-center justify-center font-code text-xs opacity-50">loading scene</div>
  {/if}
</div>

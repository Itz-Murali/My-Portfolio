<script lang="ts">
  import { untrack } from 'svelte';
  import { near } from '$lib/actions/near';
  import Icon from '$lib/components/ui/Icon.svelte';
  import ModelLoader from '$lib/components/ui/ModelLoader.svelte';
  import type { PhosphorName } from '$lib/icons';
  import { MIN_ZOOM, limitZoom, mountSignalEarth, type EarthState, type Station } from '$lib/three/signalEarth';

  type Props = { stations: Station[]; selected: string; onSelect: (name: string) => void };

  let { stations, selected, onSelect }: Props = $props();

  let host: HTMLDivElement;
  let seen = $state(false);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');

  const earth: EarthState = untrack(() => ({ selected, aim: false, zoom: MIN_ZOOM }));

  $effect(() => {
    if (earth.selected !== selected) {
      earth.aim = true;
      earth.zoom = MIN_ZOOM;
    }
    earth.selected = selected;
  });

  $effect(() => {
    if (!seen) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;

    mountSignalEarth(
      host,
      {
        stations,
        state: earth,
        onSelect,
        onReady: () => {
          status = 'ready';
        }
      },
      () => cancelled
    )
      .then((dispose) => {
        if (cancelled) dispose();
        else teardown = dispose;
      })
      .catch(() => {
        status = 'failed';
      });

    return () => {
      cancelled = true;
      teardown?.();
    };
  });

  const stepZoom = (factor: number) => {
    earth.zoom = limitZoom(earth.zoom * factor);
  };

  const controls: { label: string; icon: PhosphorName; run: () => void }[] = [
    { label: 'Zoom in', icon: 'Plus', run: () => stepZoom(1.3) },
    { label: 'Zoom out', icon: 'Minus', run: () => stepZoom(1 / 1.3) },
    {
      label: 'Reset view',
      icon: 'ArrowCounterClockwise',
      run: () => {
        earth.zoom = MIN_ZOOM;
        earth.aim = true;
      }
    }
  ];
</script>

<div class="relative {status === 'failed' ? 'hidden' : ''}">
  <div bind:this={host} use:near={() => (seen = true)} aria-hidden="true" class="space-sky relative w-full aspect-square rounded-3xl overflow-hidden"></div>
  {#if status === 'loading'}
    <ModelLoader model="3D Earth" />
  {/if}
  {#if status === 'ready'}
    <div class="absolute right-3 top-3 flex flex-col gap-2">
      {#each controls as control (control.label)}
        <button type="button" onclick={control.run} aria-label={control.label} class="w-9 h-9 flex items-center justify-center rounded-full border border-cyan-200/40 bg-black/55 text-cyan-100 active:scale-90 transition-transform">
          <Icon name={control.icon} weight="bold" size={16} />
        </button>
      {/each}
    </div>
  {/if}
</div>

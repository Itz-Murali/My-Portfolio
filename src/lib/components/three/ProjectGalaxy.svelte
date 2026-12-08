<script lang="ts">
  import { untrack } from 'svelte';
  import GalaxyTip from '$lib/components/ui/GalaxyTip.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import ModelLoader from '$lib/components/ui/ModelLoader.svelte';
  import type { Project } from '$lib/data/projects';
  import type { PhosphorName } from '$lib/icons';
  import { limitZoom, mountProjectGalaxy, type GalaxyNote, type GalaxyState } from '$lib/three/projectGalaxy';

  type Props = {
    projects: Project[];
    visible: string[];
    selected: string | null;
    onSelect: (title: string | null) => void;
    onFail: () => void;
  };

  let { projects, visible, selected, onSelect, onFail }: Props = $props();

  let host: HTMLDivElement;
  let ready = $state(false);
  let note = $state<GalaxyNote | null>(null);

  const galaxy: GalaxyState = untrack(() => ({ shown: new Set(visible), picked: selected, zoom: 1 }));

  $effect(() => {
    galaxy.shown = new Set(visible);
  });

  $effect(() => {
    if (galaxy.picked !== selected) galaxy.zoom = 1;
    galaxy.picked = selected;
  });

  $effect(() => {
    let cancelled = false;
    let teardown: (() => void) | undefined;

    mountProjectGalaxy(
      host,
      {
        projects,
        state: galaxy,
        onSelect,
        onNote: (value) => {
          note = value;
        },
        onReady: () => {
          ready = true;
        }
      },
      () => cancelled
    )
      .then((dispose) => {
        if (cancelled) dispose();
        else teardown = dispose;
      })
      .catch(() => onFail());

    return () => {
      cancelled = true;
      teardown?.();
    };
  });

  const stepZoom = (factor: number) => {
    galaxy.zoom = limitZoom(galaxy.zoom * factor);
  };

  const controls: { label: string; icon: PhosphorName; run: () => void }[] = [
    { label: 'Zoom in', icon: 'Plus', run: () => stepZoom(1.35) },
    { label: 'Zoom out', icon: 'Minus', run: () => stepZoom(1 / 1.35) },
    {
      label: 'Reset zoom',
      icon: 'ArrowCounterClockwise',
      run: () => {
        galaxy.zoom = 1;
      }
    }
  ];
</script>

<div class="relative">
  <div bind:this={host} aria-hidden="true" class="deep-space relative w-full aspect-[4/5] sm:aspect-square md:aspect-[16/9] overflow-hidden rounded-3xl"></div>
  {#if !ready}
    <ModelLoader model="3D galaxy" />
  {/if}
  {#if ready}
    <GalaxyTip />
  {/if}
  {#if note}
    {#key note.id}
      <p role="status" class="hole-note pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-200/50 bg-black/70 px-4 py-1.5 font-body text-xs font-bold text-amber-100 shadow-lg shadow-amber-500/30">
        {note.text}
      </p>
    {/key}
  {/if}
  {#if ready}
    <div class="absolute right-3 top-3 flex flex-col gap-2">
      {#each controls as control (control.label)}
        <button type="button" onclick={control.run} aria-label={control.label} class="w-9 h-9 flex items-center justify-center rounded-full border border-white/25 bg-black/55 text-white active:scale-90 transition-transform">
          <Icon name={control.icon} weight="bold" size={16} />
        </button>
      {/each}
    </div>
  {/if}
</div>

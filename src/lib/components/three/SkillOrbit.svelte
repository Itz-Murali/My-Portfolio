<script lang="ts">
  import { untrack } from 'svelte';
  import { near } from '$lib/actions/near';
  import ModelLoader from '$lib/components/ui/ModelLoader.svelte';
  import { mountSkillOrbit, type OrbitControl, type OrbitSkill } from '$lib/three/skillOrbit';

  type Props = {
    skills: OrbitSkill[];
    selected: string;
    paused: boolean;
    onSelect: (name: string, x: number, y: number) => void;
  };

  let { skills, selected, paused, onSelect }: Props = $props();

  let host: HTMLDivElement;
  let seen = $state(false);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let epoch = $state(0);

  const control: OrbitControl = untrack(() => ({ selected, paused, focus: false }));

  $effect(() => {
    control.paused = paused;
  });

  $effect(() => {
    if (control.selected !== selected) control.focus = true;
    control.selected = selected;
  });

  $effect(() => {
    if (!seen) return;
    void epoch;
    let cancelled = false;
    let teardown: (() => void) | undefined;

    mountSkillOrbit(
      host,
      {
        skills,
        control,
        onSelect,
        onContextLost: () => {
          epoch += 1;
        },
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
</script>

<div class="relative {status === 'failed' ? 'hidden' : ''}">
  <div bind:this={host} use:near={() => (seen = true)} aria-hidden="true" class="space-sky relative w-full aspect-square rounded-3xl overflow-hidden"></div>
  {#if status === 'loading'}
    <ModelLoader model="3D black hole" />
  {/if}
</div>

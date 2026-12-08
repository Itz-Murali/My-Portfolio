<script lang="ts">
  import type { TrackPlayer } from '$lib/audio/trackPlayer';
  import { runMoodVisualizer, type Look } from '$lib/utils/moodVisualizer';

  type Props = { engine: TrackPlayer | null; look: Look; active: boolean; photo: string };

  let { engine, look, active, photo }: Props = $props();

  let canvas: HTMLCanvasElement;

  $effect(() => {
    if (!active) return;
    return runMoodVisualizer(canvas, { getLook: () => look, getEngine: () => engine, photo });
  });
</script>

<canvas bind:this={canvas} aria-hidden="true" class="block aspect-square w-full"></canvas>

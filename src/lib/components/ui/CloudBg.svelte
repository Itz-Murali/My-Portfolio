<script lang="ts">
  const puffs = [
    { fill: '#cdb9ff', opacity: 0.45, d: [[6, 46, 40], [48, 52, 27], [80, 68, 21], [104, 79, 13]] },
    { fill: '#fbcfe8', opacity: 0.7, d: [[0, 72, 36], [38, 68, 25], [66, 82, 19], [90, 90, 11]] },
    { fill: '#ffffff', opacity: 0.95, d: [[-4, 94, 30], [28, 87, 22], [52, 98, 17], [72, 103, 10]] }
  ];
</script>

{#snippet cloud(position: string)}
  <div class="absolute w-[42%] max-w-[300px] {position}">
    <svg viewBox="0 0 150 130" class="w-full h-auto overflow-visible">
      {#each puffs as layer, i (layer.fill)}
        <g class="cloud-drift" style="animation-delay: {i * -2.3}s">
          <g fill={layer.fill} opacity={layer.opacity}>
            {#each layer.d as [cx, cy, r] (cx)}
              <circle {cx} {cy} {r} />
            {/each}
          </g>
        </g>
      {/each}
      <path d="M14 58c8-14 28-12 28 2 0 9-13 11-14 2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" />
      <g fill="#a78bfa">
        <path class="twinkle" d="M104 36l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" />
        <path class="twinkle" style="animation-delay: -1.4s" d="M126 70l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
      </g>
    </svg>
  </div>
{/snippet}

<div aria-hidden="true" class="clouds pointer-events-none absolute left-1/2 -translate-x-1/2 w-screen -top-10 h-56 -z-10 overflow-hidden">
  {@render cloud('left-0 top-0')}
  {@render cloud('right-0 top-6 -scale-x-100')}
</div>

<script lang="ts">
  let { count = 34 }: { count?: number } = $props();
</script>

{#each { length: count } as _, i}
  {@const size = 1 + (i % 3) * 0.5}
  <span
    aria-hidden="true"
    class="fall-star -z-10 hidden dark:block"
    style="left: {(i * 41 + 3) % 98}%; width: {size}px; height: {size}px; animation-duration: {7 + (i % 5) * 1.4}s, {1.2 + (i % 4) * 0.4}s; animation-delay: {-(i * 0.83)}s, {-(i % 5) * 0.3}s"
  ></span>
{/each}

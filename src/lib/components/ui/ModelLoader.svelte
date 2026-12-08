<script lang="ts">
  let { model }: { model: string } = $props();
</script>

<div role="status" class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-6 text-center pointer-events-none">
  <span aria-hidden="true" class="loader-orbit relative block w-20 h-20 rounded-full"></span>
  <p class="font-body font-bold text-sm text-white">Please wait, the website is loading the {model}.</p>
  <p class="font-body text-xs text-violet-200">Loading time depends on your network speed.</p>
</div>

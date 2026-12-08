<div role="status" aria-label="Loading projects" class="max-w-6xl mx-auto p-4 space-y-4">
  <div class="skeleton h-64 rounded-3xl"></div>
  <div class="skeleton h-12 rounded-2xl"></div>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
    {#each { length: 6 } as _}
      <div class="skeleton h-40 rounded-2xl"></div>
    {/each}
  </div>
</div>

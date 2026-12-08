<script lang="ts">
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import { navigating, page } from '$app/state';
  import SiteHead from '$lib/components/layout/SiteHead.svelte';
  import ThemeToggle from '$lib/components/layout/ThemeToggle.svelte';
  import ProjectsSkeleton from '$lib/components/ui/ProjectsSkeleton.svelte';
  import { siteTheme } from '$lib/state/theme.svelte';
  import { installImageFallback } from '$lib/utils/imageFallback';

  let { children }: { children: Snippet } = $props();

  const loadingProjects = $derived(navigating.to?.url.pathname === '/projects');

  onMount(() => {
    const stopFallback = installImageFallback();
    const stopTheme = siteTheme.watch();
    return () => {
      stopFallback();
      stopTheme();
    };
  });
</script>

<SiteHead />
<ThemeToggle />

{#key page.url.pathname}
  <div class="page-enter">
    {#if loadingProjects}
      <ProjectsSkeleton />
    {:else}
      {@render children()}
    {/if}
  </div>
{/key}

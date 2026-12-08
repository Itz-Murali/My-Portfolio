<script lang="ts">
  import { page } from '$app/state';
  import AnimatedBackground from '$lib/components/layout/AnimatedBackground.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { SITE_NAME } from '$lib/config/site';

  const notFound = $derived(page.status === 404);
</script>

<svelte:head>
  <title>{notFound ? '404 - Page Not Found' : 'Something Went Wrong'} | {SITE_NAME}</title>
  <meta name="description" content="The page you're looking for doesn't exist." />
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<AnimatedBackground />

<main class="relative z-10 min-h-screen flex items-center justify-center px-4">
  <div class="max-w-xl w-full text-center">
    <div class="colorful-card p-8 sm:p-12 backdrop-blur-md">
      <div class="flex justify-center mb-6">
        <div class="relative">
          <div class="absolute inset-0 blur-3xl bg-primary/40 rounded-full animate-pulse"></div>
          <Icon name="Ghost" class="relative w-24 h-24 sm:w-32 sm:h-32 text-primary" />
        </div>
      </div>

      <h1 class="text-7xl sm:text-9xl font-display font-bold text-gradient mb-2">{page.status}</h1>
      <div class="w-24 h-1 mx-auto bg-gradient-to-r from-primary via-secondary to-coral rounded-full mb-6"></div>

      <h2 class="text-2xl sm:text-3xl font-display text-foreground mb-3">{notFound ? 'Lost in the Void' : 'Something Went Wrong'}</h2>
      <p class="text-muted-foreground font-body mb-8 max-w-md mx-auto">
        {notFound
          ? "The page you're looking for has drifted into the unknown. Let's get you back to familiar territory."
          : (page.error?.message ?? 'An unexpected error occurred.')}
      </p>

      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href="/"
          class="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-display hover:scale-105 transition-transform duration-300 shadow-lg"
        >
          <Icon name="House" size={18} />
          Back to Home
        </a>
        <a
          href="/projects"
          class="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-secondary/20 border border-secondary/40 text-secondary font-display hover:bg-secondary hover:text-secondary-foreground transition-all duration-300"
        >
          <Icon name="ArrowLeft" size={18} class="transition-transform group-hover:-translate-x-1" />
          View Projects
        </a>
      </div>
    </div>
  </div>
</main>

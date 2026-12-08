<script lang="ts">
  import { reveal } from '$lib/actions/reveal';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import ProjectDeck from '$lib/components/ui/ProjectDeck.svelte';
  import { featuredProjects } from '$lib/data/projects';
</script>

<section use:reveal={0.15} class="py-16 px-4 md:px-8 max-w-6xl mx-auto scroll-reveal">
  <div class="relative isolate text-center mb-10 pt-2">
    <CloudBg />
    <h2 class="text-4xl md:text-5xl font-elegant italic font-bold text-gradient mb-4">My Projects</h2>
    <div class="w-24 h-1 mx-auto bg-gradient-to-r from-primary to-secondary rounded-full"></div>
  </div>

  <div class="mb-10">
    <ProjectDeck projects={featuredProjects} />
  </div>

  <div class="flex justify-center">
    <a
      href="/projects"
      class="group inline-flex items-center gap-3 px-8 py-4 font-display bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-full hover:scale-105 transition-transform duration-300 shadow-lg"
    >
      <span class="text-lg">Explore All Projects</span>
      <Icon name="ArrowRight" size={20} class="transition-transform group-hover:translate-x-1" />
    </a>
  </div>
</section>

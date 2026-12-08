<script lang="ts">
  import AnimatedBackground from '$lib/components/layout/AnimatedBackground.svelte';
  import Seo from '$lib/components/layout/Seo.svelte';
  import AboutSection from '$lib/components/sections/AboutSection.svelte';
  import BeyondSection from '$lib/components/sections/BeyondSection.svelte';
  import ContactSection from '$lib/components/sections/ContactSection.svelte';
  import Footer from '$lib/components/sections/Footer.svelte';
  import GitHubStats from '$lib/components/sections/GitHubStats.svelte';
  import ProfileSection from '$lib/components/sections/ProfileSection.svelte';
  import ProjectsSection from '$lib/components/sections/ProjectsSection.svelte';
  import SkillsSection from '$lib/components/sections/SkillsSection.svelte';
</script>

<Seo path="/" />

<AnimatedBackground />
<main class="relative z-10">
  <ProfileSection />
  <AboutSection />
  <BeyondSection />
  <SkillsSection />
  <ProjectsSection />
  <GitHubStats />
  <ContactSection />
  <Footer />
</main>

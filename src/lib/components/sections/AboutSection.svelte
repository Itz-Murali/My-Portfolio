<script lang="ts">
  import { reveal } from '$lib/actions/reveal';
  import { aboutTags } from '$lib/data/hobbies';
</script>

<section use:reveal={0.1} class="py-14 md:py-20 px-4 md:px-8 max-w-4xl mx-auto scroll-reveal">
  <div class="flex items-center justify-center gap-3 mb-6 md:mb-10">
    <span class="h-0.5 w-10 md:w-20 rounded-full bg-gradient-to-r from-transparent to-primary"></span>
    <h2 class="text-3xl md:text-5xl font-elegant italic font-bold text-gradient whitespace-nowrap">About Me</h2>
    <span class="h-0.5 w-10 md:w-20 rounded-full bg-gradient-to-l from-transparent to-secondary"></span>
  </div>

  <div class="rounded-3xl border border-edge bg-gradient-to-br from-surface via-surface to-tint-strong p-5 md:p-10 shadow-xl shadow-primary/10">
    <p class="font-body font-bold text-lg md:text-2xl text-foreground mb-4">Hi, glad you stopped by!</p>

    <div class="flow-root space-y-4 font-body text-[15px] md:text-lg text-foreground/80">
      <img
        src="/about-boy.webp"
        alt="Anime boy resting his cheek on his hand"
        class="about-art float-right ml-2 -mr-3 md:-mr-4 md:ml-6 w-[clamp(130px,40vw,300px)] h-auto"
        loading="lazy"
      />

      <p>
        I'm <span class="text-primary font-bold font-elegant text-xl italic">Murali</span>, a 19-year-old student from
        <span class="text-secondary font-semibold">Karnataka, India</span>. I love building for the web, from a rough idea
        at midnight to a live link I can share.
      </p>
      <p>
        I enjoy making <span class="font-semibold text-primary">Stunning Websites & APIs</span> and 3D experiments. Every project is my way of exploring
        this digital world and figuring out how things work under the hood.
      </p>
      <p>
        Most of the time I work with <span class="font-semibold text-primary">TypeScript</span>,
        <span class="font-semibold text-secondary">JavaScript</span>,
        <span class="font-semibold text-primary">Ruby</span> and
        <span class="font-semibold text-secondary">Rust</span>.
      </p>
      <p>
        Lately I'm curious about <span class="font-semibold text-primary">AI</span> and <span class="font-semibold text-secondary">Machine Learning</span>: how models learn, how language models
        understand us, and how to put them to work in my own apps and bots.
      </p>
      <p>
        Away from the editor, I'm a big <span class="text-secondary font-semibold">Pokémon</span> fan. Like any good trainer,
        I'm still levelling up.
      </p>
    </div>

    <p class="font-script text-xl md:text-2xl text-muted-foreground border-l-4 border-primary/30 pl-4 mt-5">
      "Build it, break it, learn it, then build it better."
    </p>

    <ul class="flex flex-wrap gap-2 mt-5">
      {#each aboutTags as tag (tag.label)}
        <li class="px-3 py-1.5 rounded-lg text-xs md:text-sm font-body font-semibold text-foreground/75 {tag.style}">{tag.label}</li>
      {/each}
    </ul>
  </div>
</section>

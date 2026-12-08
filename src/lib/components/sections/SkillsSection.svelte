<script lang="ts">
  import { reveal } from '$lib/actions/reveal';
  import SkillOrbit from '$lib/components/three/SkillOrbit.svelte';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import SkillSheet from '$lib/components/ui/SkillSheet.svelte';
  import { skills } from '$lib/data/skills';

  let selected = $state('React');
  let sheet = $state<{ name: string; x: number; y: number } | null>(null);

  const skill = $derived(skills.find((item) => item.name === sheet?.name));

  const open = (name: string, x: number, y: number) => {
    selected = name;
    sheet = { name, x, y };
  };

  const closeSheet = () => {
    sheet = null;
  };
</script>

<section use:reveal={0.1} class="scroll-reveal">
  <div class="relative isolate pt-8 pb-14">
    <CloudBg />
    <div class="max-w-5xl mx-auto px-4 md:px-8">
      <div class="flex items-center justify-center gap-3 mb-3">
        <Icon name="Code" weight="bold" class="w-8 h-8 text-primary" />
        <h2 class="text-3xl md:text-5xl font-elegant italic font-bold text-gradient">My Skills</h2>
      </div>
      <p class="max-w-xs md:max-w-lg mx-auto text-center font-body text-[15px] md:text-lg text-foreground/80 mb-6">
        I'm constantly learning and working with various technologies. Here are some of my skills:
      </p>

      <div class="max-w-xl md:max-w-none mx-auto md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-5 rounded-[28px] border-2 border-edge bg-gradient-to-b from-surface/80 to-tint-strong/80 p-3 shadow-xl shadow-primary/20">
        <div class="mb-3 md:mb-0">
          <SkillOrbit {skills} {selected} paused={sheet !== null} onSelect={open} />
        </div>
        <ul class="flex flex-wrap justify-center gap-1.5 md:grid md:grid-cols-2 md:gap-2.5">
          {#each skills as item (item.name)}
            <li>
              <button
                type="button"
                onclick={(event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  open(item.name, box.left + box.width / 2, box.top + box.height / 2);
                }}
                aria-haspopup="dialog"
                class="flex items-center gap-1.5 md:w-full md:gap-2.5 md:px-4 md:py-2.5 md:text-sm md:shadow-sm md:hover:-translate-y-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-body font-bold transition-colors {selected === item.name ? 'bg-primary text-white' : 'bg-surface text-foreground/80'}"
              >
                <img src={item.icon} alt="" class="w-4 h-4 rounded-sm bg-white" loading="lazy" />
                {item.name}
              </button>
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </div>
  {#if skill && sheet}
    <SkillSheet {skill} x={sheet.x} y={sheet.y} onClosed={closeSheet} />
  {/if}
</section>

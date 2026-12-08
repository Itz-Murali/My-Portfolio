<script lang="ts">
  import CodeParticles from '$lib/components/three/CodeParticles.svelte';
  import CountUp from '$lib/components/ui/CountUp.svelte';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { GITHUB_URL } from '$lib/config/links';
  import { allProjects } from '$lib/data/projects';
  import { siteTheme } from '$lib/state/theme.svelte';
  import type { Origin } from '$lib/state/modal.svelte';

  type Props = { open: boolean; origin: Origin; onClose: () => void };

  let { open, origin, onClose }: Props = $props();

  const shapes = ['MURALI', '{ }', '</>', '=>', '01'];
  const shapeNames = ['Name', 'Braces', 'Tag', 'Arrow', 'Binary'];

  const tagCounts = (() => {
    const counts = new Map<string, number>();
    allProjects.forEach((project) => project.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  })();

  const topCount = tagCounts[0]?.[1] ?? 1;
  const frontEnd = allProjects.filter((project) => project.tags.some((tag) => ['HTML', 'CSS', 'JavaScript'].includes(tag))).length;
  const stats: [string, number][] = [
    ['projects', allProjects.length],
    ['in TypeScript', tagCounts.find(([tag]) => tag === 'TypeScript')?.[1] ?? 0],
    ['front-end', frontEnd]
  ];

  const look = {
    night: {
      sheet: 'ov-coding', grid: 'rgb(34 211 238 / .08)', title: 'text-white', sub: 'text-cyan-100/70', box: 'border-cyan-300/15 bg-black/30',
      hint: 'text-cyan-200/50', chipOn: 'border-cyan-300 bg-cyan-300/15 text-cyan-100', chipOff: 'border-white/10 text-white/55', rule: 'border-cyan-300/15',
      num: 'text-white', label: 'text-cyan-200/60', tag: 'text-cyan-50/85', count: 'text-cyan-300/80', track: 'bg-white/10', fill: 'bg-cyan-300',
      primary: 'bg-cyan-300 text-slate-950', secondary: 'border-cyan-300/40 text-cyan-100'
    },
    day: {
      sheet: 'ov-coding-day', grid: 'rgb(14 116 144 / .09)', title: 'text-slate-900', sub: 'text-slate-600', box: 'border-sky-300/50 bg-white/60',
      hint: 'text-slate-500', chipOn: 'border-sky-600 bg-sky-600/10 text-sky-800', chipOff: 'border-slate-300 text-slate-500', rule: 'border-slate-300/70',
      num: 'text-slate-900', label: 'text-slate-500', tag: 'text-slate-700', count: 'text-sky-700', track: 'bg-slate-300/70', fill: 'bg-sky-600',
      primary: 'bg-slate-900 text-white', secondary: 'border-slate-400 text-slate-800'
    }
  };

  const t = $derived(siteTheme.dark ? look.night : look.day);
  const dark = $derived(siteTheme.dark);

  let shape = $state(0);
  let failed = $state(false);
</script>

<Modal {open} {origin} {onClose} label="Coding" panelClass={t.sheet} width="26rem">
  {#snippet backdrop()}
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 opacity-60"
      style="background-image: linear-gradient({t.grid} 1px, transparent 1px), linear-gradient(90deg, {t.grid} 1px, transparent 1px); background-size: 28px 28px; mask-image: linear-gradient(to bottom, #000, transparent 70%); -webkit-mask-image: linear-gradient(to bottom, #000, transparent 70%)"
    ></div>
  {/snippet}

  <h2 style="--d: 0" class="ov-item pr-10 font-body text-3xl font-extrabold tracking-tight {t.title}">Coding</h2>
  <p style="--d: 1" class="ov-item mt-1 font-body text-[13px] leading-snug {t.sub}">
    Websites, APIs and Telegram bots. I'm not a professional coder, I just like building things.
  </p>

  <div
    style="--d: 2"
    role="presentation"
    onclick={() => (shape = (shape + 1) % shapes.length)}
    class="ov-item relative mt-4 h-44 cursor-pointer overflow-hidden rounded-2xl border {t.box}"
  >
    {#if failed}
      <div class="flex h-full items-center justify-center font-code text-5xl font-bold {t.title}">{shapes[shape]}</div>
    {:else}
      <CodeParticles {shapes} index={shape} active={open} {dark} onFail={() => (failed = true)} />
    {/if}
    <p class="pointer-events-none absolute bottom-2 left-3 font-code text-[10px] uppercase tracking-widest {t.hint}">drag through it · tap to morph</p>
  </div>

  <div style="--d: 3" class="ov-item mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Particle shape">
    {#each shapes as item, i (item)}
      <button type="button" onclick={() => (shape = i)} aria-pressed={i === shape} class="rounded-md border px-2.5 py-1 font-code text-[11px] transition-colors {i === shape ? t.chipOn : t.chipOff}">
        {shapeNames[i]}
      </button>
    {/each}
  </div>

  <dl style="--d: 4" class="ov-item mt-5 grid grid-cols-3 gap-2 border-y py-3 {t.rule}">
    {#each stats as [label, count] (label)}
      <div>
        <dd class="font-body text-2xl font-extrabold {t.num}"><CountUp to={count} run={open} /></dd>
        <dt class="font-code text-[10px] uppercase tracking-wider {t.label}">{label}</dt>
      </div>
    {/each}
  </dl>

  <ul style="--d: 5" class="ov-item mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
    {#each tagCounts as [tag, count] (tag)}
      <li>
        <div class="flex justify-between font-code text-[11px] {t.tag}"><span>{tag}</span><span class={t.count}>{count}</span></div>
        <div class="mt-1 h-px w-full {t.track}">
          <div
            class="h-px origin-left transition-transform duration-1000 ease-out {t.fill}"
            style="width: {(count / topCount) * 100}%; transform: {open ? 'scaleX(1)' : 'scaleX(0)'}; transition-delay: 600ms"
          ></div>
        </div>
      </li>
    {/each}
  </ul>

  <div style="--d: 6" class="ov-item mt-5 flex gap-2">
    <a href="/projects" class="press flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-body text-[13px] font-bold {t.primary}">
      Browse projects <Glyph name="arrow" size={14} />
    </a>
    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="press flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 font-body text-[13px] font-bold {t.secondary}">
      <Icon name="GithubLogo" size={16} /> GitHub
    </a>
  </div>
</Modal>

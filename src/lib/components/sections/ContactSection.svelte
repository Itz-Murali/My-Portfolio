<script lang="ts">
  import { onMount } from 'svelte';
  import { reveal } from '$lib/actions/reveal';
  import SignalEarth from '$lib/components/three/SignalEarth.svelte';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { contacts } from '$lib/data/contacts';

  const indiaTime = () =>
    new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date());

  let selected = $state('Telegram');
  let time = $state('');

  const contact = $derived(contacts.find((item) => item.name === selected) ?? contacts[0]);

  const select = (name: string) => {
    selected = name;
  };

  onMount(() => {
    time = indiaTime();
    const timer = setInterval(() => (time = indiaTime()), 15_000);
    return () => clearInterval(timer);
  });
</script>

<section use:reveal={0.15} class="py-16 px-4 max-w-5xl mx-auto scroll-reveal">
  <div class="relative isolate text-center mb-8 pt-2">
    <CloudBg />
    <h2 class="text-3xl md:text-5xl font-elegant italic font-bold text-gradient">Contact Me</h2>
  </div>

  <div class="max-w-xl md:max-w-none mx-auto md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-5 rounded-[28px] border-2 border-edge bg-gradient-to-b from-surface/85 to-tint-strong/85 p-3 shadow-xl shadow-primary/20">
    <div class="relative">
      <SignalEarth stations={contacts} {selected} onSelect={select} />
      <p class="absolute left-3 bottom-3 pointer-events-none rounded-full bg-black/60 px-3 py-1 font-code text-[11px] text-amber-200">
        Bengaluru, Karnataka · 12.97°N 77.59°E · {time}
      </p>
    </div>

    <div class="mt-3 md:mt-0">
      <ul class="grid grid-cols-5 gap-2">
        {#each contacts as item (item.name)}
          <li>
            <button
              type="button"
              onclick={() => select(item.name)}
              aria-label={item.name}
              aria-pressed={selected === item.name}
              class="w-full aspect-square flex items-center justify-center rounded-2xl transition-all {selected === item.name ? 'text-white -translate-y-1 shadow-lg' : 'bg-surface shadow-sm'}"
              style={selected === item.name ? `background: ${item.color}` : `color: ${item.color}`}
            >
              <Icon name={item.icon} weight="duotone" size={28} />
            </button>
          </li>
        {/each}
      </ul>

      {#key contact.name}
        <div aria-live="polite" class="rise mt-3 rounded-3xl bg-surface p-4 text-center shadow-md shadow-primary/15">
          <p class="font-elegant italic font-bold text-2xl text-primary">{contact.name}</p>
          <p class="font-code text-xs text-muted-foreground break-all">{contact.handle}</p>
          <a
            href={contact.url}
            target={contact.url.startsWith('mailto:') ? undefined : '_blank'}
            rel="noopener noreferrer"
            class="shine relative overflow-hidden mt-3 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary py-3 font-body font-bold text-sm text-white"
          >
            <Icon name="PaperPlaneTilt" weight="fill" size={18} /> Send a signal
          </a>
        </div>
      {/key}
    </div>
  </div>
</section>

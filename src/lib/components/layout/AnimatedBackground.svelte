<script lang="ts">
  let scrollY = $state(0);
</script>

<svelte:window bind:scrollY />

<div class="fixed inset-0 -z-10 overflow-hidden">
  <div
    class="absolute inset-0"
    style="background:
      radial-gradient(ellipse at 0% 0%, hsl(340 70% 85% / 0.4) 0%, transparent 50%),
      radial-gradient(ellipse at 100% 0%, hsl(200 80% 85% / 0.4) 0%, transparent 50%),
      radial-gradient(ellipse at 50% 100%, hsl(45 80% 90% / 0.5) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 50%, hsl(280 60% 90% / 0.3) 0%, transparent 40%),
      linear-gradient(180deg, hsl(45 30% 98%) 0%, hsl(200 20% 96%) 100%)"
  ></div>

  <div
    class="absolute w-[500px] h-[500px] rounded-full opacity-40 blur-3xl"
    style="background: radial-gradient(circle, hsl(330 80% 80%), transparent 70%); top: -10%; left: -5%; transform: translateY({scrollY * 0.05}px); animation: float 20s ease-in-out infinite"
  ></div>
  <div
    class="absolute w-[400px] h-[400px] rounded-full opacity-30 blur-3xl"
    style="background: radial-gradient(circle, hsl(180 70% 75%), transparent 70%); top: 30%; right: -10%; transform: translateY({scrollY * 0.08}px); animation: float 25s ease-in-out infinite reverse"
  ></div>
  <div
    class="absolute w-[350px] h-[350px] rounded-full opacity-35 blur-3xl"
    style="background: radial-gradient(circle, hsl(45 90% 80%), transparent 70%); bottom: 10%; left: 20%; transform: translateY({scrollY * -0.06}px); animation: float 18s ease-in-out infinite"
  ></div>
  <div
    class="absolute w-[300px] h-[300px] rounded-full opacity-25 blur-3xl"
    style="background: radial-gradient(circle, hsl(280 70% 85%), transparent 70%); top: 60%; right: 25%; transform: translateY({scrollY * -0.04}px); animation: float 22s ease-in-out infinite reverse"
  ></div>
  <div class="night-backdrop absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-1000"></div>
</div>

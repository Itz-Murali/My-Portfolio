import type { IconName } from '$lib/icons';

type TechIcon = { icon: IconName; color: string };

const TAG_NAMES: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  js: 'JavaScript',
  html: 'HTML',
  css: 'CSS',
  ai: 'AI'
};

const TECH_ICONS: Record<string, TechIcon> = {
  vue: { icon: 'Vuedotjs', color: '#42B883' },
  vite: { icon: 'Vite', color: '#646CFF' },
  'three js': { icon: 'Threedotjs', color: 'hsl(var(--ink))' },
  typescript: { icon: 'Typescript', color: '#3178C6' },
  javascript: { icon: 'Javascript', color: '#d4a900' },
  html: { icon: 'Html5', color: '#E34F26' },
  css: { icon: 'Css', color: '#1572B6' },
  js: { icon: 'Javascript', color: '#d4a900' },
  react: { icon: 'React', color: '#61DAFB' },
  vercel: { icon: 'Vercel', color: 'hsl(var(--ink))' },
  tailwindcss: { icon: 'Tailwindcss', color: '#06B6D4' },
  svelte: { icon: 'Svelte', color: '#FF3E00' },
  cloudflare: { icon: 'Cloudflare', color: '#F38020' },
  'next.js': { icon: 'Nextdotjs', color: 'hsl(var(--ink))' },
  github: { icon: 'Github', color: 'hsl(var(--ink))' },
  'github api': { icon: 'Github', color: 'hsl(var(--ink))' },
  supabase: { icon: 'Supabase', color: '#3FCF8E' },
  'youtube api': { icon: 'Youtube', color: '#FF0000' },
  sql: { icon: 'Database', color: '#4479A1' },
  api: { icon: 'WebhooksLogo', color: '#a3a3a3' },
  ai: { icon: 'Sparkle', color: '#f0abfc' },
  reader: { icon: 'BookOpen', color: '#a3a3a3' },
  'data viz': { icon: 'ChartBar', color: '#a3a3a3' },
  ui: { icon: 'Palette', color: '#a3a3a3' },
  'lucide icons': { icon: 'Palette', color: '#a3a3a3' },
  'anya apis': { icon: 'HardDrives', color: '#a3a3a3' },
  saavnxapi: { icon: 'MusicNotes', color: '#1ED760' }
};

export const tagName = (tag: string) => TAG_NAMES[tag.toLowerCase()] ?? tag;

export const getTechIcon = (tag: string): TechIcon =>
  TECH_ICONS[tag.trim().toLowerCase()] ?? { icon: 'Code', color: '#a3a3a3' };

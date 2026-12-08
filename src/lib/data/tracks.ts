import type { Look } from '$lib/utils/moodVisualizer';

export type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  bg: [string, string, string];
  look: Look;
};

export const tracks: Track[] = [
  {
    id: 'yours',
    title: 'I Wanna Be Yours',
    artist: 'Arctic Monkeys',
    src: '/music/i-wanna-be-yours.mp3',
    bg: ['#0c0c10', '#3a1020', '#e11d48'],
    look: { id: 'yours', colors: ['#9f1239', '#f43f5e', '#fecdd3'], bars: 72, inner: 0.46, amp: 0.85, thick: 2.8, spin: 0.1, ripples: 0.5, dust: 0.3, drift: 0.2 }
  },
  {
    id: 'cheri',
    title: 'Cheri Cheri Lady',
    artist: 'Modern Talking',
    src: '/music/cheri-cheri-lady.mp3',
    bg: ['#16072e', '#7a1fa2', '#22d3ee'],
    look: { id: 'cheri', colors: ['#a21caf', '#f472b6', '#67e8f9'], bars: 96, inner: 0.42, amp: 1, thick: 2.6, spin: 0.45, ripples: 0, dust: 0.9, drift: 0.1 }
  },
  {
    id: 'nwantiti',
    title: 'love nwantiti',
    artist: 'CKay · North African Remix',
    src: '/music/love-nwantiti.mp3',
    bg: ['#2a1204', '#b4531a', '#fbbf24'],
    look: { id: 'nwantiti', colors: ['#c2410c', '#f59e0b', '#fde68a'], bars: 56, inner: 0.47, amp: 0.8, thick: 3.6, spin: 0.2, ripples: 0.4, dust: 0.6, drift: 0.4 }
  },
  {
    id: 'golden',
    title: 'Golden Brown',
    artist: 'The Stranglers · slowed',
    src: '/music/golden-brown.mp3',
    bg: ['#1a1209', '#6b4a1e', '#d4a24c'],
    look: { id: 'golden', colors: ['#92400e', '#d4a24c', '#fef3c7'], bars: 44, inner: 0.5, amp: 0.6, thick: 4.4, spin: 0.05, ripples: 0.9, dust: 0.3, drift: 0.5 }
  }
];

export type Photo = { src: string; alt: string; pos?: string };

export const eeveePhotos: Photo[] = [1, 2, 3, 4, 5].map((n) => ({ src: `/fan/eevee-${n}.webp`, alt: `Eevee picture ${n}` }));

export const actorPhotos: Photo[] = [1, 2, 3].map((n) => ({
  src: `/fan/vishnuvardhan-${n}.webp`,
  alt: `Dr. Vishnuvardhan portrait ${n}`
}));

export const aboutTags = [
  { label: '#CleanCodeEnthusiast', style: 'bg-sky/15' },
  { label: '#AlwaysLearning', style: 'bg-coral/15' },
  { label: '#OpenSourceLover', style: 'bg-rose/15' },
  { label: '#CoffeePowered', style: 'bg-peach/20' },
  { label: '#DetailOriented', style: 'bg-lavender/20' },
  { label: '#Fast&Efficient', style: 'bg-mint/20' }
];

export const sleepChannels = [
  { id: 'rain', label: 'Rain', a: '#38bdf8', b: '#6366f1' },
  { id: 'wind', label: 'Wind', a: '#94a3b8', b: '#c4b5fd' },
  { id: 'crickets', label: 'Crickets', a: '#a3e635', b: '#fde047' }
] as const;

export const sleepTimers = [0, 15, 30, 60];

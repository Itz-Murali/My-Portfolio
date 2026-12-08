export const eeveeFacts: [string, string][] = [
  ['Format', 'Storybook website'],
  ['Chapters', '6 and an epilogue'],
  ['Extras', 'Evolution book, Euvee page'],
  ['Sound', 'Lofi background music'],
  ['Built with', 'HTML, CSS, vanilla JS'],
  ['Hosted on', 'Vercel']
];

export type Evolution = { id: string; name: string; type: string; how: string; color: string };

export const evolutions: Evolution[] = [
  { id: 'eevee', name: 'Eevee', type: 'Normal', how: 'The Evolution Pokémon', color: '#c98a4b' },
  { id: 'vaporeon', name: 'Vaporeon', type: 'Water', how: 'Water Stone', color: '#38bdf8' },
  { id: 'jolteon', name: 'Jolteon', type: 'Electric', how: 'Thunder Stone', color: '#eab308' },
  { id: 'flareon', name: 'Flareon', type: 'Fire', how: 'Fire Stone', color: '#fb923c' },
  { id: 'espeon', name: 'Espeon', type: 'Psychic', how: 'High friendship by day', color: '#c084fc' },
  { id: 'umbreon', name: 'Umbreon', type: 'Dark', how: 'High friendship at night', color: '#6366f1' },
  { id: 'leafeon', name: 'Leafeon', type: 'Grass', how: 'Leaf Stone', color: '#4ade80' },
  { id: 'glaceon', name: 'Glaceon', type: 'Ice', how: 'Ice Stone', color: '#22d3ee' },
  { id: 'sylveon', name: 'Sylveon', type: 'Fairy', how: 'Affection and a Fairy move', color: '#f472b6' }
];

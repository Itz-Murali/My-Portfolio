export const VISHNU_SITE = 'https://dr-vishnuvardhan.vercel.app';

export type Film = { title: string; year: number; genre: string; img: string; role?: string; note: string };

export const films: Film[] = [
  { title: 'Naagarahaavu', year: 1972, genre: 'Drama', img: 'nagarahavu', role: 'Ramachari', note: 'Directed by Puttanna Kanagal. The film that brought him widespread recognition.' },
  { title: 'Gandhada Gudi', year: 1973, genre: 'Adventure', img: 'gandhada-gudi', note: 'An early-career adventure film.' },
  { title: 'Bandhana', year: 1984, genre: 'Romantic drama', img: 'bandhana', note: 'One of his most celebrated performances of the 1980s.' },
  { title: 'Muthina Haara', year: 1990, genre: 'Patriotic drama', img: 'muthina-haara', note: 'He plays a military officer.' },
  { title: 'Suryavamsha', year: 1999, genre: 'Family drama', img: 'suryavamsha', note: 'A family drama from the late 1990s.' },
  { title: 'Yajamana', year: 2000, genre: 'Drama', img: 'yajamana', note: 'A major commercial success of the 2000s.' },
  { title: 'Kotigobba', year: 2001, genre: 'Action drama', img: 'kotigobba', note: 'A popular early-2000s release.' },
  { title: 'Apthamitra', year: 2004, genre: 'Psychological thriller', img: 'apthamitra', role: 'Dr. Vijay', note: 'Among his best-known late-career films.' },
  { title: 'Aptharakshaka', year: 2010, genre: 'Thriller', img: 'aptharakshaka', note: 'Released posthumously.' }
];

export const timeline: [string, string][] = [
  ['1950', 'Born as Sampath Kumar in Mysuru, Karnataka.'],
  ['1971', 'Acting debut associated with Vamsha Vriksha.'],
  ['1972', 'Breakthrough with Naagarahaavu.'],
  ['2005', 'Honorary doctorate from Bangalore University.'],
  ['2009', 'Establishes the Vibha Charitable Trust. Passes away on 30 December, aged 59.'],
  ['2023', 'Memorial inaugurated near Mysuru.'],
  ['2025', 'Karnataka Ratna announced posthumously.']
];

export type VishnuTab = 'films' | 'life' | 'tribute';

export const vishnuTabs: { id: VishnuTab; label: string }[] = [
  { id: 'films', label: 'Films' },
  { id: 'life', label: 'Life' },
  { id: 'tribute', label: 'Tribute' }
];

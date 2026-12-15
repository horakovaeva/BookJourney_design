// Ukázková čísla čtenářské komunity – zatím bez napojení na backend

export const genreStats = [
  { name: 'Fantasy', percent: 82, tint: 'lilac' },
  { name: 'Romantika', percent: 68, tint: 'mint' },
  { name: 'Detektivky', percent: 54, tint: 'sun' },
  { name: 'Sci-fi', percent: 38, tint: 'peach' },
  { name: 'Thrillery', percent: 27, tint: 'lilac' },
];

export const communityStats = [
  { label: 'Knih v katalogu', value: 1240, icon: 'book', tint: 'lilac' },
  { label: 'Aktivních čtenářů', value: 856, icon: 'user', tint: 'mint' },
  { label: 'Uskutečněných výměn', value: 342, icon: 'swap', tint: 'sun' },
] as const;

export const currentMonth = {
  name: 'červen',
  weeks: [72, 96, 81, 113],
  ranking: [
    { id: 3, votes: 126 },
    { id: 1, votes: 108 },
    { id: 8, votes: 94 },
    { id: 2, votes: 81 },
  ],
};

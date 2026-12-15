// Datová sada goodbooks-10k: 10 000 nejhodnocenějších knih z Goodreads.
// Soubor public/data/goodbooks.json vyrábí skript scripts/build-dataset.mjs.
// Tady jsou typy a čisté funkce, které z dat počítají žebříčky a souhrny.

export type GenreSlug =
  | 'fantasy' | 'romantika' | 'detektivky' | 'thrillery' | 'sci-fi' | 'historicke' | 'klasika'
  | 'horor' | 'pro-deti' | 'young-adult' | 'komiksy' | 'literatura-faktu' | 'biografie' | 'poezie';

export interface DataBook {
  id: number;
  title: string;
  series?: string;
  part?: number;
  authors: string[];
  year?: number;
  rating: number; // průměr na Goodreads (1–5)
  ratings: number; // počet hodnocení na Goodreads
  reviews: number; // počet textových recenzí
  stars: [number, number, number, number, number]; // počty 1★ … 5★
  genres: GenreSlug[]; // nejčastější žánrové štítky čtenářů, první je hlavní
  isbn?: string;
  image?: string; // cesta k obálce na images.gr-assets.com
  similar: number[]; // id knih, které mají rádi stejní čtenáři
  fans: number; // čtenáři ze vzorku 6 mil. hodnocení, kteří dali 4–5 ★
}

export const genreInfo: Record<GenreSlug, { name: string; tint: Tint }> = {
  fantasy: { name: 'Fantasy', tint: 'lilac' },
  romantika: { name: 'Romantika', tint: 'peach' },
  detektivky: { name: 'Detektivky', tint: 'sun' },
  thrillery: { name: 'Thrillery', tint: 'peach' },
  'sci-fi': { name: 'Sci-fi', tint: 'mint' },
  historicke: { name: 'Historické romány', tint: 'sun' },
  klasika: { name: 'Klasika', tint: 'lilac' },
  horor: { name: 'Horor', tint: 'peach' },
  'pro-deti': { name: 'Pro děti', tint: 'sun' },
  'young-adult': { name: 'Young adult', tint: 'mint' },
  komiksy: { name: 'Komiksy a manga', tint: 'lilac' },
  'literatura-faktu': { name: 'Literatura faktu', tint: 'mint' },
  biografie: { name: 'Biografie a paměti', tint: 'sun' },
  poezie: { name: 'Poezie', tint: 'lilac' },
};

export type Tint = 'lilac' | 'mint' | 'sun' | 'peach';

export const genreSlugs = Object.keys(genreInfo) as GenreSlug[];

export const isGenre = (value: string | undefined): value is GenreSlug =>
  value !== undefined && value in genreInfo;

export const genreName = (slug: GenreSlug | undefined) => (slug ? genreInfo[slug].name : 'Bez žánru');

// ---------------------------------------------------------------- základní údaje

export const mainAuthor = (book: DataBook) => book.authors[0];

export const totalStars = (book: DataBook) => book.stars.reduce((sum, n) => sum + n, 0);

/** Podíl hodnocení 4–5 ★ v procentech. */
export const loveShare = (book: DataBook) => {
  const total = totalStars(book);
  return total ? ((book.stars[3] + book.stars[4]) / total) * 100 : 0;
};

/** Podíl hodnocení 1–2 ★ v procentech. */
export const hateShare = (book: DataBook) => {
  const total = totalStars(book);
  return total ? ((book.stars[0] + book.stars[1]) / total) * 100 : 0;
};

export const decadeOf = (year: number) => Math.floor(year / 10) * 10;

export const decadeLabel = (decade: number) => (decade < 1900 ? 'před rokem 1900' : `${decade}. léta`);

// starší knihy slučujeme do jedné skupiny, jinak by časová osa byla samé prázdno
export const timelineGroup = (year: number) => (year < 1900 ? 1800 : decadeOf(year));

export function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------- žebříčky

export type RankingType = 'nejlepe-hodnocene' | 'nejoblibenejsi' | 'nejvic-recenzi' | 'rozporuplne';

export const rankingInfo: Record<RankingType, { title: string; note: string }> = {
  'nejlepe-hodnocene': {
    title: 'Nejlépe hodnocené',
    note: 'Nejvyšší průměrné hodnocení. Počítáme jen knihy s aspoň 50 000 hodnoceními a bez souborných vydání, aby nevyhrály tituly, které ohodnotilo pár nadšenců.',
  },
  nejoblibenejsi: {
    title: 'Nejvíc hodnocení',
    note: 'Knihy, které ohodnotilo nejvíc čtenářů. Dobře ukazuje, co se opravdu čte.',
  },
  'nejvic-recenzi': {
    title: 'Nejvíc recenzí',
    note: 'O těchto knihách čtenáři nejčastěji napsali vlastní text, ne jen hvězdičky.',
  },
  rozporuplne: {
    title: 'Nejvíc rozdělují',
    note: 'Nejvyšší podíl hodnocení 1–2 ★ mezi knihami s aspoň 50 000 hodnoceními. Jedni je milují, druzí odkládají.',
  },
};

export const rankingTypes = Object.keys(rankingInfo) as RankingType[];

export const isRankingType = (value: string | undefined): value is RankingType =>
  value !== undefined && value in rankingInfo;

const MIN_RATINGS = 50_000;

/** Souborná vydání a kompletní série (box sety) – do žebříčku nejlépe hodnocených nepatří. */
export const isCollection = (book: DataBook) =>
  /box(ed)?\s?set|boxset|collection|\bcomplete\b|#\d+-\d+/i.test(book.title);

export function rank(books: DataBook[], type: RankingType, genre?: GenreSlug) {
  const pool = genre ? books.filter(book => book.genres[0] === genre) : books;
  switch (type) {
    case 'nejlepe-hodnocene':
      return pool.filter(b => b.ratings >= MIN_RATINGS && !isCollection(b)).sort((a, b) => b.rating - a.rating || b.ratings - a.ratings);
    case 'nejoblibenejsi':
      return [...pool].sort((a, b) => b.ratings - a.ratings);
    case 'nejvic-recenzi':
      return [...pool].sort((a, b) => b.reviews - a.reviews);
    case 'rozporuplne':
      return pool.filter(b => b.ratings >= MIN_RATINGS).sort((a, b) => hateShare(b) - hateShare(a));
  }
}

// ---------------------------------------------------------------- souhrny

export interface GroupSummary {
  key: string;
  count: number;
  ratings: number;
  avgRating: number; // průměr průměrů vážený počtem hodnocení
  top: DataBook; // nejhodnocenější kniha ve skupině
}

function summarize<K extends string | number>(books: DataBook[], keyOf: (book: DataBook) => K | undefined) {
  const groups = new Map<K, DataBook[]>();
  for (const book of books) {
    const key = keyOf(book);
    if (key === undefined) continue;
    const list = groups.get(key);
    if (list) list.push(book); else groups.set(key, [book]);
  }
  return [...groups].map(([key, list]) => {
    const ratings = list.reduce((sum, b) => sum + b.ratings, 0);
    const weighted = list.reduce((sum, b) => sum + b.rating * b.ratings, 0);
    return {
      key,
      count: list.length,
      ratings,
      avgRating: ratings ? weighted / ratings : 0,
      top: list.reduce((best, b) => (b.ratings > best.ratings ? b : best)),
      books: list,
    };
  });
}

export const summarizeGenres = (books: DataBook[]) =>
  summarize(books, b => b.genres[0]).sort((a, b) => b.count - a.count);

export const summarizeDecades = (books: DataBook[]) =>
  summarize(books, b => (b.year === undefined ? undefined : timelineGroup(b.year))).sort((a, b) => a.key - b.key);

export const summarizeAuthors = (books: DataBook[]) =>
  summarize(books, mainAuthor).map(group => ({ ...group, slug: slugify(group.key) }));

/** Součet hvězdiček přes všechny knihy (1★ … 5★). */
export function starTotals(books: DataBook[]) {
  const totals = [0, 0, 0, 0, 0];
  for (const book of books) book.stars.forEach((n, i) => { totals[i] += n; });
  return totals;
}

// ---------------------------------------------------------------- hledání

export interface SearchFilters {
  query: string;
  genre?: GenreSlug;
  minRating?: number;
  from?: number;
  to?: number;
}

export function searchBooks(books: DataBook[], filters: SearchFilters) {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  return books
    .filter(book => {
      if (filters.genre && !book.genres.includes(filters.genre)) return false;
      if (filters.minRating && book.rating < filters.minRating) return false;
      if (filters.from && (book.year === undefined || book.year < filters.from)) return false;
      if (filters.to && (book.year === undefined || book.year > filters.to)) return false;
      if (!words.length) return true;
      const haystack = `${book.title} ${book.series ?? ''} ${book.authors.join(' ')}`.toLowerCase();
      return words.every(word => haystack.includes(word));
    })
    .sort((a, b) => b.ratings - a.ratings);
}

// ---------------------------------------------------------------- doporučení

export type Mood = 'jistota' | 'objev' | 'klasika';

export interface Preferences {
  genre: GenreSlug;
  era: 'nove' | 'moderni' | 'starsi' | 'cokoli';
  mood: Mood;
}

const eraRange: Record<Preferences['era'], [number, number]> = {
  nove: [2010, 2100],
  moderni: [1980, 2009],
  starsi: [-5000, 1979],
  cokoli: [-5000, 2100],
};

/**
 * Doporučí knihy podle odpovědí z průvodce.
 * jistota = vysoké hodnocení i hodně čtenářů, objev = skvělé hodnocení, ale méně známé,
 * klasika = to nejčtenější z daného žánru.
 */
export function recommend(books: DataBook[], prefs: Preferences, exclude: number[] = [], limit = 6) {
  const [from, to] = eraRange[prefs.era];
  const pool = books.filter(b =>
    b.genres.includes(prefs.genre) && !isCollection(b) && b.year !== undefined && b.year >= from && b.year <= to && !exclude.includes(b.id));

  const score = (b: DataBook) => {
    switch (prefs.mood) {
      case 'jistota': return b.rating * Math.log10(b.ratings);
      case 'objev': return b.ratings < 60_000 ? b.rating * 10 + loveShare(b) / 10 : 0;
      case 'klasika': return b.ratings;
    }
  };
  return pool.map(b => ({ b, s: score(b) })).filter(x => x.s > 0).sort((x, y) => y.s - x.s).slice(0, limit).map(x => x.b);
}

// ---------------------------------------------------------------- osobní statistika

export function readingProfile(read: DataBook[]) {
  const genres = summarizeGenres(read).map(g => ({ genre: g.key as GenreSlug, count: g.count }));
  const years = read.filter(b => b.year !== undefined).map(b => b.year!);
  const avgCommunity = read.length ? read.reduce((sum, b) => sum + b.rating, 0) / read.length : 0;
  const authors = new Set(read.map(mainAuthor));
  return {
    count: read.length,
    genres,
    authors: authors.size,
    oldest: years.length ? Math.min(...years) : undefined,
    newest: years.length ? Math.max(...years) : undefined,
    avgCommunity,
  };
}

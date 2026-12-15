// Převede datovou sadu goodbooks-10k (CSV) na kompaktní JSON pro aplikaci.
//
// Zdroj: https://github.com/zygmuntz/goodbooks-10k (také na Kaggle), licence CC BY-SA 4.0.
// Použití:
//   1) stáhni books.csv, book_tags.csv, tags.csv a ratings.csv do složky data-raw/
//   2) node scripts/build-dataset.mjs
// Výsledek: public/data/goodbooks.json (knihy, aplikace je stahuje až v datové sekci) a src/data/goodbooks-meta.json (souhrn hodnocení)

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RAW = join(import.meta.dirname, '..', 'data-raw');
const OUT = join(import.meta.dirname, '..', 'public', 'data', 'goodbooks.json');
const OUT_META = join(import.meta.dirname, '..', 'src', 'data', 'goodbooks-meta.json');

// Jednoduchý CSV parser (uvozovky, čárky a zdvojené uvozovky uvnitř polí)
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map(cells => Object.fromEntries(head.map((name, i) => [name, cells[i] ?? ''])));
}

const read = name => parseCsv(readFileSync(join(RAW, name), 'utf8'));

// Štítky čtenářů → žánry aplikace. Štítek s nejvíc hlasy určí hlavní žánr.
const genreTags = {
  fantasy: ['fantasy', 'urban-fantasy', 'paranormal', 'magic', 'epic-fantasy', 'high-fantasy'],
  romantika: ['romance', 'chick-lit', 'contemporary-romance', 'paranormal-romance', 'historical-romance', 'new-adult'],
  detektivky: ['mystery', 'crime', 'mysteries', 'mystery-thriller', 'detective', 'cozy-mystery'],
  thrillery: ['thriller', 'suspense', 'thrillers', 'psychological-thriller'],
  'sci-fi': ['science-fiction', 'sci-fi', 'scifi', 'dystopian', 'dystopia', 'sf'],
  historicke: ['historical-fiction', 'historical', 'historical-novel'],
  klasika: ['classics', 'classic', '1001-books', 'classic-literature'],
  horor: ['horror'],
  'pro-deti': ['childrens', 'children', 'children-s', 'children-s-books', 'picture-books', 'kids', 'middle-grade', 'childrens-books'],
  'young-adult': ['young-adult', 'ya', 'teen', 'ya-fiction'],
  komiksy: ['graphic-novels', 'comics', 'manga', 'graphic-novel'],
  'literatura-faktu': ['non-fiction', 'nonfiction', 'history', 'science', 'psychology', 'philosophy', 'self-help', 'business', 'politics'],
  biografie: ['biography', 'memoir', 'autobiography', 'memoirs', 'biographies'],
  poezie: ['poetry', 'poems'],
};
const tagToGenre = new Map(Object.entries(genreTags).flatMap(([genre, tags]) => tags.map(tag => [tag, genre])));

const tagNames = new Map(read('tags.csv').map(row => [row.tag_id, row.tag_name]));
const votesByBook = new Map(); // goodreads_book_id → Map(žánr → hlasy)
for (const row of read('book_tags.csv')) {
  const genre = tagToGenre.get(tagNames.get(row.tag_id));
  if (!genre) continue;
  const votes = votesByBook.get(row.goodreads_book_id) ?? new Map();
  votes.set(genre, (votes.get(genre) ?? 0) + Number(row.count));
  votesByBook.set(row.goodreads_book_id, votes);
}

// „The Hunger Games (The Hunger Games, #1)“ → název + série
function splitTitle(raw) {
  const match = raw.match(/^(.*?)\s*\(([^()]*?),?\s*#([\d.]+)\)\s*$/);
  if (!match) return { title: raw.trim() };
  return { title: match[1].trim(), series: match[2].trim(), part: Number(match[3]) };
}

const books = read('books.csv').map(row => {
  const votes = [...(votesByBook.get(row.goodreads_book_id) ?? new Map())]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([genre]) => genre);
  const image = row.image_url.includes('nophoto') ? undefined
    : row.image_url.replace(/^https:\/\/images\.gr-assets\.com\/books\//, '');
  const year = row.original_publication_year ? Math.trunc(Number(row.original_publication_year)) : undefined;
  const { title, series, part } = splitTitle(row.title);

  return {
    id: Number(row.book_id),
    title,
    ...(series && { series, part }),
    authors: row.authors.split(', '),
    ...(year !== undefined && { year }),
    rating: Number(row.average_rating),
    ratings: Number(row.work_ratings_count),
    reviews: Number(row.work_text_reviews_count),
    stars: [1, 2, 3, 4, 5].map(n => Number(row[`ratings_${n}`])),
    genres: votes,
    ...(row.isbn && { isbn: row.isbn.padStart(10, '0') }),
    ...(image && { image }),
  };
});

// ---- Doporučení z 6 milionů hodnocení -------------------------------------
// Pro každou knihu najdeme knihy, které nejčastěji hodnotili 4–5 hvězdičkami
// stejní čtenáři. Skóre je podíl společných fanoušků (Jaccardův index),
// takže nevyhrávají jen nejslavnější tituly.
const ratingsText = readFileSync(join(RAW, 'ratings.csv'), 'utf8');
const likedByUser = new Map(); // user → [book]
const perUser = new Map(); // user → počet hodnocení
const starTotals = [0, 0, 0, 0, 0];
let ratingCount = 0;
for (const line of ratingsText.split('\n').slice(1)) {
  if (!line) continue;
  ratingCount++;
  const [user, book, rating] = line.split(',').map(Number);
  starTotals[rating - 1]++;
  perUser.set(user, (perUser.get(user) ?? 0) + 1);
  if (rating < 4) continue;
  const list = likedByUser.get(user);
  if (list) list.push(book); else likedByUser.set(user, [book]);
}
const fans = new Int32Array(books.length + 1);
const usersByBook = Array.from({ length: books.length + 1 }, () => []);
for (const [user, list] of likedByUser) {
  for (const book of list) { fans[book]++; usersByBook[book].push(user); }
}
const together = new Int32Array(books.length + 1);
for (const book of books) {
  together.fill(0);
  for (const user of usersByBook[book.id]) {
    for (const other of likedByUser.get(user)) together[other]++;
  }
  together[book.id] = 0;
  const scored = [];
  for (let other = 1; other <= books.length; other++) {
    const shared = together[other];
    if (shared < 5) continue;
    scored.push([other, shared / (fans[book.id] + fans[other] - shared)]);
  }
  book.similar = scored.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => id);
  book.fans = fans[book.id];
}
console.log(`Zpracováno ${ratingCount} hodnocení od ${likedByUser.size} čtenářů`);

// kolik knih čtenáři ohodnotili (skupiny po 25)
const perUserCounts = [...perUser.values()].sort((a, b) => a - b);
const readerBuckets = [];
for (const count of perUserCounts) {
  const bucket = Math.min(Math.floor(count / 25), 8);
  readerBuckets[bucket] = (readerBuckets[bucket] ?? 0) + 1;
}
const meta = {
  ratings: ratingCount,
  readers: perUser.size,
  stars: starTotals,
  medianPerReader: perUserCounts[Math.floor(perUserCounts.length / 2)],
  readerBuckets: Array.from(readerBuckets, n => n ?? 0),
};

writeFileSync(OUT, JSON.stringify(books));
writeFileSync(OUT_META, JSON.stringify(meta, null, 2));
console.log(`Hotovo: ${books.length} knih → ${OUT}`);

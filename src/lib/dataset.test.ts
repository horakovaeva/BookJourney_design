import { describe, expect, it } from 'vitest';
import type { DataBook } from './dataset';
import {
  hateShare, isCollection, loveShare, rank, readingProfile, recommend, searchBooks, slugify,
  summarizeAuthors, summarizeDecades, summarizeGenres, timelineGroup,
} from './dataset';

const book = (over: Partial<DataBook>): DataBook => ({
  id: 1, title: 'Kniha', authors: ['Autor'], year: 2000, rating: 4, ratings: 100_000, reviews: 1000,
  stars: [10, 10, 20, 30, 30], genres: ['fantasy'], similar: [], fans: 0, ...over,
});

const books = [
  book({ id: 1, title: 'The Hobbit', authors: ['J.R.R. Tolkien'], year: 1937, rating: 4.25, ratings: 2_000_000, genres: ['fantasy', 'klasika'] }),
  book({ id: 2, title: 'Dune', authors: ['Frank Herbert'], year: 1965, rating: 4.2, ratings: 600_000, genres: ['sci-fi'] }),
  book({ id: 3, title: 'Harry Potter Boxset (Harry Potter, #1-7)', authors: ['J.K. Rowling'], year: 1998, rating: 4.74, ratings: 200_000 }),
  book({ id: 4, title: 'Hidden Gem', authors: ['Nová Autorka'], year: 2015, rating: 4.5, ratings: 20_000, stars: [1, 1, 8, 30, 60] }),
  book({ id: 5, title: 'Divisive', authors: ['J.R.R. Tolkien'], year: 1954, rating: 3.1, ratings: 80_000, stars: [40, 20, 10, 10, 20] }),
];

describe('datová sada', () => {
  it('počítá podíl nadšených a zklamaných hodnocení', () => {
    expect(loveShare(books[3])).toBe(90);
    expect(hateShare(books[4])).toBe(60);
  });

  it('nejlépe hodnocené vynechá souborná vydání a knihy s málo hodnoceními', () => {
    const ids = rank(books, 'nejlepe-hodnocene').map(b => b.id);
    expect(ids).toEqual([1, 2, 5]);
    expect(isCollection(books[2])).toBe(true);
  });

  it('nejvíc rozdělující kniha je ta s největším podílem 1–2 ★', () => {
    expect(rank(books, 'rozporuplne')[0].id).toBe(5);
  });

  it('seskupí knihy podle žánru, desetiletí a autora', () => {
    expect(summarizeGenres(books)[0]).toMatchObject({ key: 'fantasy', count: 4 });
    expect(summarizeDecades(books).map(d => d.key)).toEqual([1930, 1950, 1960, 1990, 2010]);
    const tolkien = summarizeAuthors(books).find(a => a.key === 'J.R.R. Tolkien')!;
    expect(tolkien).toMatchObject({ count: 2, slug: 'j-r-r-tolkien' });
  });

  it('knihy před rokem 1900 spadnou do jedné skupiny', () => {
    expect(timelineGroup(1813)).toBe(1800);
    expect(timelineGroup(-400)).toBe(1800);
    expect(timelineGroup(1999)).toBe(1990);
  });

  it('hledá podle všech slov a filtruje', () => {
    expect(searchBooks(books, { query: 'tolkien hobbit' }).map(b => b.id)).toEqual([1]);
    expect(searchBooks(books, { query: '', genre: 'sci-fi' }).map(b => b.id)).toEqual([2]);
    expect(searchBooks(books, { query: '', from: 1950, to: 1970 }).map(b => b.id)).toEqual([2, 5]);
    expect(searchBooks(books, { query: '', minRating: 4.4 }).map(b => b.id)).toEqual([3, 4]);
  });

  it('doporučení „objev“ vybírá méně známé knihy a vynechá přečtené', () => {
    expect(recommend(books, { genre: 'fantasy', era: 'nove', mood: 'objev' }).map(b => b.id)).toEqual([4]);
    expect(recommend(books, { genre: 'fantasy', era: 'nove', mood: 'objev' }, [4])).toEqual([]);
    expect(recommend(books, { genre: 'fantasy', era: 'cokoli', mood: 'klasika' })[0].id).toBe(1);
  });

  it('čtenářský profil shrne přečtené knihy', () => {
    const profile = readingProfile([books[0], books[1]]);
    expect(profile).toMatchObject({ count: 2, authors: 2, oldest: 1937, newest: 1965 });
    expect(profile.genres).toHaveLength(2);
  });

  it('slugify odstraní diakritiku', () => {
    expect(slugify('Karel Čapek')).toBe('karel-capek');
  });
});

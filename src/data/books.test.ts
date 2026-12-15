import { describe, expect, it } from 'vitest';
import { books, findBook, isGift, offerLabel } from './books';

describe('katalog knih', () => {
  it('má 8 knih s názvem a autorem', () => {
    expect(books).toHaveLength(8);
    books.forEach(book => {
      expect(book.title).toBeTruthy();
      expect(book.author).toBeTruthy();
    });
  });

  it('najde knihu podle id', () => {
    expect(findBook(8)?.title).toBe('Hobit');
    expect(findBook(99)).toBeUndefined();
  });

  it('pozná darování a půjčení', () => {
    const hobit = findBook(8)!;
    expect(isGift(hobit)).toBe(true);
    expect(offerLabel(hobit)).toBe('Darování');
    expect(offerLabel(findBook(1)!)).toBe('Půjčení');
  });
});

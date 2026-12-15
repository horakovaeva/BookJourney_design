import type { Book } from '../types';
import list from './books.json';

export const books = list as Book[];

export const genres = ['Beletrie', 'Klasika', 'Osobní rozvoj', 'Fantasy'];

export function findBook(id: number) {
  return books.find(book => book.id === id);
}

export function isGift(book: Book) {
  return book.status === 'K darování';
}

export function offerLabel(book: Book) {
  return isGift(book) ? 'Darování' : 'Půjčení';
}

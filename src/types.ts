export type BookStatus = 'K výměně' | 'K darování';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string; // ISBN-13 konkrétního vydání, podle něj se hledá obálka a údaje v Open Library
  color: string;
  status: BookStatus;
  genre: string;
  description: string;
}

export interface User {
  name: string;
  email: string;
  coins: number;
}

// registrovaný účet uložený v prohlížeči (heslo jen jako otisk)
export interface StoredAccount extends User {
  salt: string;
  passwordHash: string;
}

export interface BookRequest {
  bookId: number;
  user: string;
  created: string;
}

export interface Offer {
  title: string;
  author: string;
  status: BookStatus;
  date: string;
}

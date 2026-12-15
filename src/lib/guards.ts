// Kontrola tvaru dat načtených z localStorage. Data může kdokoli upravit
// v DevTools, takže je před použitím ověříme a neplatná zahodíme.

import type { BookRequest, Offer, StoredAccount, User } from '../types';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isUser = (value: unknown): value is User =>
  isObject(value) && typeof value.name === 'string' && typeof value.email === 'string' && typeof value.coins === 'number';

export const isStoredAccount = (value: unknown): value is StoredAccount =>
  isUser(value) && typeof (value as StoredAccount).salt === 'string' && typeof (value as StoredAccount).passwordHash === 'string';

export const isIdList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every(item => Number.isInteger(item));

export const isRequestList = (value: unknown): value is BookRequest[] =>
  Array.isArray(value) && value.every(item =>
    isObject(item) && Number.isInteger(item.bookId) && typeof item.user === 'string' && typeof item.created === 'string');

export const isOfferList = (value: unknown): value is Offer[] =>
  Array.isArray(value) && value.every(item =>
    isObject(item) && typeof item.title === 'string' && typeof item.author === 'string' && typeof item.status === 'string');

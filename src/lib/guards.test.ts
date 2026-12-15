import { describe, expect, it } from 'vitest';
import { isIdList, isRequestList, isUser } from './guards';

describe('kontrola dat z localStorage', () => {
  it('pozná platného uživatele', () => {
    expect(isUser({ name: 'eva', email: 'eva@example.cz', coins: 125 })).toBe(true);
    expect(isUser({ name: 'eva' })).toBe(false);
    expect(isUser(null)).toBe(false);
  });

  it('seznam oblíbených musí obsahovat jen čísla', () => {
    expect(isIdList([1, 2, 3])).toBe(true);
    expect(isIdList([1, '2'])).toBe(false);
  });

  it('žádosti musí mít id knihy, uživatele a datum', () => {
    expect(isRequestList([{ bookId: 1, user: 'eva', created: '2026-01-01' }])).toBe(true);
    expect(isRequestList([{ bookId: 1 }])).toBe(false);
  });
});

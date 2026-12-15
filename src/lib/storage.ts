// Všechno se zatím ukládá jen do localStorage v prohlížeči.

export const keys = {
  session: 'bookjourney-session',
  account: 'bookjourney-demo-account',
  requests: 'bookjourney-requests',
  favorites: 'bookjourney-favorites',
  offers: 'bookjourney-offers',
  shelfRead: 'bookjourney-data-read',
  shelfWant: 'bookjourney-data-want',
};

/**
 * Načte hodnotu z localStorage. Když chybí, nejde přečíst nebo neprojde
 * kontrolou `isValid`, vrátí `fallback`.
 */
export function load<T>(key: string, fallback: T, isValid?: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    if (isValid && !isValid(value)) return fallback;
    return value as T;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

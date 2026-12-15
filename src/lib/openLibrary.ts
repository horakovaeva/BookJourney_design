// Údaje o konkrétním vydání knihy z veřejného API Open Library (podle ISBN).
// Název, autor a popis zůstávají v našich datech česky, API doplňuje jen
// nakladatele, rok vydání a počet stran.

export interface EditionDetails {
  publisher?: string;
  publishDate?: string;
  pages?: number;
  url?: string;
}

const API = 'https://openlibrary.org/api/books';
const TIMEOUT_MS = 8000;

// výsledky si pamatujeme, ať se stejná kniha nestahuje znovu
// (null = Open Library tohle ISBN nezná)
const cache = new Map<string, EditionDetails | null>();

type ApiEdition = {
  url?: unknown;
  number_of_pages?: unknown;
  publish_date?: unknown;
  publishers?: { name?: unknown }[];
};

/** Převede odpověď API na náš tvar. Pole, která chybí nebo mají špatný typ, vynechá. */
export function parseEdition(raw: ApiEdition): EditionDetails {
  const details: EditionDetails = {};
  const publisher = raw.publishers?.[0]?.name;
  if (typeof publisher === 'string') details.publisher = publisher;
  if (typeof raw.publish_date === 'string') details.publishDate = raw.publish_date;
  if (typeof raw.number_of_pages === 'number' && raw.number_of_pages > 0) details.pages = raw.number_of_pages;
  if (typeof raw.url === 'string') details.url = raw.url.replace(/^http:/, 'https:');
  return details;
}

export async function fetchEdition(isbn: string, signal?: AbortSignal): Promise<EditionDetails | null> {
  if (cache.has(isbn)) return cache.get(isbn)!;

  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${API}?bibkeys=ISBN:${encodeURIComponent(isbn)}&format=json&jscmd=data`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Open Library odpověděla ${response.status}`);

  const data: Record<string, ApiEdition> = await response.json();
  const raw = data[`ISBN:${isbn}`];
  const details = raw ? parseEdition(raw) : null;
  cache.set(isbn, details);
  return details;
}

// ---------------------------------------------------------------- popis díla
// Pro knihy z datové sady načítáme z Open Library anotaci a témata díla.
// Postup: ISBN → vydání (/isbn/…json) → dílo (/works/…json).

export interface WorkDetails {
  description?: string;
  subjects: string[];
  url: string;
}

type ApiWork = { key?: unknown; description?: unknown; subjects?: unknown };

const workCache = new Map<string, WorkDetails | null>();

/** Popis bývá text, nebo objekt { value }. Odkazy a poznámky pod čarou z textu ořízneme. */
export function parseWork(raw: ApiWork): WorkDetails {
  const text = typeof raw.description === 'string' ? raw.description
    : typeof raw.description === 'object' && raw.description !== null && typeof (raw.description as { value?: unknown }).value === 'string'
      ? (raw.description as { value: string }).value
      : undefined;
  const description = text
    ?.split(/\r?\n-{3,}|\r?\n\s*\(\[source\]/)[0]
    .replace(/\[([^\]]+)\]\[\d+\]/g, '$1')
    .trim();
  const subjects = Array.isArray(raw.subjects)
    ? raw.subjects.filter((s): s is string => typeof s === 'string' && s.length < 40).slice(0, 8)
    : [];
  const key = typeof raw.key === 'string' ? raw.key : '';
  return { ...(description && { description }), subjects, url: `https://openlibrary.org${key}` };
}

export async function fetchWork(isbn: string, signal?: AbortSignal): Promise<WorkDetails | null> {
  if (workCache.has(isbn)) return workCache.get(isbn)!;
  const options = { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS) };

  const edition = await fetch(`https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`, options);
  if (edition.status === 404) { workCache.set(isbn, null); return null; }
  if (!edition.ok) throw new Error(`Open Library odpověděla ${edition.status}`);
  const workKey = ((await edition.json()) as { works?: { key?: unknown }[] }).works?.[0]?.key;
  if (typeof workKey !== 'string') { workCache.set(isbn, null); return null; }

  const work = await fetch(`https://openlibrary.org${workKey}.json`, options);
  if (!work.ok) throw new Error(`Open Library odpověděla ${work.status}`);
  const details = parseWork((await work.json()) as ApiWork);
  workCache.set(isbn, details);
  return details;
}

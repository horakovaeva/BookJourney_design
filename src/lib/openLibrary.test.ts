import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchEdition, parseEdition, parseWork } from './openLibrary';

afterEach(() => vi.unstubAllGlobals());

describe('údaje z Open Library', () => {
  it('z odpovědi API vezme nakladatele, rok, počet stran a odkaz', () => {
    expect(parseEdition({
      url: 'http://openlibrary.org/books/OL1M/The_Hobbit',
      number_of_pages: 300,
      publish_date: '2012',
      publishers: [{ name: 'Mariner Books' }],
    })).toEqual({
      publisher: 'Mariner Books',
      publishDate: '2012',
      pages: 300,
      url: 'https://openlibrary.org/books/OL1M/The_Hobbit',
    });
  });

  it('pole se špatným typem vynechá', () => {
    expect(parseEdition({ number_of_pages: '300', publishers: [{ name: 42 }] })).toEqual({});
  });

  it('neznámé ISBN vrátí null a druhý dotaz už nejde na server', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    expect(await fetchEdition('9780000000001')).toBeNull();
    expect(await fetchEdition('9780000000001')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('chyba serveru se pozná', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(fetchEdition('9780000000002')).rejects.toThrow('503');
  });
});

describe('popis díla z Open Library', () => {
  it('vezme popis z objektu { value } a ořízne odkazy na zdroj', () => {
    const work = parseWork({
      key: '/works/OL1W',
      description: { value: 'Příběh o [hobitovi][1].\n----------\n[1]: https://example.com' },
      subjects: ['Fantasy', 42, 'Dwarfs'],
    });
    expect(work).toEqual({ description: 'Příběh o hobitovi.', subjects: ['Fantasy', 'Dwarfs'], url: 'https://openlibrary.org/works/OL1W' });
  });

  it('bez popisu vrátí jen odkaz a témata', () => {
    expect(parseWork({ key: '/works/OL2W' })).toEqual({ subjects: [], url: 'https://openlibrary.org/works/OL2W' });
  });
});

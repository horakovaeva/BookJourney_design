import { useEffect, useState } from 'react';
import type { DataBook } from './dataset';

export type DatasetState =
  | { status: 'loading' }
  | { status: 'ready'; books: DataBook[]; byId: Map<number, DataBook> }
  | { status: 'error' };

// relativní cesta: aplikace používá HashRouter a base './', takže funguje i v podsložce
const URL = 'data/goodbooks.json';

// Soubor má přes 3 MB, stáhneme ho jen jednou a pak držíme v paměti
let request: Promise<DatasetState> | null = null;
let loaded: DatasetState | null = null;

function loadDataset() {
  request ??= fetch(URL)
    .then(response => {
      if (!response.ok) throw new Error(`Data se nepodařilo stáhnout (${response.status})`);
      return response.json() as Promise<DataBook[]>;
    })
    .then(books => {
      loaded = { status: 'ready', books, byId: new Map(books.map(book => [book.id, book])) };
      return loaded;
    })
    .catch(() => {
      request = null; // příště to zkusíme znovu
      return { status: 'error' } as const;
    });
  return request;
}

export function useDataset(): DatasetState {
  const [state, setState] = useState<DatasetState>(() => loaded ?? { status: 'loading' });

  useEffect(() => {
    if (state.status === 'ready') return;
    let active = true;
    loadDataset().then(result => { if (active) setState(result); });
    return () => { active = false; };
  }, [state.status]);

  return state;
}

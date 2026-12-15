import { useEffect, useState } from 'react';
import { fetchEdition } from './openLibrary';
import type { EditionDetails } from './openLibrary';

export type EditionState =
  | { status: 'loading' }
  | { status: 'ready'; details: EditionDetails }
  | { status: 'missing' } // Open Library vydání nezná
  | { status: 'error' };

/** Načte údaje o vydání. Při změně knihy nebo odchodu ze stránky starý požadavek zruší. */
export function useEdition(isbn: string): EditionState {
  const [state, setState] = useState<EditionState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetchEdition(isbn, controller.signal)
      .then(details => setState(details ? { status: 'ready', details } : { status: 'missing' }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });

    return () => controller.abort();
  }, [isbn]);

  return state;
}

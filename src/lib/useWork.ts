import { useEffect, useState } from 'react';
import { fetchWork } from './openLibrary';
import type { WorkDetails } from './openLibrary';

export type WorkState =
  | { status: 'loading' }
  | { status: 'ready'; details: WorkDetails }
  | { status: 'missing' }
  | { status: 'error' };

/** Popis a témata díla z Open Library podle ISBN. */
export function useWork(isbn: string | undefined): WorkState {
  const [state, setState] = useState<WorkState>({ status: 'loading' });

  useEffect(() => {
    if (!isbn) { setState({ status: 'missing' }); return; }
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetchWork(isbn, controller.signal)
      .then(details => setState(details ? { status: 'ready', details } : { status: 'missing' }))
      .catch(() => { if (!controller.signal.aborted) setState({ status: 'error' }); });
    return () => controller.abort();
  }, [isbn]);

  return state;
}

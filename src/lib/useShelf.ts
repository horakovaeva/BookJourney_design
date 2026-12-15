import { useCallback, useState } from 'react';
import { isIdList } from './guards';
import { keys, load, save } from './storage';

export type ShelfName = 'read' | 'want';

const storageKey = { read: keys.shelfRead, want: keys.shelfWant };

// Osobní poličky v datové sekci: „Přečteno“ a „Chci si přečíst“ (id knih z goodbooks-10k)
export function useShelf() {
  const [shelves, setShelves] = useState(() => ({
    read: load<number[]>(keys.shelfRead, [], isIdList),
    want: load<number[]>(keys.shelfWant, [], isIdList),
  }));

  const toggle = useCallback((shelf: ShelfName, id: number) => {
    setShelves(current => {
      const list = current[shelf].includes(id) ? current[shelf].filter(item => item !== id) : [...current[shelf], id];
      // kniha nemůže být zároveň přečtená a „chci číst“
      const other: ShelfName = shelf === 'read' ? 'want' : 'read';
      const otherList = current[other].filter(item => item !== id || !list.includes(id));
      save(storageKey[shelf], list);
      save(storageKey[other], otherList);
      return { ...current, [shelf]: list, [other]: otherList } as typeof current;
    });
  }, []);

  return { ...shelves, toggle };
}

import { useId, useMemo, useState } from 'react';
import type { DataBook } from '../../lib/dataset';
import { mainAuthor, searchBooks } from '../../lib/dataset';

// Výběr knihy s našeptávačem (pro srovnání)
export default function BookPicker({ books, label, onPick }: { books: DataBook[]; label: string; onPick: (book: DataBook) => void }) {
  const [query, setQuery] = useState('');
  const id = useId();
  const hits = useMemo(() => (query.trim().length >= 2 ? searchBooks(books, { query }).slice(0, 6) : []), [books, query]);

  return (
    <div className="picker">
      <label htmlFor={id} className="form-label">{label}</label>
      <input id={id} type="search" className="form-control" placeholder="Začni psát název nebo autora…"
        value={query} onChange={e => setQuery(e.target.value)} autoComplete="off" />
      {hits.length > 0 && (
        <ul className="picker__list list-unstyled" role="listbox" aria-label="Návrhy">
          {hits.map(book => (
            <li key={book.id}>
              <button type="button" onClick={() => { onPick(book); setQuery(''); }}>
                <strong>{book.title}</strong> <span>{mainAuthor(book)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

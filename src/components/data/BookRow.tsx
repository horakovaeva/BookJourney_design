import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { DataBook } from '../../lib/dataset';
import { genreName, mainAuthor } from '../../lib/dataset';
import { formatCompact, formatYear } from '../../lib/format';
import DataCover from './DataCover';
import Stars from './Stars';

// Řádek knihy v žebříčku nebo ve výsledcích hledání
export default function BookRow({ book, place, extra }: { book: DataBook; place?: number; extra?: ReactNode }) {
  return (
    <li className="book-row">
      <Link to={`/data/kniha/${book.id}`}>
        {place !== undefined && <span className={`book-row__place${place <= 3 ? ' is-top' : ''}`}>{place}</span>}
        <DataCover book={book} size="sm" />
        <span className="book-row__text">
          <strong>{book.title}</strong>
          <span>{mainAuthor(book)} · {formatYear(book.year)} · {genreName(book.genres[0])}</span>
        </span>
        <span className="book-row__numbers">
          <Stars value={book.rating} />
          <small>{extra ?? `${formatCompact(book.ratings)} hodnocení`}</small>
        </span>
      </Link>
    </li>
  );
}

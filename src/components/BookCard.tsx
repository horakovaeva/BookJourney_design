import { Link } from 'react-router-dom';
import type { Book } from '../types';
import { isGift } from '../data/books';
import { useApp } from '../context/AppContext';
import Cover from './Cover';
import Icon from './Icon';

export default function BookCard({ book }: { book: Book }) {
  const { favorites, toggleFavorite } = useApp();
  const saved = favorites.includes(book.id);
  const tone = ((book.id - 1) % 4) + 1;
  const url = `/kniha/${book.id}`;

  return (
    <article className="book-card">
      <div className={`book-card__shelf book-card__tone-${tone}`}>
        <Link to={url} className="book-card__cover" aria-label={`Zobrazit knihu ${book.title}`}>
          <Cover book={book} />
        </Link>
        <button
          type="button"
          className={`book-card__fav${saved ? ' is-saved' : ''}`}
          aria-label={saved ? 'Odebrat z oblíbených' : 'Přidat do oblíbených'}
          aria-pressed={saved}
          onClick={() => toggleFavorite(book.id)}
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="book-card__body">
        <span className={`status-pill${isGift(book) ? ' status-pill--gift' : ''}`}>{book.status}</span>
        <Link to={url} className="book-card__title">{book.title}</Link>
        <p className="book-card__author">{book.author}</p>
      </div>
    </article>
  );
}

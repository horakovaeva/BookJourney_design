import type { Book } from '../types';
import BookCard from './BookCard';

export default function BookGrid({ items }: { items: Book[] }) {
  return (
    <div className="row book-grid">
      {items.map(book => (
        <div key={book.id} className="col-6 col-md-3">
          <BookCard book={book} />
        </div>
      ))}
    </div>
  );
}

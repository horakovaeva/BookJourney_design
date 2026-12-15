import { useState } from 'react';
import type { Book } from '../types';
import Icon from './Icon';

const lightCovers = ['#eee5cd', '#eee9df'];

// Obálka z Open Library, když se nenačte, vykreslíme vlastní
type Props = {
  book: Book;
  eager?: boolean; // obálky nahoře na stránce načítáme hned, ostatní líně
};

export default function Cover({ book, eager = false }: Props) {
  const [broken, setBroken] = useState(false);
  const textColor = lightCovers.includes(book.color) ? '#294c3d' : '#fffcf7';

  return (
    <div className="cover" style={{ backgroundColor: book.color }}>
      {broken ? (
        <div className="cover__fallback" style={{ color: textColor }}>
          <span className="cover__author">{book.author}</span>
          <strong className="cover__title">{book.title}</strong>
          <Icon name="spark" size="xl" />
          <span className="cover__brand">BOOKJOURNEY</span>
        </div>
      ) : (
        <img
          src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`}
          alt={`Obálka knihy ${book.title}`}
          width={330}
          height={500}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setBroken(true)}
        />
      )}
    </div>
  );
}

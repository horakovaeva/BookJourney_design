import { useState } from 'react';
import type { DataBook } from '../../lib/dataset';
import { mainAuthor } from '../../lib/dataset';
import Icon from '../Icon';

const tones = ['#294c3d', '#233b5d', '#b58b64', '#7a5c8e', '#a14d3a', '#3e6b63'];

// Obálka knihy z datové sady: nejdřív Goodreads, pak Open Library, nakonec vlastní
export default function DataCover({ book, size = 'md' }: { book: DataBook; size?: 'sm' | 'md' | 'lg' }) {
  const sources = [
    book.image && `https://images.gr-assets.com/books/${book.image}`,
    book.isbn && `https://covers.openlibrary.org/b/isbn/${book.isbn}-${size === 'lg' ? 'L' : 'M'}.jpg?default=false`,
  ].filter(Boolean) as string[];
  const [attempt, setAttempt] = useState(0);
  const src = sources[attempt];

  return (
    <div className={`cover data-cover data-cover--${size}`} style={{ backgroundColor: tones[book.id % tones.length] }}>
      {src ? (
        <img
          src={src}
          alt=""
          loading={size === 'lg' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setAttempt(n => n + 1)}
        />
      ) : (
        <div className="cover__fallback">
          {size !== 'sm' && <span className="cover__author">{mainAuthor(book)}</span>}
          <strong className="cover__title">{book.title}</strong>
          <Icon name="spark" size={size === 'sm' ? 'xs' : 'lg'} />
        </div>
      )}
    </div>
  );
}

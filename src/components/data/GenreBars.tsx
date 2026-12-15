import { Link } from 'react-router-dom';
import type { GenreSlug } from '../../lib/dataset';
import { genreInfo } from '../../lib/dataset';

// Vodorovné pruhy žánrů, každý vede na detail žánru
export default function GenreBars({ items, unit }: { items: { genre: GenreSlug; value: number; label: string }[]; unit: string }) {
  const max = Math.max(...items.map(item => item.value), 1);
  return (
    <ul className="bars bars--compact bars--links list-unstyled mb-0">
      {items.map(item => (
        <li key={item.genre}>
          <Link to={`/data/zanry/${item.genre}`} aria-label={`${genreInfo[item.genre].name}: ${item.label} ${unit}`}>
            <div className="bars__label">
              <span>{genreInfo[item.genre].name}</span>
              <span>{item.label}</span>
            </div>
            <div className="bars__track" aria-hidden="true">
              <div className={`bars__fill tint-${genreInfo[item.genre].tint}`} style={{ width: `${(item.value / max) * 100}%` }} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

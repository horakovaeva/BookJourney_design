import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { GenreSlug } from '../../lib/dataset';
import { genreInfo, summarizeGenres } from '../../lib/dataset';
import { formatCompact, formatNumber, formatRating } from '../../lib/format';
import GenreBars from '../../components/data/GenreBars';
import PageHead from '../../components/data/PageHead';
import { useData } from './DataLayout';

type Measure = 'count' | 'ratings' | 'avgRating';

const measures: { key: Measure; label: string }[] = [
  { key: 'count', label: 'Počet knih' },
  { key: 'ratings', label: 'Počet hodnocení' },
  { key: 'avgRating', label: 'Průměrné hodnocení' },
];

export default function GenresPage() {
  const { books } = useData();
  const [measure, setMeasure] = useState<Measure>('count');
  const genres = useMemo(() => summarizeGenres(books), [books]);

  const sorted = [...genres].sort((a, b) => b[measure] - a[measure]);
  // u průměru jsou rozdíly malé, proto osa začíná na 3,5 ★
  const value = (g: typeof genres[number]) => (measure === 'avgRating' ? g.avgRating - 3.5 : g[measure]);
  const label = (g: typeof genres[number]) =>
    measure === 'count' ? formatNumber(g.count) : measure === 'ratings' ? formatCompact(g.ratings) : `${formatRating(g.avgRating)} ★`;

  return (
    <>
      <PageHead title="Žánry" crumbs={[{ to: '/data/zanry', label: 'Žánry' }]}
        intro="Hlavní žánr knihy určují štítky, které jí dali sami čtenáři. Klikni na žánr pro detail." />

      <div className="data-grid">
        <section className="panel">
          <div className="segmented mb-4" role="group" aria-label="Seřadit žánry podle">
            {measures.map(m => (
              <button key={m.key} type="button" aria-pressed={measure === m.key} onClick={() => setMeasure(m.key)}>{m.label}</button>
            ))}
          </div>
          <GenreBars unit="" items={sorted.map(g => ({ genre: g.key as GenreSlug, value: value(g), label: label(g) }))} />
          {measure === 'avgRating' && <p className="panel-note mt-3">Délka pruhu ukazuje rozdíl od 3,5 ★, aby byly vidět i malé rozdíly.</p>}
        </section>

        <section className="genre-cards">
          {genres.map(g => (
            <Link key={g.key} to={`/data/zanry/${g.key}`} className="genre-card">
              <span className={`genre-card__dot tint-${genreInfo[g.key as GenreSlug].tint}`} />
              <strong>{genreInfo[g.key as GenreSlug].name}</strong>
              <span>{formatNumber(g.count)} knih · {formatRating(g.avgRating)} ★</span>
              <small>Nejčtenější: {g.top.title}</small>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}

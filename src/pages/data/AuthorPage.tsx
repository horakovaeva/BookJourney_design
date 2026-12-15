import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { GenreSlug } from '../../lib/dataset';
import { genreInfo, mainAuthor, slugify, starTotals, summarizeGenres } from '../../lib/dataset';
import { formatCompact, formatNumber, formatRating, formatYear } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import MiniStats from '../../components/data/MiniStats';
import PageHead from '../../components/data/PageHead';
import StarChart from '../../components/data/StarChart';
import { useData } from './DataLayout';
import DataNotFound from './DataNotFound';

export default function AuthorPage() {
  const { books } = useData();
  const { slug } = useParams();

  const data = useMemo(() => {
    const list = books.filter(b => slugify(mainAuthor(b)) === slug);
    if (!list.length) return null;
    const ratings = list.reduce((sum, b) => sum + b.ratings, 0);
    const years = list.filter(b => b.year !== undefined).sort((a, b) => a.year! - b.year!);
    return {
      name: mainAuthor(list[0]),
      list: [...list].sort((a, b) => b.ratings - a.ratings),
      byYear: years,
      ratings,
      avg: list.reduce((sum, b) => sum + b.rating * b.ratings, 0) / ratings,
      stars: starTotals(list),
      genres: summarizeGenres(list),
    };
  }, [books, slug]);

  if (!data) return <DataNotFound what="Autora" />;
  const first = data.byYear[0]?.year;
  const last = data.byYear[data.byYear.length - 1]?.year;
  const maxRatings = Math.max(...data.byYear.map(b => b.ratings));

  return (
    <>
      <PageHead title={data.name} crumbs={[{ to: '/data/autori', label: 'Autoři' }, { to: `/data/autori/${slug}`, label: data.name }]}
        intro={first !== undefined && last !== undefined && first !== last
          ? `V datech od roku ${formatYear(first)} do roku ${formatYear(last)}.`
          : undefined} />

      <MiniStats items={[
        { label: 'Knih v datech', value: formatNumber(data.list.length) },
        { label: 'Hodnocení', value: formatCompact(data.ratings) },
        { label: 'Průměr', value: `${formatRating(data.avg)} ★` },
        { label: 'Hlavní žánr', value: genreInfo[data.genres[0]?.key as GenreSlug]?.name ?? '–' },
      ]} />

      <div className="data-grid">
        <section className="panel">
          <h2 className="panel-subtitle mb-4">Knihy</h2>
          <ol className="book-list list-unstyled mb-0">
            {data.list.slice(0, 12).map(book => <BookRow key={book.id} book={book} />)}
          </ol>
          {data.list.length > 12 && <p className="panel-note mt-3">A dalších {data.list.length - 12} knih.</p>}
        </section>

        <div className="data-stack">
          <section className="panel">
            <h2 className="panel-subtitle mb-4">Hodnocení všech knih</h2>
            <StarChart stars={data.stars} title={`Hodnocení knih autora ${data.name}`} />
          </section>

          {data.byYear.length > 1 && (
            <section className="panel">
              <h2 className="panel-subtitle mb-2">Tvorba v čase</h2>
              <p className="panel-note mb-4">Velikost bodu ukazuje počet hodnocení.</p>
              <ol className="career list-unstyled mb-0">
                {data.byYear.map(book => (
                  <li key={book.id}>
                    <span className="career__year">{formatYear(book.year)}</span>
                    <span className="career__dot" style={{ '--size': `${0.5 + (book.ratings / maxRatings) * 1.25}rem` } as React.CSSProperties} />
                    <Link to={`/data/kniha/${book.id}`}>{book.title}</Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

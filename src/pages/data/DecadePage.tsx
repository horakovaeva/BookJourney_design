import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { GenreSlug } from '../../lib/dataset';
import { decadeLabel, genreInfo, isGenre, summarizeGenres, timelineGroup } from '../../lib/dataset';
import { formatCompact, formatNumber, formatRating } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import GenreBars from '../../components/data/GenreBars';
import MiniStats from '../../components/data/MiniStats';
import PageHead from '../../components/data/PageHead';
import { useData } from './DataLayout';
import DataNotFound from './DataNotFound';

export default function DecadePage() {
  const { books } = useData();
  const { decade: param } = useParams();
  const [params] = useSearchParams();
  const decade = Number(param);
  const genreParam = params.get('zanr') ?? undefined;
  const genre = isGenre(genreParam) ? genreParam : undefined;

  const list = useMemo(() => books
    .filter(b => b.year !== undefined && timelineGroup(b.year) === decade && (!genre || b.genres[0] === genre))
    .sort((a, b) => b.ratings - a.ratings), [books, decade, genre]);

  if (!Number.isInteger(decade) || decade % 10 !== 0 || !list.length) return <DataNotFound what="Období" />;

  const genres = summarizeGenres(list);
  const ratings = list.reduce((s, b) => s + b.ratings, 0);
  const label = decadeLabel(decade);
  const groups = new Set(books.filter(b => b.year !== undefined).map(b => timelineGroup(b.year!)));
  const neighbours = [decade === 1900 ? 1800 : decade - 10, decade === 1800 ? 1900 : decade + 10];

  return (
    <>
      <PageHead title={`Knihy: ${label}`}
        crumbs={[{ to: '/data/casova-osa', label: 'Časová osa' }, { to: `/data/casova-osa/${decade}`, label }]}
        intro={genre ? `Jen žánr ${genreInfo[genre].name}. ` : undefined}>
        <div className="d-flex gap-2">
          {neighbours.map((n, i) => groups.has(n) && (
            <Link key={n} to={`/data/casova-osa/${n}${genre ? `?zanr=${genre}` : ''}`} className="btn btn-outline">
              {i === 0 ? `← ${decadeLabel(n)}` : `${decadeLabel(n)} →`}
            </Link>
          ))}
        </div>
      </PageHead>

      <MiniStats items={[
        { label: 'Knih', value: formatNumber(list.length) },
        { label: 'Hodnocení', value: formatCompact(ratings) },
        { label: 'Průměr', value: `${formatRating(list.reduce((s, b) => s + b.rating * b.ratings, 0) / ratings)} ★` },
      ]} />

      <div className="data-grid">
        <section className="panel">
          <h2 className="panel-subtitle mb-4">Nejčtenější knihy období</h2>
          <ol className="book-list list-unstyled mb-0">
            {list.slice(0, 10).map((book, i) => <BookRow key={book.id} book={book} place={i + 1} />)}
          </ol>
        </section>
        {!genre && (
          <section className="panel">
            <h2 className="panel-subtitle mb-4">Žánry období</h2>
            <GenreBars unit="knih" items={genres.slice(0, 8).map(g => ({ genre: g.key as GenreSlug, value: g.count, label: formatNumber(g.count) }))} />
          </section>
        )}
      </div>
    </>
  );
}

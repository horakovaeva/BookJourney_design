import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { GenreSlug } from '../../lib/dataset';
import { decadeLabel, genreInfo, isGenre, rank, slugify, summarizeAuthors, summarizeDecades, summarizeGenres } from '../../lib/dataset';
import { formatCompact, formatNumber, formatRating } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import ColumnChart from '../../components/data/ColumnChart';
import MiniStats from '../../components/data/MiniStats';
import PageHead from '../../components/data/PageHead';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';
import DataNotFound from './DataNotFound';

export default function GenrePage() {
  const { books } = useData();
  const { slug } = useParams();
  const genre = isGenre(slug) ? slug : undefined;

  const data = useMemo(() => {
    if (!genre) return null;
    const list = books.filter(b => b.genres[0] === genre);
    const summary = summarizeGenres(list)[0];
    // které žánry se u těchto knih objevují jako vedlejší
    const related = new Map<GenreSlug, number>();
    list.forEach(b => b.genres.slice(1).forEach(g => related.set(g, (related.get(g) ?? 0) + 1)));
    return {
      list,
      summary,
      decades: summarizeDecades(list).filter(d => d.key >= 1900),
      authors: summarizeAuthors(list).sort((a, b) => b.count - a.count || b.ratings - a.ratings).slice(0, 6),
      related: [...related].sort((a, b) => b[1] - a[1]).slice(0, 4),
      best: rank(list, 'nejlepe-hodnocene').slice(0, 5),
      popular: rank(list, 'nejoblibenejsi').slice(0, 5),
    };
  }, [books, genre]);

  if (!genre || !data?.summary) return <DataNotFound what="Žánr" />;
  const { name } = genreInfo[genre];

  return (
    <>
      <PageHead title={name} crumbs={[{ to: '/data/zanry', label: 'Žánry' }, { to: `/data/zanry/${genre}`, label: name }]}
        intro={`${formatNumber(data.list.length)} knih, u kterých čtenáři nejčastěji použili tento žánrový štítek.`}>
        <Link to={`/data/zebricky/nejlepe-hodnocene?zanr=${genre}`} className="btn btn-sun">Žebříček žánru<Icon name="arrow" size="sm" /></Link>
      </PageHead>

      <MiniStats items={[
        { label: 'Knih', value: formatNumber(data.list.length) },
        { label: 'Hodnocení celkem', value: formatCompact(data.summary.ratings) },
        { label: 'Průměrné hodnocení', value: `${formatRating(data.summary.avgRating)} ★` },
        { label: 'Podíl v datech', value: `${Math.round((data.list.length / books.length) * 100)} %` },
      ]} />

      <div className="data-grid">
        <section className="panel">
          <h2 className="panel-subtitle mb-4">Nejčtenější</h2>
          <ol className="book-list list-unstyled mb-0">
            {data.popular.map((book, i) => <BookRow key={book.id} book={book} place={i + 1} />)}
          </ol>
        </section>

        <section className="panel">
          <h2 className="panel-subtitle mb-4">Nejlépe hodnocené</h2>
          {data.best.length ? (
            <ol className="book-list list-unstyled mb-0">
              {data.best.map((book, i) => <BookRow key={book.id} book={book} place={i + 1} />)}
            </ol>
          ) : <p className="panel-note">Žádná kniha z tohoto žánru nemá aspoň 50 000 hodnocení.</p>}
        </section>

        <section className="panel data-grid__wide">
          <h2 className="panel-subtitle mb-4">Kdy knihy tohoto žánru vyšly</h2>
          <ColumnChart title={`${name} podle desetiletí`} columns={data.decades.map(d => ({
            key: d.key, label: `${String(d.key).slice(2)}.`, value: d.count,
            detail: `${decadeLabel(d.key)}: ${formatNumber(d.count)} knih`, to: `/data/casova-osa/${d.key}?zanr=${genre}`,
          }))} />
        </section>

        <section className="panel">
          <h2 className="panel-subtitle mb-4">Nejvíc knih v žánru</h2>
          <ul className="name-list list-unstyled mb-0">
            {data.authors.map(a => (
              <li key={a.key}>
                <Link to={`/data/autori/${slugify(a.key)}`}>{a.key}</Link>
                <span>{a.count} {a.count < 5 ? 'knihy' : 'knih'}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel panel--mint">
          <h2 className="panel-subtitle mb-2">Často se potkává s…</h2>
          <p className="panel-note mb-4">Žánry, které čtenáři těmto knihám dávají jako druhé nejčastější.</p>
          <div className="tag-list">
            {data.related.map(([slug, count]) => (
              <Link key={slug} to={`/data/zanry/${slug}`} className="chip">{genreInfo[slug].name} · {count}</Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

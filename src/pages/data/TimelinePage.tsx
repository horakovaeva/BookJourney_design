import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { decadeLabel, genreInfo, genreSlugs, summarizeDecades } from '../../lib/dataset';
import type { GenreSlug } from '../../lib/dataset';
import { formatNumber, formatRating, formatYear } from '../../lib/format';
import ColumnChart from '../../components/data/ColumnChart';
import PageHead from '../../components/data/PageHead';
import { useData } from './DataLayout';

export default function TimelinePage() {
  const { books } = useData();
  const [genre, setGenre] = useState<GenreSlug | ''>('');

  const decades = useMemo(
    () => summarizeDecades(genre ? books.filter(b => b.genres[0] === genre) : books),
    [books, genre],
  );
  const oldest = useMemo(() => books.filter(b => b.year !== undefined).sort((a, b) => a.year! - b.year!).slice(0, 5), [books]);
  const peak = decades.reduce((best, d) => (d.count > best.count ? d : best), decades[0]);

  return (
    <>
      <PageHead title="Časová osa" crumbs={[{ to: '/data/casova-osa', label: 'Časová osa' }]}
        intro="Rok prvního vydání každé knihy. Klikni na sloupec a uvidíš knihy z daného desetiletí.">
        <select className="catalog__filter" aria-label="Žánr" value={genre} onChange={e => setGenre(e.target.value as GenreSlug | '')}>
          <option value="">Všechny žánry</option>
          {genreSlugs.map(slug => <option key={slug} value={slug}>{genreInfo[slug].name}</option>)}
        </select>
      </PageHead>

      <section className="panel mb-4">
        <ColumnChart title="Počet knih podle desetiletí" highlight={peak?.key} columns={decades.map(d => ({
          key: d.key,
          label: d.key < 1900 ? '<1900' : `${String(d.key).slice(2)}.`,
          value: d.count,
          detail: `${decadeLabel(d.key)}: ${formatNumber(d.count)} knih, průměr ${formatRating(d.avgRating)} ★`,
          to: `/data/casova-osa/${d.key}${genre ? `?zanr=${genre}` : ''}`,
        }))} />
        {peak && <p className="panel-note mt-3">Nejvíc knih ({formatNumber(peak.count)}) vyšlo v období {decadeLabel(peak.key)}.</p>}
      </section>

      <div className="data-grid">
        <section className="panel">
          <h2 className="panel-subtitle mb-4">Průměrné hodnocení podle desetiletí</h2>
          <table className="data-table">
            <thead><tr><th scope="col">Období</th><th scope="col">Knih</th><th scope="col">Průměr</th><th scope="col">Nejčtenější</th></tr></thead>
            <tbody>
              {decades.map(d => (
                <tr key={d.key}>
                  <th scope="row"><Link to={`/data/casova-osa/${d.key}`}>{decadeLabel(d.key)}</Link></th>
                  <td>{formatNumber(d.count)}</td>
                  <td>{formatRating(d.avgRating)} ★</td>
                  <td><Link to={`/data/kniha/${d.top.id}`}>{d.top.title}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel panel--lilac">
          <h2 className="panel-subtitle mb-4">Nejstarší knihy v datech</h2>
          <ol className="name-list list-unstyled mb-0">
            {oldest.map(book => (
              <li key={book.id}>
                <Link to={`/data/kniha/${book.id}`}>{book.title}</Link>
                <span>{formatYear(book.year)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}

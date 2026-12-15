import { Link, useSearchParams } from 'react-router-dom';
import type { DataBook } from '../../lib/dataset';
import { genreName, hateShare, loveShare, mainAuthor } from '../../lib/dataset';
import { formatCompact, formatPercent, formatRating, formatYear } from '../../lib/format';
import BookPicker from '../../components/data/BookPicker';
import DataCover from '../../components/data/DataCover';
import PageHead from '../../components/data/PageHead';
import StarChart from '../../components/data/StarChart';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';

const suggestions: [number, number, string][] = [
  [13, 55, '1984 × Konec civilizace'],
  [10, 43, 'Pýcha a předsudek × Jana Eyrová'],
  [1, 12, 'Hunger Games × Divergence'],
  [2, 3, 'Harry Potter × Stmívání'],
];

type Row = { label: string; value: (b: DataBook) => number; show: (b: DataBook) => string; lowerIsBetter?: boolean };

const rows: Row[] = [
  { label: 'Průměrné hodnocení', value: b => b.rating, show: b => `${formatRating(b.rating)} ★` },
  { label: 'Počet hodnocení', value: b => b.ratings, show: b => formatCompact(b.ratings) },
  { label: 'Počet recenzí', value: b => b.reviews, show: b => formatCompact(b.reviews) },
  { label: 'Dalo 4–5 ★', value: loveShare, show: b => formatPercent(loveShare(b)) },
  { label: 'Dalo 1–2 ★', value: hateShare, show: b => formatPercent(hateShare(b)), lowerIsBetter: true },
  { label: 'Fanoušci ve vzorku', value: b => b.fans, show: b => formatCompact(b.fans) },
];

export default function ComparePage() {
  const { books, byId } = useData();
  const [params, setParams] = useSearchParams();
  const a = byId.get(Number(params.get('a')));
  const b = byId.get(Number(params.get('b')));

  const pick = (slot: 'a' | 'b', book: DataBook | undefined) => {
    const next = new URLSearchParams(params);
    if (book) next.set(slot, String(book.id)); else next.delete(slot);
    setParams(next);
  };

  const slot = (key: 'a' | 'b', book: DataBook | undefined) => book ? (
    <div className="compare__book">
      <DataCover book={book} />
      <div className="min-w-0">
        <Link to={`/data/kniha/${book.id}`} className="compare__title">{book.title}</Link>
        <p>{mainAuthor(book)} · {formatYear(book.year)}</p>
        <p>{genreName(book.genres[0])}</p>
        <button type="button" className="text-link" onClick={() => pick(key, undefined)}>Vybrat jinou</button>
      </div>
    </div>
  ) : (
    <div className="compare__empty"><BookPicker books={books} label={key === 'a' ? 'První kniha' : 'Druhá kniha'} onPick={x => pick(key, x)} /></div>
  );

  const shared = a && b ? a.similar.includes(b.id) || b.similar.includes(a.id) : false;

  return (
    <>
      <PageHead title="Porovnání knih" crumbs={[{ to: '/data/porovnat', label: 'Porovnání' }]}
        intro="Vyber dvě knihy a podívej se, jak si stojí u čtenářů." />

      <div className="compare">
        {slot('a', a)}
        <span className="compare__vs" aria-hidden="true">vs</span>
        {slot('b', b)}
      </div>

      {a && b ? (
        <>
          <section className="panel mt-4">
            <table className="data-table compare__table">
              <caption className="visually-hidden">Srovnání čísel</caption>
              <thead><tr><th scope="col">Údaj</th><th scope="col">{a.title}</th><th scope="col">{b.title}</th></tr></thead>
              <tbody>
                {rows.map(row => {
                  const va = row.value(a); const vb = row.value(b);
                  const winA = row.lowerIsBetter ? va < vb : va > vb;
                  const winB = row.lowerIsBetter ? vb < va : vb > va;
                  return (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td className={winA ? 'is-win' : ''}>{row.show(a)}</td>
                      <td className={winB ? 'is-win' : ''}>{row.show(b)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="panel-note mt-3">
              {shared
                ? 'Tyhle dvě knihy mají rády stejní čtenáři: jedna je v doporučeních té druhé.'
                : 'Tyhle knihy nemají společné fanoušky natolik, aby se objevily ve vzájemných doporučeních.'}
            </p>
          </section>
          <div className="data-grid mt-4">
            <section className="panel"><h2 className="panel-subtitle mb-4">{a.title}</h2><StarChart stars={a.stars} title={`Hodnocení ${a.title}`} /></section>
            <section className="panel"><h2 className="panel-subtitle mb-4">{b.title}</h2><StarChart stars={b.stars} title={`Hodnocení ${b.title}`} /></section>
          </div>
        </>
      ) : (
        <section className="panel panel--mint mt-4">
          <h2 className="panel-subtitle mb-3">Nevíš, co porovnat? Zkus:</h2>
          <div className="tag-list">
            {suggestions.map(([x, y, label]) => (
              <Link key={label} to={`/data/porovnat?a=${x}&b=${y}`} className="btn btn-outline"><Icon name="swap" size="sm" />{label}</Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

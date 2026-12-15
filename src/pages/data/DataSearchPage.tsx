import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { genreInfo, genreSlugs, isGenre, searchBooks } from '../../lib/dataset';
import { formatNumber, plural } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import PageHead from '../../components/data/PageHead';
import Pager from '../../components/data/Pager';
import SearchBox from '../../components/data/SearchBox';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';

const PER_PAGE = 20;

export default function DataSearchPage() {
  const { books } = useData();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const genreParam = params.get('zanr') ?? undefined;
  const genre = isGenre(genreParam) ? genreParam : undefined;
  const minRating = Number(params.get('hodnoceni')) || undefined;
  const from = Number(params.get('od')) || undefined;
  const to = Number(params.get('do')) || undefined;
  const page = Math.max(1, Number(params.get('strana')) || 1);

  const results = useMemo(
    () => searchBooks(books, { query, genre, minRating, from, to }),
    [books, query, genre, minRating, from, to],
  );

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'strana') next.delete('strana');
    setParams(next, { replace: true });
  };
  const hasFilters = Boolean(genre || minRating || from || to);

  return (
    <>
      <PageHead title={query ? `Hledání: „${query}“` : 'Hledat v datech'} crumbs={[{ to: '/data/hledat', label: 'Hledání' }]}
        intro={`${formatNumber(results.length)} ${plural(results.length, 'kniha', 'knihy', 'knih')} odpovídá. Řazeno podle počtu hodnocení.`}>
        <SearchBox key={query} initial={query} />
      </PageHead>

      <div className="data-search-layout">
        <aside className="panel data-filters" aria-label="Filtry">
          <h2 className="panel-subtitle mb-3">Filtry</h2>
          <label className="form-label" htmlFor="f-genre">Žánr</label>
          <select id="f-genre" className="form-control" value={genre ?? ''} onChange={e => update('zanr', e.target.value)}>
            <option value="">Jakýkoli</option>
            {genreSlugs.map(slug => <option key={slug} value={slug}>{genreInfo[slug].name}</option>)}
          </select>

          <label className="form-label mt-3" htmlFor="f-rating">Hodnocení aspoň</label>
          <select id="f-rating" className="form-control" value={minRating ?? ''} onChange={e => update('hodnoceni', e.target.value)}>
            <option value="">Jakékoli</option>
            {[3.5, 3.8, 4, 4.2, 4.4].map(v => <option key={v} value={v}>{v.toLocaleString('cs-CZ')} ★</option>)}
          </select>

          <fieldset className="mt-3">
            <legend className="form-label">Rok vydání</legend>
            <div className="d-flex gap-2">
              <input type="number" className="form-control" placeholder="od" aria-label="Rok od" value={from ?? ''} onChange={e => update('od', e.target.value)} />
              <input type="number" className="form-control" placeholder="do" aria-label="Rok do" value={to ?? ''} onChange={e => update('do', e.target.value)} />
            </div>
          </fieldset>

          {hasFilters && (
            <button type="button" className="text-link mt-3" onClick={() => setParams(query ? { q: query } : {})}>Zrušit filtry</button>
          )}
        </aside>

        <section className="panel">
          {results.length ? (
            <>
              <ol className="book-list list-unstyled mb-0">
                {results.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(book => <BookRow key={book.id} book={book} />)}
              </ol>
              <Pager page={page} pages={Math.ceil(results.length / PER_PAGE)} onChange={p => { update('strana', String(p)); window.scrollTo({ top: 0 }); }} />
            </>
          ) : (
            <div className="empty-state">
              <Icon name="search" size="xl" className="mx-auto mb-3" />
              <h3>Nic jsme nenašli.</h3>
              <p>Data obsahují anglické názvy knih. Zkus třeba „Harry Potter“ nebo jméno autora.</p>
              <Link to="/data/hledat" className="btn btn-sun text-body">Začít znovu</Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

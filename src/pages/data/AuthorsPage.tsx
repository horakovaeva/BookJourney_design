import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { genreName, summarizeAuthors } from '../../lib/dataset';
import type { GenreSlug } from '../../lib/dataset';
import { formatCompact, formatRating } from '../../lib/format';
import PageHead from '../../components/data/PageHead';
import Pager from '../../components/data/Pager';
import { useData } from './DataLayout';

type Sort = 'ratings' | 'count' | 'avgRating';
const sorts: { key: Sort; label: string }[] = [
  { key: 'ratings', label: 'Nejčtenější' },
  { key: 'count', label: 'Nejvíc knih' },
  { key: 'avgRating', label: 'Nejlépe hodnocení' },
];
const PER_PAGE = 24;

export default function AuthorsPage() {
  const { books } = useData();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const sort = (sorts.find(s => s.key === params.get('razeni'))?.key ?? 'ratings') as Sort;
  const page = Math.max(1, Number(params.get('strana')) || 1);

  const authors = useMemo(() => summarizeAuthors(books), [books]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return authors
      .filter(a => !q || a.key.toLowerCase().includes(q))
      // u průměru bereme jen autory s aspoň třemi knihami
      .filter(a => sort !== 'avgRating' || a.count >= 3)
      .sort((a, b) => b[sort] - a[sort]);
  }, [authors, query, sort]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: 'q' in changes });
  };

  return (
    <>
      <PageHead title="Autoři a autorky" crumbs={[{ to: '/data/autori', label: 'Autoři' }]}
        intro={`${authors.length.toLocaleString('cs-CZ')} jmen. Započítáváme hlavního autora knihy.`} />

      <div className="data-toolbar">
        <input type="search" className="form-control" placeholder="Hledat jméno…" aria-label="Hledat autora"
          value={query} onChange={e => update({ q: e.target.value, strana: '' })} />
        <div className="segmented" role="group" aria-label="Seřadit autory">
          {sorts.map(s => (
            <button key={s.key} type="button" aria-pressed={sort === s.key} onClick={() => update({ razeni: s.key, strana: '' })}>{s.label}</button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <ul className="author-grid list-unstyled">
          {filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(a => (
            <li key={a.key}>
              <Link to={`/data/autori/${a.slug}`} className="author-card">
                <span className="author-card__initials" aria-hidden="true">{a.key.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
                <span className="author-card__text min-w-0">
                  <strong>{a.key}</strong>
                  <span>{a.count} {a.count === 1 ? 'kniha' : a.count < 5 ? 'knihy' : 'knih'} · {formatRating(a.avgRating)} ★ · {formatCompact(a.ratings)} hodnocení</span>
                  <small>{genreName(a.top.genres[0] as GenreSlug | undefined)} · {a.top.title}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel-note">Nikoho takového v datech nemáme.</p>
      )}
      <Pager page={page} pages={Math.ceil(filtered.length / PER_PAGE)} onChange={p => { update({ strana: String(p) }); window.scrollTo({ top: 0 }); }} />
    </>
  );
}

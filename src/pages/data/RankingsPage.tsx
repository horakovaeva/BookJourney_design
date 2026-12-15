import { useMemo } from 'react';
import { NavLink, useParams, useSearchParams } from 'react-router-dom';
import type { DataBook, RankingType } from '../../lib/dataset';
import { genreInfo, genreSlugs, hateShare, isGenre, isRankingType, rank, rankingInfo, rankingTypes } from '../../lib/dataset';
import { formatCompact, formatPercent } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import PageHead from '../../components/data/PageHead';
import Pager from '../../components/data/Pager';
import { useData } from './DataLayout';

const PER_PAGE = 20;
const LIMIT = 100;

const extraFor: Record<RankingType, (book: DataBook) => string> = {
  'nejlepe-hodnocene': b => `${formatCompact(b.ratings)} hodnocení`,
  nejoblibenejsi: b => `${formatCompact(b.ratings)} hodnocení`,
  'nejvic-recenzi': b => `${formatCompact(b.reviews)} recenzí`,
  rozporuplne: b => `${formatPercent(hateShare(b))} dalo 1–2 ★`,
};

export default function RankingsPage() {
  const { books } = useData();
  const { type: typeParam } = useParams();
  const [params, setParams] = useSearchParams();
  const type: RankingType = isRankingType(typeParam) ? typeParam : 'nejlepe-hodnocene';
  const genreParam = params.get('zanr') ?? undefined;
  const genre = isGenre(genreParam) ? genreParam : undefined;
  const page = Math.max(1, Number(params.get('strana')) || 1);

  const list = useMemo(() => rank(books, type, genre).slice(0, LIMIT), [books, type, genre]);
  const pages = Math.ceil(list.length / PER_PAGE);

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHead title="Žebříčky knih" intro="Top 100 podle toho, co tě zajímá. Vyber měřítko a případně i žánr."
        crumbs={[{ to: '/data/zebricky', label: 'Žebříčky' }]}>
        <select className="catalog__filter" aria-label="Filtrovat podle žánru" value={genre ?? ''}
          onChange={e => update({ zanr: e.target.value || undefined, strana: undefined })}>
          <option value="">Všechny žánry</option>
          {genreSlugs.map(slug => <option key={slug} value={slug}>{genreInfo[slug].name}</option>)}
        </select>
      </PageHead>

      <nav className="data-tabs" aria-label="Typ žebříčku">
        {rankingTypes.map(item => (
          <NavLink key={item} to={`/data/zebricky/${item}${genre ? `?zanr=${genre}` : ''}`}
            className={({ isActive }) => (isActive || (item === type && !typeParam) ? 'active' : '')}>
            {rankingInfo[item].title}
          </NavLink>
        ))}
      </nav>

      <section className="panel">
        <p className="panel-note mb-4">{rankingInfo[type].note}</p>
        {list.length ? (
          <ol className="book-list list-unstyled mb-0">
            {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((book, i) => (
              <BookRow key={book.id} book={book} place={(page - 1) * PER_PAGE + i + 1} extra={extraFor[type](book)} />
            ))}
          </ol>
        ) : (
          <p className="panel-note">V tomto žánru není dost knih s 50 000 hodnoceními. Zkus jiný žebříček.</p>
        )}
        <Pager page={page} pages={pages} onChange={p => update({ strana: String(p) })} />
      </section>
    </>
  );
}

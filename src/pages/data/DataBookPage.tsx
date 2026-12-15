import { Link, useNavigate, useParams } from 'react-router-dom';
import { genreInfo, hateShare, loveShare, mainAuthor, slugify } from '../../lib/dataset';
import { formatCompact, formatNumber, formatPercent, formatRating, formatYear } from '../../lib/format';
import { useShelf } from '../../lib/useShelf';
import { useApp } from '../../context/AppContext';
import DataCover from '../../components/data/DataCover';
import StarChart from '../../components/data/StarChart';
import WorkInfo from '../../components/data/WorkInfo';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';
import DataNotFound from './DataNotFound';

export default function DataBookPage() {
  const { byId, books } = useData();
  const { id } = useParams();
  const navigate = useNavigate();
  const { openModal } = useApp();
  const shelf = useShelf();
  const book = byId.get(Number(id));

  if (!book) return <DataNotFound what="Knihu" />;

  const similar = book.similar.map(sid => byId.get(sid)).filter(b => b !== undefined);
  const sameAuthor = books.filter(b => b.id !== book.id && mainAuthor(b) === mainAuthor(book)).slice(0, 4);
  const isRead = shelf.read.includes(book.id);
  const isWanted = shelf.want.includes(book.id);
  // pořadí podle počtu hodnocení
  const popularity = books.filter(b => b.ratings > book.ratings).length + 1;

  return (
    <article className="book-page data-book">
      <button type="button" className="book-page__back" onClick={() => navigate(-1)}>← Zpět</button>

      <div className="data-book__layout">
        <div className="data-book__side">
          <DataCover key={book.id} book={book} size="lg" />
          <div className="data-book__actions">
            <button type="button" className={`btn ${isRead ? 'btn-forest' : 'btn-outline'}`} aria-pressed={isRead}
              onClick={() => shelf.toggle('read', book.id)}>
              {isRead ? '✓ Přečteno' : 'Mám přečteno'}
            </button>
            <button type="button" className={`btn ${isWanted ? 'btn-forest' : 'btn-outline'}`} aria-pressed={isWanted}
              onClick={() => shelf.toggle('want', book.id)}>
              <Icon name="heart" size="sm" />{isWanted ? 'V seznamu přání' : 'Chci si přečíst'}
            </button>
            <Link to={`/data/porovnat?a=${book.id}`} className="btn btn-plain"><Icon name="swap" size="sm" />Porovnat s jinou knihou</Link>
            <button type="button" className="btn btn-plain"
              onClick={() => openModal({ kind: 'offer', prefill: { title: book.title, author: mainAuthor(book) } })}>
              <Icon name="plus" size="sm" />Mám ji doma, nabídnu ji
            </button>
          </div>
        </div>

        <div className="data-book__main">
          <span className="book-page__badge">#{formatNumber(popularity)} nejčtenější z 10 000</span>
          <h1>{book.title}</h1>
          <p className="book-page__author">
            {book.authors.slice(0, 3).map((name, i) => (
              <span key={name}>{i > 0 && ', '}<Link to={`/data/autori/${slugify(name)}`}>{name}</Link></span>
            ))}
          </p>
          <p className="book-page__meta">
            Poprvé vydáno {formatYear(book.year)}
            {book.series && <> · série <Link to={`/data/hledat?q=${encodeURIComponent(book.series)}`}>{book.series}</Link>{book.part ? `, díl ${book.part}` : ''}</>}
          </p>
          <div className="tag-list mt-3">
            {book.genres.map(g => <Link key={g} to={`/data/zanry/${g}`} className="chip">{genreInfo[g].name}</Link>)}
          </div>

          <div className="data-book__numbers">
            <div><strong>{formatRating(book.rating)} ★</strong><span>průměrné hodnocení</span></div>
            <div><strong>{formatCompact(book.ratings)}</strong><span>hodnocení</span></div>
            <div><strong>{formatCompact(book.reviews)}</strong><span>recenzí</span></div>
          </div>

          <section className="panel mt-4">
            <h2 className="panel-subtitle mb-4">Rozložení hodnocení</h2>
            <StarChart stars={book.stars} title={`Hodnocení knihy ${book.title}`} />
            <p className="panel-note mt-3">
              {formatPercent(loveShare(book))} čtenářů dalo 4–5 ★, {formatPercent(hateShare(book))} dalo 1–2 ★.
            </p>
          </section>

          <WorkInfo key={book.id} isbn={book.isbn} />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="data-book__similar">
          <h2 className="panel-title">Čtenáři, kterým se líbila, mají rádi i…</h2>
          <p className="panel-note">Spočítáno z 6 milionů hodnocení: knihy, kterým dali 4–5 ★ stejní čtenáři ({formatNumber(book.fans)} lidí ve vzorku).</p>
          <ul className="cover-grid list-unstyled">
            {similar.map(item => (
              <li key={item.id}>
                <Link to={`/data/kniha/${item.id}`}>
                  <DataCover book={item} />
                  <strong>{item.title}</strong>
                  <span>{mainAuthor(item)} · {formatRating(item.rating)} ★</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sameAuthor.length > 0 && (
        <section className="data-book__similar">
          <h2 className="panel-title">Další od autora {mainAuthor(book)}</h2>
          <ul className="cover-grid list-unstyled">
            {sameAuthor.map(item => (
              <li key={item.id}>
                <Link to={`/data/kniha/${item.id}`}>
                  <DataCover book={item} />
                  <strong>{item.title}</strong>
                  <span>{formatYear(item.year)} · {formatRating(item.rating)} ★</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

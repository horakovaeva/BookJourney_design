import { Link, useParams } from 'react-router-dom';
import { findBook, isGift, offerLabel } from '../data/books';
import { useApp } from '../context/AppContext';
import Cover from '../components/Cover';
import EditionInfo from '../components/EditionInfo';
import Icon from '../components/Icon';

export default function BookPage() {
  const { id } = useParams();
  const { user, favorites, toggleFavorite, myRequests, openModal } = useApp();
  const book = findBook(Number(id));

  if (!book) {
    return (
      <section className="container not-found">
        <h1>Kniha nebyla nalezena</h1>
        <Link to="/katalog" className="btn btn-sun text-body mt-4">Zpět do katalogu</Link>
      </section>
    );
  }

  const requested = myRequests.some(r => r.bookId === book.id);
  const saved = favorites.includes(book.id);
  const gift = isGift(book);

  const requestBook = () => {
    openModal(user ? { kind: 'request', book } : { kind: 'auth', mode: 'login' });
  };

  return (
    <article className="container book-page">
      <Link to="/katalog" className="book-page__back">← Zpět do katalogu</Link>

      <div className="book-page__layout">
        <div className="book-page__stage">
          <Cover key={book.id} book={book} eager />
        </div>

        <div className="book-page__info">
          <span className="book-page__badge">
            {requested ? 'Tvoje žádost je uložená' : 'Dostupná'} · {offerLabel(book)}
          </span>
          <h1>{book.title}</h1>
          <p className="book-page__author">{book.author}</p>
          <p className="book-page__meta">
            {book.genre} · <span aria-label="Hodnocení 4,7 z 5">★ 4,7 / 5</span> <small>(ukázkové hodnocení)</small>
          </p>
          <p className="copy">{book.description}</p>

          <div className="book-page__terms">
            <h2>{gift ? 'Kniha do nového domova' : 'Příběh na půjčení'}</h2>
            <p>
              {gift
                ? 'Knihu si můžeš ponechat. V reálné aplikaci by ses s majitelem domluvil/a na předání.'
                : 'Ukázková doba půjčení je 30 dní. Termín a způsob předání bys domluvil/a s majitelem.'}
            </p>
          </div>

          <EditionInfo key={book.id} isbn={book.isbn} />

          <div className="book-page__actions">
            <button type="button" className="btn btn-sun" disabled={requested} onClick={requestBook}>
              {requested ? 'Žádost již uložená' : 'Získat knihu'}
            </button>
            <button type="button" className="btn btn-outline" aria-pressed={saved} onClick={() => toggleFavorite(book.id)}>
              <Icon name="heart" />
              {saved ? 'Uloženo v oblíbených' : 'Uložit do oblíbených'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

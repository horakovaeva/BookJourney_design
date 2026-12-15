import { Link } from 'react-router-dom';
import { findBook, offerLabel } from '../data/books';
import { useApp } from '../context/AppContext';
import { formatDate } from '../lib/format';
import Cover from '../components/Cover';
import Icon from '../components/Icon';
import LoginPrompt from './LoginPrompt';

export default function ExchangesPage() {
  const { user, myRequests, cancelRequest } = useApp();
  if (!user) return <LoginPrompt />;

  return (
    <section className="container account">
      <h1 className="panel-title">Moje výměny</h1>
      <p className="copy exchanges__intro">
        Tvoje žádosti o půjčení a darování. Jde o lokální ukázku; žádný majitel nebyl kontaktován.
      </p>

      {myRequests.length === 0 ? (
        <div className="panel panel--mint">
          <Icon name="book" size="lg" className="mb-3" />
          <h2 className="panel-subtitle">Další příběh teprve čeká</h2>
          <Link to="/katalog" className="btn btn-sun text-body exchanges__cta">Prohlédnout katalog</Link>
        </div>
      ) : (
        <ul className="request-list list-unstyled mb-0">
          {myRequests.map(request => {
            const book = findBook(request.bookId);
            if (!book) return null;
            const url = `/kniha/${book.id}`;
            return (
              <li key={book.id} className="panel request">
                <Link to={url} className="request__cover"><Cover book={book} /></Link>
                <div className="request__body">
                  <Link to={url} className="request__title">{book.title}</Link>
                  <p className="request__state">{offerLabel(book)} · Čeká na vyřízení (ukázka)</p>
                  <p className="request__date">Vytvořeno {formatDate(request.created)}</p>
                </div>
                <button type="button" className="btn btn-outline btn-outline-soft text-body" onClick={() => cancelRequest(book.id)}>
                  Zrušit žádost
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { books, genres } from '../data/books';
import { useApp } from '../context/AppContext';
import BookGrid from '../components/BookGrid';
import Icon from '../components/Icon';
import SectionHead from '../components/SectionHead';

const ALL = 'Všechny žánry';

export default function CatalogPage({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const { favorites } = useApp();
  const [params] = useSearchParams();
  const [genre, setGenre] = useState(ALL);
  const query = (params.get('q') ?? '').toLocaleLowerCase('cs');

  const results = books.filter(book =>
    (!favoritesOnly || favorites.includes(book.id)) &&
    (genre === ALL || book.genre === genre) &&
    `${book.title} ${book.author}`.toLocaleLowerCase('cs').includes(query),
  );

  return (
    <section className="container catalog">
      {favoritesOnly
        ? <SectionHead title="Tvoje oblíbené knihy" subtitle="Tvoje knižní přání, uložená v tomto prohlížeči." />
        : <SectionHead title="Objev svůj další příběh" subtitle="Prozkoumej knihy, které hledají nového čtenáře." />}

      <div className="catalog__toolbar">
        <p>Nalezené knihy: {results.length}</p>
        <select className="catalog__filter" aria-label="Filtrovat podle žánru" value={genre} onChange={e => setGenre(e.target.value)}>
          {[ALL, ...genres].map(item => <option key={item}>{item}</option>)}
        </select>
      </div>

      {results.length > 0 ? (
        <BookGrid items={results} />
      ) : (
        <div className="empty-state">
          <Icon name="book" size="xl" className="mx-auto mb-3" />
          <h3>Tady zatím žádný příběh není.</h3>
          <p>Zkus jiné hledání nebo si přidej knihu mezi oblíbené.</p>
          <Link to="/katalog" className="btn btn-sun text-body" onClick={() => setGenre(ALL)}>
            Prohlédnout všechny knihy
          </Link>
        </div>
      )}
    </section>
  );
}

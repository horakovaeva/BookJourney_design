import { Link } from 'react-router-dom';
import type { Offer } from '../types';
import { useApp } from '../context/AppContext';
import { keys, load } from '../lib/storage';
import { isOfferList } from '../lib/guards';
import { initials } from '../lib/format';
import Icon from '../components/Icon';
import LoginPrompt from './LoginPrompt';

export default function ProfilePage() {
  const { user, favorites, myRequests } = useApp();
  if (!user) return <LoginPrompt />;

  const offers = load<Offer[]>(keys.offers, [], isOfferList);
  const tiles = [
    { value: favorites.length, label: 'Oblíbené knihy', to: '/oblibene' },
    { value: myRequests.length, label: 'Moje žádosti', to: '/moje-vymeny' },
  ];

  return (
    <section className="container account account--stack">
      <h1 className="panel-title">Můj profil</h1>

      <div className="panel panel--lilac profile-card">
        <span className="profile-card__avatar">{initials(user.name)}</span>
        <div>
          <h2 className="panel-title">{user.name}</h2>
          <p className="copy">{user.email}</p>
        </div>
        <span className="profile-card__coins"><Icon name="coin" />{user.coins} bookcoinů</span>
      </div>

      <div className="row profile-stats">
        {tiles.map(tile => (
          <div key={tile.label} className="col-md-4">
            <Link to={tile.to} className="panel">
              <strong>{tile.value}</strong>
              <span>{tile.label}</span>
            </Link>
          </div>
        ))}
        <div className="col-md-4">
          <a href="#nabidky" className="panel"
            onClick={e => { e.preventDefault(); document.getElementById('nabidky')?.scrollIntoView(); }}>
            <strong>{offers.length}</strong>
            <span>Lokální nabídky</span>
          </a>
        </div>
      </div>

      <section id="nabidky" className="panel">
        <h2 className="panel-title">Moje knihovna · lokální nabídky</h2>
        {offers.length > 0 ? (
          <ul className="offer-list list-unstyled mb-0">
            {offers.map((offer, i) => (
              <li key={i}>
                <strong>{offer.title}</strong> · {offer.author}
                <span>{offer.status} · dostupná v lokální ukázce</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="copy">Zatím tu není žádná nabídka. Svou první knihu přidáš tlačítkem „Nabídnout knihu“.</p>
        )}
      </section>
    </section>
  );
}

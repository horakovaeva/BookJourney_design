import { lazy, Suspense } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Icon from './Icon';


// menu uživatele (react-bootstrap Dropdown) potřebuje jen přihlášený uživatel
const UserMenu = lazy(() => import('./UserMenu'));

const menu = [
  { to: '/', label: 'Domů' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/ze-sveta-knih', label: 'Ze světa knih' },
  { to: '/data', label: 'Knihy v číslech' },
];

export default function Header() {
  const { user, favorites, signOut, openModal } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const query = pathname === '/katalog' ? params.get('q') ?? '' : '';

  const search = (value: string) => {
    const target = value ? `/katalog?q=${encodeURIComponent(value)}` : '/katalog';
    navigate(target, { replace: pathname === '/katalog' });
  };

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <>
      <div className="topbar">
        <div className="container">
          <span className="d-flex align-items-center gap-2">
            <Icon name="spark" size="xs" />Vítej ve světě knih a čtenářů!
          </span>
          <div className="topbar__links d-none d-sm-flex">
            <button type="button" onClick={() => navigate('/o-projektu')}>O projektu</button>
            <button type="button" onClick={() => openModal({ kind: 'info', topic: 'contact' })}>Kontakt</button>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__bar">
          <Link to="/" className="brand" aria-label="BookJourney – domů">
            <Icon name="book" size="lg" />
            <span className="brand__name">BookJourney<span className="brand__dot">.</span></span>
          </Link>

          <form className="search" role="search" onSubmit={e => { e.preventDefault(); search(query); }}>
            <input
              type="text"
              value={query}
              onChange={e => search(e.target.value)}
              placeholder="Hledat knihy, autory..."
              aria-label="Hledat knihy nebo autory"
            />
            <button type="submit" aria-label="Vyhledat"><Icon name="search" /></button>
          </form>

          <div className="site-header__actions">
            <Link to="/oblibene" className="icon-btn" aria-label={`Oblíbené knihy (${favorites.length})`}>
              <Icon name="heart" size="md" />
              {favorites.length > 0 && <span className="fav-count">{favorites.length}</span>}
            </Link>

            {user ? (
              <>
                <span className="coins" aria-label={`${user.coins} bookcoinů`}>
                  <span className="coins__badge"><Icon name="coin" /></span>
                  {user.coins}
                </span>
                <Suspense fallback={<span className="avatar-btn" />}>
                  <UserMenu user={user} onSignOut={handleSignOut} />
                </Suspense>
              </>
            ) : (
              <button
                type="button"
                className="icon-btn"
                aria-label="Přihlášení a registrace"
                onClick={() => openModal({ kind: 'auth', mode: 'login' })}
              >
                <Icon name="user" size="md" />
              </button>
            )}
          </div>
        </div>

        <nav className="container main-nav" aria-label="Hlavní navigace">
          <div className="main-nav__links">
            {menu.map(item => (
              <NavLink key={item.to} to={item.to} end={item.to !== '/data'}>
                {item.label}
              </NavLink>
            ))}
          </div>
          <button type="button" className="btn btn-sun" onClick={() => openModal({ kind: 'offer' })}>
            <Icon name="plus" size="sm" />Nabídnout knihu
          </button>
        </nav>
      </header>
    </>
  );
}

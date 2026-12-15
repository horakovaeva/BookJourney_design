import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Icon from './Icon';

export default function Footer() {
  const { openModal } = useApp();
  const navigate = useNavigate();

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p className="site-footer__claim">
            Místo, kde knihy nacházejí nové čtenáře<br />a příběhy pokračují dál.
          </p>
        </div>

        <div className="site-footer__links">
          <h3>BookJourney</h3>
          <button type="button" onClick={() => navigate('/o-projektu')}>O projektu</button>
          <button type="button" onClick={() => openModal({ kind: 'info', topic: 'contact' })}>Kontakt</button>
          <button type="button" onClick={() => openModal({ kind: 'info', topic: 'terms' })}>Podmínky používání</button>
        </div>

        <div>
          <h3 className="mb-3">Zůstaňte v kontaktu</h3>
          <div className="site-footer__social">
            <button type="button" className="icon-btn" aria-label="Naše komunita"
              onClick={() => openModal({ kind: 'info', topic: 'community' })}>
              <Icon name="instagram" />
            </button>
            <button type="button" className="icon-btn" aria-label="Kontakt e-mailem"
              onClick={() => openModal({ kind: 'info', topic: 'contact' })}>
              <Icon name="mail" />
            </button>
          </div>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>© 2026 BookJourney</span>
        <span>Vytvořeno s láskou ke knihám ♡</span>
      </div>
    </footer>
  );
}

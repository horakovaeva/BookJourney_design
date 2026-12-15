import { Link } from 'react-router-dom';
import { books } from '../data/books';
import { useApp } from '../context/AppContext';
import BookGrid from '../components/BookGrid';
import Cover from '../components/Cover';
import Icon from '../components/Icon';
import type { IconName } from '../components/Icon';
import DataTeaser from '../components/DataTeaser';
import ReadingSnapshot from '../components/ReadingSnapshot';
import SectionHead from '../components/SectionHead';

const perks: [IconName, string][] = [
  ['book', 'Knihy, které žijí dál'],
  ['swap', 'Výměny, které dávají smysl'],
  ['heart', 'Komunita se stejnou vášní'],
];

const steps: { icon: IconName; title: string; text: string; tint: string }[] = [
  { icon: 'search', title: 'Objevuj', text: 'Najdi knihu, která tě chytne za srdce. Další oblíbený příběh už na tebe čeká.', tint: 'lilac' },
  { icon: 'swap', title: 'Vyměňuj', text: 'Pošli přečtenou knihu dál a vyměň ji za nové čtenářské dobrodružství.', tint: 'sun' },
  { icon: 'book', title: 'Sdílej', text: 'Poděl se o své čtenářské zážitky a inspiruj ostatní.', tint: 'mint' },
];

export default function HomePage() {
  const { openModal } = useApp();

  return (
    <>
      <section className="container hero-section">
        <div className="hero">
          <div className="hero__text">
            <h1>Každá kniha má<br /> svůj <span className="hero__highlight">příběh.</span></h1>
            <p className="hero__lead">Objevuj nové příběhy, vyměňuj knihy a najdi další čtenářské dobrodružství.</p>
            <div className="hero__actions">
              <Link to="/katalog" className="btn btn-forest">
                Prohlédnout katalog<Icon name="arrow" size="sm" />
              </Link>
              <a href="#jak-to-funguje" className="btn btn-outline btn-outline-strong"
                onClick={e => { e.preventDefault(); document.getElementById('jak-to-funguje')?.scrollIntoView(); }}>
                Jak to funguje
              </a>
            </div>
          </div>

          <div className="hero__art" aria-label="Knihy čekající na svůj další příběh">
            <div className="hero__circle" />
            <Icon name="spark" size="xl" className="hero__spark" />
            <span className="hero__dot" />
            <div className="hero__book hero__book--left"><Cover book={books[0]} eager /></div>
            <div className="hero__book hero__book--right"><Cover book={books[2]} eager /></div>
          </div>
        </div>

        <div className="perks">
          {perks.map(([icon, text]) => (
            <span key={text}><Icon name={icon} size="sm" />{text}</span>
          ))}
        </div>
      </section>

      <section className="container shelf-section shelf-section--first">
        <SectionHead title="Nově přidané knihy" link={{ to: '/katalog', label: 'Prohlédnout všechny' }} />
        <BookGrid items={books.slice(0, 4)} />
      </section>

      <section id="jak-to-funguje" className="how-it-works">
        <div className="container">
          <h2>Jak BookJourney funguje?</h2>
          <div className="row">
            {steps.map(step => (
              <div key={step.title} className="col-md-4">
                <div className="step">
                  <div className={`step__icon tint-${step.tint}`}><Icon name={step.icon} size="md" /></div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ReadingSnapshot />

      <DataTeaser />

      <section className="container shelf-section">
        <SectionHead title="Oblíbené mezi čtenáři" link={{ to: '/katalog', label: 'Další oblíbené knihy' }} />
        <BookGrid items={books.slice(4)} />
      </section>

      <section className="cta">
        <div className="cta__box">
          <div>
            <h2>Pošli své oblíbené příběhy dál.</h2>
            <p>Dej přečteným knihám nový začátek. Někomu udělají radost.</p>
          </div>
          <button type="button" className="btn btn-forest flex-shrink-0" onClick={() => openModal({ kind: 'offer' })}>
            <Icon name="plus" size="sm" />Nabídnout knihu
          </button>
        </div>
      </section>
    </>
  );
}

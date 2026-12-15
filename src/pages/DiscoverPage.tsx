import { Link } from 'react-router-dom';
import { findBook } from '../data/books';
import { currentMonth, genreStats } from '../data/reading';
import Icon from '../components/Icon';
import ReadingSnapshot from '../components/ReadingSnapshot';

const facts = [
  { title: 'Kniha i její obrázky', text: 'Antoine de Saint-Exupéry Malého prince nejen napsal, ale také sám ilustroval.', tint: 'lilac' },
  { title: 'Příběh začal u dětí', text: 'Hobit vyšel poprvé v roce 1937. Tolkien jeho dobrodružství původně vyprávěl svým dětem.', tint: 'sun' },
  { title: 'Den pro všechny knihy', text: 'Světový den knihy a autorských práv slavíme 23. dubna. Skvělá záminka poslat knihu dál.', tint: 'mint' },
];

const summerTips = [
  { tag: 'Na cesty', title: 'Malý princ', text: 'Malá kniha s velkým příběhem, která se vejde do každého zavazadla.' },
  { tag: 'Na dlouhé večery', title: 'Hobit', text: 'Vydej se za dobrodružstvím, i když zrovna zůstáváš doma.' },
  { tag: 'Pro nový začátek', title: 'Půlnoční knihovna', text: 'Příběh o možnostech, naději a cestách, které máme před sebou.' },
];

export default function DiscoverPage() {
  const { weeks, ranking, name } = currentMonth;
  const total = weeks.reduce((sum, n) => sum + n, 0);
  const best = Math.max(...weeks);

  return (
    <div className="container discover">
      <ReadingSnapshot compact />

      <section className="facts">
        <h2>Věděla jsi, že…?</h2>
        <div className="row">
          {facts.map(fact => (
            <div key={fact.title} className="col-md-4">
              <article className="fact">
                <span className={`fact__icon tint-${fact.tint}`}><Icon name="spark" /></span>
                <h3>{fact.title}</h3>
                <p>{fact.text}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      <div className="row">
        <div className="col-md-6">
          <section className="panel h-100">
            <h2 className="panel-subtitle">Příběhy, které teď vedou</h2>
            <p className="panel-note ranking__intro">Čtenářské srdcovky · {name}</p>
            <ol className="ranking list-unstyled mb-0">
              {ranking.map((entry, index) => {
                const book = findBook(entry.id)!;
                return (
                  <li key={entry.id}>
                    <Link to={`/kniha/${book.id}`}>
                      <span className={`ranking__place${index === 0 ? ' ranking__place--first' : ''}`}>{index + 1}</span>
                      <span className="ranking__book">
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                      </span>
                      <span className="ranking__votes">
                        <Icon name="heart" size="xs" />
                        <span>{entry.votes}<span className="visually-hidden"> hlasů</span></span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <div className="col-md-6">
          <section className="panel h-100">
            <h2 className="panel-subtitle">Naše čtenářské tempo</h2>
            <p className="panel-note">Každý týden další dočtené dobrodružství.</p>
            <div className="pace" role="img"
              aria-label={`Červen: ${weeks.map((n, i) => `${i + 1}. týden ${n} knih`).join(', ')}.`}>
              {weeks.map((count, index) => (
                <div key={index} className="pace__row">
                  <span>{index + 1}. týden</span>
                  <div className="pace__track">
                    <div className={`pace__fill ${count === best ? 'tint-lilac' : 'tint-mint'}`}
                      style={{ width: `${(count / best) * 100}%` }} />
                  </div>
                  <span>{count}</span>
                </div>
              ))}
            </div>
            <p className="pace__total">
              Společně jsme dočetli <strong>{total} knih</strong>. Každá stránka se počítá — i ta přečtená cestou do práce.
            </p>
          </section>
        </div>

        <div className="col-md-6">
          <section className="panel h-100">
            <h2 className="panel-subtitle">Jaké světy nás lákají?</h2>
            <p className="panel-note panel-note--loose">Fantasy vede, ale místo na poličce má každý žánr.</p>
            <ul className="bars bars--compact list-unstyled mb-0">
              {genreStats.map(genre => (
                <li key={genre.name}>
                  <div className="bars__label">
                    <span>{genre.name}</span>
                    <span>{genre.percent} %</span>
                  </div>
                  <div className="bars__track" aria-hidden="true">
                    <div className={`bars__fill tint-${genre.tint}`} style={{ width: `${genre.percent}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="col-md-6">
          <section className="panel panel--white season h-100">
            <span className="season__eyebrow">SEZÓNNÍ INSPIRACE</span>
            <h2 className="panel-title">Léto voní příběhy</h2>
            <p className="season__intro">Do batohu, k vodě i na balkon. Tři tipy, jak si užít čtenářské léto po svém.</p>
            <ul className="season__tips list-unstyled mb-0">
              {summerTips.map(tip => (
                <li key={tip.title}>
                  <small>{tip.tag}</small>
                  <h3>{tip.title}</h3>
                  <p>{tip.text}</p>
                </li>
              ))}
            </ul>
            <Link to="/katalog" className="btn btn-sun mt-4">
              Najít příběh na léto<Icon name="arrow" size="sm" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

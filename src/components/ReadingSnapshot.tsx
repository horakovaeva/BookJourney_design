import { Link } from 'react-router-dom';
import { communityStats, genreStats } from '../data/reading';
import { formatNumber } from '../lib/format';
import Icon from './Icon';

// „Co právě čteme?“ – na úvodní stránce v kontejneru s odkazem dál,
// na stránce Ze světa knih bez odkazu a s poloviční mřížkou
export default function ReadingSnapshot({ compact = false }: { compact?: boolean }) {
  return (
    <section id="komunita" className={`reading${compact ? '' : ' container'}`} aria-labelledby="reading-title">
      <div className="reading__head">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <h2 id="reading-title" className="section-title">Co právě čteme?</h2>
          {!compact && <Link to="/ze-sveta-knih" className="btn btn-sun ms-auto">Objev více →</Link>}
        </div>
        <p>Podívej se, jaké příběhy a žánry jsou mezi čtenáři BookJourney nejoblíbenější.</p>
      </div>

      <div className={`reading__grid${compact ? ' reading__grid--even' : ''}`}>
        <div className="panel reading__card">
          <div className="reading__card-head">
            <h3 id="genres-title">Nejoblíbenější žánry</h3>
            <span className="chip">Čtenářské preference</span>
          </div>
          <ul className="bars list-unstyled mb-0" aria-labelledby="genres-title">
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
        </div>

        <div className="stat-list" aria-label="Komunita v číslech">
          {communityStats.map(stat => (
            <div key={stat.label} className="stat">
              <span className={`stat__icon tint-${stat.tint}`}>
                <Icon name={stat.icon} size="md" />
              </span>
              <div className="min-w-0">
                <p className="stat__value">{formatNumber(stat.value)}</p>
                <p className="stat__label">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

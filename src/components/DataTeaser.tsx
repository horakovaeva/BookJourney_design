import { Link } from 'react-router-dom';
import meta from '../data/goodbooks-meta.json';
import { formatCompact, formatNumber } from '../lib/format';
import Icon from './Icon';

// Pozvánka do sekce Knihy v číslech (úvodní stránka a Ze světa knih)
export default function DataTeaser() {
  return (
    <section className="container data-teaser-wrap">
      <Link to="/data" className="data-teaser">
        <span className="data-teaser__icon tint-sun"><Icon name="chart" size="md" /></span>
        <span className="data-teaser__text">
          <strong>Knihy v číslech</strong>
          <span>
            Žebříčky, žánry a doporučení z {formatNumber(10000)} knih a {formatCompact(meta.ratings)} skutečných
            hodnocení od {formatNumber(meta.readers)} čtenářů.
          </span>
        </span>
        <span className="btn btn-forest">Prozkoumat data<Icon name="arrow" size="sm" /></span>
      </Link>
    </section>
  );
}

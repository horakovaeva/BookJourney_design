import { formatCompact, formatPercent } from '../../lib/format';

// Rozložení hodnocení 5★ → 1★ jako vodorovné pruhy
export default function StarChart({ stars, title }: { stars: number[]; title: string }) {
  const total = stars.reduce((sum, n) => sum + n, 0);
  const max = Math.max(...stars);

  return (
    <figure className="star-chart">
      <figcaption className="visually-hidden">{title}</figcaption>
      <ul className="list-unstyled mb-0">
        {[4, 3, 2, 1, 0].map(i => {
          const share = total ? (stars[i] / total) * 100 : 0;
          return (
            <li key={i} title={`${i + 1} ★: ${stars[i].toLocaleString('cs-CZ')} hodnocení`}>
              <span className="star-chart__label">{i + 1} ★</span>
              <span className="star-chart__track" aria-hidden="true">
                <span className={`star-chart__fill${i >= 3 ? ' is-love' : i <= 1 ? ' is-hate' : ''}`}
                  style={{ width: `${max ? (stars[i] / max) * 100 : 0}%` }} />
              </span>
              <span className="star-chart__value">
                {formatPercent(share)}<small>{formatCompact(stars[i])}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

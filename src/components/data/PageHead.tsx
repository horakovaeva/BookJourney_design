import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

// Nadpis podstránky datové sekce s drobečkovou navigací
export default function PageHead({ title, intro, crumbs = [], children }: {
  title: string;
  intro?: ReactNode;
  crumbs?: { to: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <header className="data-head">
      <nav aria-label="Drobečková navigace" className="data-head__crumbs">
        <Link to="/data">Knižní data</Link>
        {crumbs.map(crumb => <span key={crumb.to}> / <Link to={crumb.to}>{crumb.label}</Link></span>)}
      </nav>
      <div className="data-head__row">
        <div>
          <h1>{title}</h1>
          {intro && <p>{intro}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

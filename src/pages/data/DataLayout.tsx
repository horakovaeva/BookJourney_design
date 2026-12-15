import { NavLink, Outlet, useOutletContext } from 'react-router-dom';
import type { DataBook } from '../../lib/dataset';
import { useDataset } from '../../lib/useDataset';
import Icon from '../../components/Icon';

export interface DataContext {
  books: DataBook[];
  byId: Map<number, DataBook>;
}

export const useData = () => useOutletContext<DataContext>();

const sections = [
  { to: '/data', label: 'Přehled', end: true },
  { to: '/data/zebricky', label: 'Žebříčky' },
  { to: '/data/zanry', label: 'Žánry' },
  { to: '/data/autori', label: 'Autoři' },
  { to: '/data/casova-osa', label: 'Časová osa' },
  { to: '/data/doporuc', label: 'Doporuč mi knihu' },
  { to: '/data/moje', label: 'Moje čtení' },
  { to: '/data/o-datech', label: 'O datech' },
];

// Společný rám datové sekce: podmenu a načtení datové sady
export default function DataLayout() {
  const dataset = useDataset();

  return (
    <div className="container data-section">
      <nav className="data-nav" aria-label="Knižní data">
        {sections.map(section => (
          <NavLink key={section.to} to={section.to} end={section.end}>{section.label}</NavLink>
        ))}
      </nav>

      {dataset.status === 'loading' && (
        <div className="data-state" role="status">
          <span className="data-state__icon tint-lilac"><Icon name="chart" size="md" /></span>
          <h1>Načítám 10 000 knih…</h1>
          <p>Stahuji datovou sadu goodbooks-10k (asi 1 MB). Napoprvé to chvilku trvá, pak už je v paměti.</p>
          <div className="data-state__bar" aria-hidden="true"><span /></div>
        </div>
      )}

      {dataset.status === 'error' && (
        <div className="data-state" role="alert">
          <span className="data-state__icon tint-peach"><Icon name="close" size="md" /></span>
          <h1>Data se nepodařilo načíst</h1>
          <p>Zkontroluj připojení k internetu a zkus to znovu.</p>
          <button type="button" className="btn btn-sun mt-4" onClick={() => window.location.reload()}>Zkusit znovu</button>
        </div>
      )}

      {dataset.status === 'ready' && <Outlet context={{ books: dataset.books, byId: dataset.byId } satisfies DataContext} />}
    </div>
  );
}

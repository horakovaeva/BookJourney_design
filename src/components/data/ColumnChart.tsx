import { useState } from 'react';
import { Link } from 'react-router-dom';

export interface Column {
  key: string | number;
  label: string; // popisek pod sloupcem
  value: number;
  detail: string; // text do bubliny a pro čtečky
  to?: string; // odkaz na detail
}

// Svislý sloupcový graf. Najetím (nebo fokusem z klávesnice) se ukáže bublina s hodnotou.
export default function ColumnChart({ columns, title, highlight }: { columns: Column[]; title: string; highlight?: string | number }) {
  const [active, setActive] = useState<string | number | null>(null);
  const max = Math.max(...columns.map(c => c.value), 1);

  return (
    <figure className="columns">
      <figcaption className="visually-hidden">{title}</figcaption>
      <div className="columns__plot" onMouseLeave={() => setActive(null)}>
        {columns.map(column => {
          const height = `${Math.max((column.value / max) * 100, 1.5)}%`;
          const bar = (
            <>
              {active === column.key && <span className="columns__tip" role="tooltip">{column.detail}</span>}
              <span className={`columns__bar${column.key === highlight ? ' is-highlight' : ''}`} style={{ height }} />
            </>
          );
          const props = {
            className: 'columns__col',
            onMouseEnter: () => setActive(column.key),
            onFocus: () => setActive(column.key),
            onBlur: () => setActive(null),
            'aria-label': column.detail,
          };
          return column.to
            ? <Link key={column.key} to={column.to} {...props}>{bar}</Link>
            : <div key={column.key} tabIndex={0} {...props}>{bar}</div>;
        })}
      </div>
      <div className="columns__axis" aria-hidden="true">
        {columns.map(column => <span key={column.key}>{column.label}</span>)}
      </div>
    </figure>
  );
}

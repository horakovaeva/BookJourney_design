import { useWork } from '../../lib/useWork';

// Anotace a témata knihy z Open Library
export default function WorkInfo({ isbn }: { isbn?: string }) {
  const work = useWork(isbn);

  return (
    <section className="edition work-info" aria-live="polite">
      <h2>O knize <small>· Open Library</small></h2>
      {work.status === 'loading' && <p className="edition__note">Načítám popis z Open Library…</p>}
      {work.status === 'missing' && <p className="edition__note">Open Library k této knize popis nemá.</p>}
      {work.status === 'error' && <p className="edition__note">Popis se teď nepodařilo načíst. Zkus to později.</p>}
      {work.status === 'ready' && (
        <>
          <p className="work-info__text">{work.details.description ?? 'Open Library k této knize popis nemá.'}</p>
          {work.details.subjects.length > 0 && (
            <ul className="tag-list list-unstyled mt-3 mb-0" aria-label="Témata">
              {work.details.subjects.map(subject => <li key={subject} className="chip">{subject}</li>)}
            </ul>
          )}
          <a href={work.details.url} target="_blank" rel="noopener noreferrer" className="edition__link">Zobrazit v Open Library ↗</a>
        </>
      )}
    </section>
  );
}

import { useEdition } from '../lib/useEdition';

// Box „Údaje o vydání“ na detailu knihy
export default function EditionInfo({ isbn }: { isbn: string }) {
  const edition = useEdition(isbn);

  return (
    <section className="edition" aria-live="polite">
      <h2>Údaje o vydání</h2>

      {edition.status === 'loading' && <p className="edition__note">Načítám údaje z Open Library…</p>}
      {edition.status === 'missing' && <p className="edition__note">Pro toto vydání nemá Open Library žádné údaje.</p>}
      {edition.status === 'error' && <p className="edition__note">Údaje se teď nepodařilo načíst. Zkus to později.</p>}

      {edition.status === 'ready' && (
        <>
          <dl>
            {edition.details.publisher && <><dt>Nakladatel</dt><dd>{edition.details.publisher}</dd></>}
            {edition.details.publishDate && <><dt>Vydáno</dt><dd>{edition.details.publishDate}</dd></>}
            {edition.details.pages && <><dt>Počet stran</dt><dd>{edition.details.pages}</dd></>}
            <dt>ISBN</dt><dd>{isbn}</dd>
          </dl>
          {edition.details.url && (
            <a href={edition.details.url} target="_blank" rel="noopener noreferrer" className="edition__link">
              Zobrazit v Open Library ↗
            </a>
          )}
        </>
      )}
    </section>
  );
}

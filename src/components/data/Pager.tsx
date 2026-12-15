// Stránkování seznamu (předchozí / další)
export default function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Stránkování">
      <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Předchozí</button>
      <span>Strana {page} z {pages}</span>
      <button type="button" className="btn btn-outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Další →</button>
    </nav>
  );
}

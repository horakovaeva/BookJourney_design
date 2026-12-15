import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../Icon';

// Vyhledávání v datové sadě, odešle na /data/hledat?q=…
export default function SearchBox({ initial = '', label = 'Hledat v 10 000 knihách' }: { initial?: string; label?: string }) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();

  return (
    <form className="search data-search" role="search"
      onSubmit={e => { e.preventDefault(); navigate(`/data/hledat?q=${encodeURIComponent(value.trim())}`); }}>
      <input type="text" value={value} onChange={e => setValue(e.target.value)} placeholder="Název knihy, série nebo autor…" aria-label={label} />
      <button type="submit" aria-label="Vyhledat"><Icon name="search" /></button>
    </form>
  );
}

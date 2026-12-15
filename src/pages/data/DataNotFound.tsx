import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';

export default function DataNotFound({ what = 'Stránka' }: { what?: string }) {
  return (
    <div className="data-state">
      <span className="data-state__icon tint-sun"><Icon name="search" size="md" /></span>
      <h1>{what} v datech nenajdu</h1>
      <p>Odkaz je možná neplatný. Zkus vyhledávání nebo se vrať na přehled.</p>
      <Link to="/data" className="btn btn-sun mt-4">Zpět na přehled dat</Link>
    </div>
  );
}

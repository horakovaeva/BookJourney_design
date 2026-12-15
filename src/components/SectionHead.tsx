import { Link } from 'react-router-dom';
import Icon from './Icon';

type Props = {
  title: string;
  subtitle?: string;
  link?: { to: string; label: string };
};

export default function SectionHead({ title, subtitle, link }: Props) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {link && (
        <Link to={link.to} className="more-link">
          {link.label}
          <Icon name="arrow" size="sm" />
        </Link>
      )}
    </div>
  );
}

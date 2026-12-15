import Dropdown from 'react-bootstrap/Dropdown';
import { useNavigate } from 'react-router-dom';
import type { User } from '../types';
import { initials } from '../lib/format';
import Icon from './Icon';

export default function UserMenu({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const navigate = useNavigate();

  return (
    <Dropdown align="end">
      <Dropdown.Toggle as="button" className="avatar-btn" aria-label="Nabídka uživatele">
        {initials(user.name)}
      </Dropdown.Toggle>
      <Dropdown.Menu className="user-menu" popperConfig={{ strategy: 'absolute' }}>
        <Dropdown.Item as="button" onClick={() => navigate('/profil')}>
          <Icon name="user" />Můj profil
        </Dropdown.Item>
        <Dropdown.Item as="button" onClick={() => navigate('/moje-vymeny')}>
          <Icon name="swap" />Moje výměny
        </Dropdown.Item>
        <Dropdown.Item as="button" onClick={onSignOut}>
          <Icon name="logout" />Odhlásit se
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

// Cabecera: marca de la app, datos del usuario y botón para cerrar sesión.
import Icon from '@/components/common/Icon';

// ROLE_LABELS: rol del backend -> texto visible
const ROLE_LABELS = { admin: 'Admin', reviewer: 'Revisor' };

// user: { email, name, role } | onLogout: función que cierra la sesión
export default function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo"><Icon name="shield" size={22} /></span>
        <div>
          <h1 className="header__title">Control de documentos</h1>
          <p className="header__subtitle">Cumplimiento de subcontratistas</p>
        </div>
      </div>
      <div className="header__user">
        {/* Avatar: inicial del nombre (decorativo: el nombre completo está al lado) */}
        <span className="header__avatar" aria-hidden="true">{user.name[0]}</span>
        <div className="header__identity">
          <span className="header__name">{user.name}</span>
          <span className="header__email" translate="no">{user.email}</span>
        </div>
        <span className="badge badge--role">{ROLE_LABELS[user.role]}</span>
        <button type="button" className="btn btn--dark" onClick={onLogout}>
          <Icon name="logout" size={16} /> Cerrar sesión
        </button>
      </div>
    </header>
  );
}

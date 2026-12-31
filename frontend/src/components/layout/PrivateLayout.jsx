// Marco de las páginas privadas: muestra la cabecera y, debajo, el contenido de la página.
import { useAuth } from '@/hooks/useAuth';
import Loader from '@/components/common/Loader';
import Header from './Header';

// children: contenido de la página. No se dibuja hasta conocer al usuario.
export default function PrivateLayout({ children }) {
  const { user, logout } = useAuth();
  if (!user) return <Loader />;

  return (
    <>
      {/* Enlace visible solo con teclado: salta la cabecera y va directo al contenido */}
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Header user={user} onLogout={logout} />
      <main id="contenido" className="container">{children}</main>
    </>
  );
}

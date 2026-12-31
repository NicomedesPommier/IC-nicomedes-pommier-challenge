// Página de login: la única ruta pública. A la izquierda la marca, a la derecha el formulario.
import Icon from '@/components/common/Icon';
import LoginForm from '@/components/login/LoginForm';

export default function LoginPage() {
  return (
    <main className="login-page">
      {/* El título principal (h1) es "Iniciar sesión", dentro del formulario */}
      <section className="login-page__brand">
        <span className="login-page__logo"><Icon name="shield" size={30} /></span>
        <p className="login-page__title">Control de documentos</p>
        <p className="login-page__text">
          Revisa, aprueba o rechaza los documentos de cumplimiento de tus subcontratistas en un solo lugar.
        </p>
      </section>
      <section className="login-page__panel">
        <LoginForm />
      </section>
    </main>
  );
}

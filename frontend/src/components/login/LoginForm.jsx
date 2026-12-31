// Formulario de login. Solo dibuja: el estado y el envío viven en useLogin.
import { useLogin } from '@/hooks/useLogin';
import ErrorMessage from '@/components/common/ErrorMessage';

export default function LoginForm() {
  // form: { email, password } | setField: cambia un campo | submit: envía | submitting: enviando
  const { form, setField, submit, submitting, error } = useLogin();

  return (
    <form className="login-form" onSubmit={submit}>
      <div>
        <h1 className="login-form__title">Iniciar sesión</h1>
        <p className="login-form__subtitle">Ingresa con tu usuario o correo.</p>
      </div>
      {/* spellCheck y autoCapitalize apagados: un usuario o correo no se corrige ni se pone en mayúscula */}
      <label className="field">
        Usuario o correo
        <input type="text" name="username" required autoComplete="username" spellCheck={false} autoCapitalize="none"
          value={form.email} onChange={(event) => setField('email', event.target.value)} />
      </label>
      <label className="field">
        Contraseña
        <input type="password" name="password" required autoComplete="current-password"
          value={form.password} onChange={(event) => setField('password', event.target.value)} />
      </label>
      <ErrorMessage message={error} />
      <button type="submit" className="btn btn--primary btn--large" disabled={submitting} aria-busy={submitting}>
        {submitting ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

// Estado y envío del formulario de login.
import { useState } from 'react';
import { useRouter } from 'next/router';
import { login } from '@/services/authService';
import { errorMessage } from '@/services/api';

// Devuelve { form, setField, submit, submitting, error }
export function useLogin() {
  const router = useRouter();
  // form: valores de los campos | submitting: petición en curso | error: mensaje a mostrar
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // setField: actualiza un campo del formulario por su nombre
  const setField = (name, value) => setForm((previous) => ({ ...previous, [name]: value }));

  // submit: envía las credenciales; si son válidas entra a la Home, si no muestra el error
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(form.email, form.password);
      await router.replace('/');
    } catch (requestError) {
      setError(errorMessage(requestError));
      setSubmitting(false);
    }
  };

  return { form, setField, submit, submitting, error };
}

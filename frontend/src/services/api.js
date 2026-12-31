// Cliente HTTP único de la app (axios).
import axios from 'axios';

// api: todas las llamadas van a /api, que Next reenvía al backend.
// Al ser el mismo origen, el navegador envía la cookie de sesión automáticamente.
export const api = axios.create({ baseURL: '/api' });

// Si el backend responde 401 fuera del login, la sesión venció o fue revocada:
// se va al login con recarga completa, que además borra todo el estado en memoria.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const onLogin = window.location.pathname === '/login';
    if (error.response?.status === 401 && !onLogin) window.location.assign('/login');
    return Promise.reject(error);
  },
);

// errorMessage: convierte un error de axios en un texto para mostrar al usuario.
// detail: mensaje que envía el backend (FastAPI lo manda en "detail")
export function errorMessage(error) {
  const detail = error.response?.data?.detail;
  return typeof detail === 'string' ? detail : 'Ocurrió un error. Intenta nuevamente.';
}

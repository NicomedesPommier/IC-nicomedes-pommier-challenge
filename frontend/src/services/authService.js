// Llamadas de autenticación. Cada función devuelve directamente los datos de la respuesta.
import { api } from './api';

// login: valida credenciales; el backend deja la cookie de sesión y devuelve el usuario
export const login = (email, password) => api.post('/auth/login', { email, password }).then((res) => res.data);

// logout: revoca la sesión en el servidor
export const logout = () => api.post('/auth/logout');

// getMe: usuario de la sesión actual ({ email, name, role })
export const getMe = () => api.get('/auth/me').then((res) => res.data);

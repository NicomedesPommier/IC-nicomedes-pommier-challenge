// Sesión del usuario disponible para toda la app mediante un contexto.
import { createContext, useContext } from 'react';
import { useRouter } from 'next/router';
import { getMe, logout as logoutRequest } from '@/services/authService';
import { useFetch } from './useFetch';

const AuthContext = createContext(null);

// AuthProvider: pide el usuario actual al backend en toda página que no sea el login.
// user: { email, name, role } o null | loading: true mientras se consulta
export function AuthProvider({ children }) {
  const isLogin = useRouter().pathname === '/login';
  const { data: user, loading } = useFetch(getMe, [], !isLogin);

  // logout: revoca la sesión en el servidor y recarga en /login.
  // La recarga completa borra de la memoria los datos del usuario que salió.
  const logout = () => logoutRequest().finally(() => window.location.assign('/login'));

  return <AuthContext.Provider value={{ user, loading, logout }}>{children}</AuthContext.Provider>;
}

// useAuth: devuelve { user, loading, logout }
export const useAuth = () => useContext(AuthContext);

// Proxy de Next (antes "middleware"): corre en el servidor antes de cada página.
// Solo mejora la experiencia (redirige rápido); la seguridad real la aplica el backend,
// que valida el JWT y la sesión en cada llamada a /api.
import { NextResponse } from 'next/server';

// SESSION_COOKIE: nombre de la cookie httpOnly que crea el backend al iniciar sesión
const SESSION_COOKIE = 'session_token';

// hasSession: hay cookie de sesión | isLogin: la ruta pedida es el login (única pública)
export function proxy(request) {
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const isLogin = request.nextUrl.pathname === '/login';

  if (!hasSession && !isLogin) return NextResponse.redirect(new URL('/login', request.url));
  if (hasSession && isLogin) return NextResponse.redirect(new URL('/', request.url));
  return NextResponse.next();
}

// matcher: corre en todas las rutas menos la API y los archivos estáticos
export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };

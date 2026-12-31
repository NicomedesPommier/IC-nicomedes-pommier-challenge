// Configuración de Next.js.
// BACKEND_URL: dirección del backend (en Docker es http://backend:8000)
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

module.exports = {
  reactStrictMode: true,
  // standalone: genera un servidor mínimo para la imagen de Docker
  output: 'standalone',
  // Reenvía /api/* al backend: el navegador ve un solo origen, así la cookie
  // de sesión viaja sola y no hace falta configurar CORS
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

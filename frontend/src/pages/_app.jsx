// Raíz de la app: carga los estilos globales y da a todas las páginas acceso a la sesión.
import Head from 'next/head';
import { AuthProvider } from '@/hooks/useAuth';
import '@/styles/main.scss';

// Component: página que se está mostrando | pageProps: sus props
export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Head>
        <title>Control de documentos</title>
      </Head>
      <Component {...pageProps} />
    </AuthProvider>
  );
}

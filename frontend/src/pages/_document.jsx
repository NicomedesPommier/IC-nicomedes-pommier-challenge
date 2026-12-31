// Esqueleto HTML común a todas las páginas (define el idioma del sitio).
import { Head, Html, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        {/* theme-color: color de la barra del navegador en móviles (el de la cabecera) */}
        <meta name="theme-color" content="#0f172a" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

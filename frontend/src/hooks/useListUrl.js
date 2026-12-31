// Recuerda la última URL del listado. El detalle la usa para "Volver" con los mismos
// filtros y página, y para recorrer los folios en el mismo orden del listado.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

// LIST_URL_KEY: clave en sessionStorage (se guarda por pestaña y se borra al cerrarla)
const LIST_URL_KEY = 'listUrl';

// useSaveListUrl: se usa en la Home; guarda la URL cada vez que cambian filtros o página
export function useSaveListUrl() {
  const { isReady, asPath } = useRouter();
  useEffect(() => {
    if (isReady) sessionStorage.setItem(LIST_URL_KEY, asPath);
  }, [isReady, asPath]);
}

// useSavedListUrl: se usa en el detalle; devuelve la URL guardada ('/' si no hay ninguna).
// Mientras todavía no se ha leído devuelve null (sessionStorage solo existe en el navegador).
export function useSavedListUrl() {
  const [url, setUrl] = useState(null);
  useEffect(() => setUrl(sessionStorage.getItem(LIST_URL_KEY) || '/'), []);
  return url;
}

// filtersFromUrl: '/?status=pending&subcontractor=sub-004&page=3' -> { status: 'pending', subcontractorId: 'sub-004' }
export function filtersFromUrl(url) {
  const params = new URLSearchParams((url || '').split('?')[1]);
  return { status: params.get('status') || '', subcontractorId: params.get('subcontractor') || '' };
}

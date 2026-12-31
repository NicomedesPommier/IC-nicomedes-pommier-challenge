// Hook base para pedir datos: lo usan todos los hooks de lectura.
import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '@/services/api';

// fetcher: función que devuelve una promesa con los datos
// deps: valores que, al cambiar, vuelven a pedir los datos (p. ej. los filtros)
// enabled: en false no pide nada (p. ej. mientras la URL aún no está lista)
// Devuelve { data, loading, error, reload }
export function useFetch(fetcher, deps = [], enabled = true) {
  // state: último resultado | version: contador que reload() incrementa para repetir la petición
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    // active: evita que una respuesta vieja pise a una más nueva (p. ej. al cambiar filtros rápido)
    let active = true;
    setState((previous) => ({ ...previous, loading: true, error: null }));
    fetcher()
      .then((data) => active && setState({ data, loading: false, error: null }))
      .catch((error) => active && setState((previous) => ({ ...previous, loading: false, error: errorMessage(error) })));
    return () => { active = false; };
  }, [...deps, enabled, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { ...state, reload };
}

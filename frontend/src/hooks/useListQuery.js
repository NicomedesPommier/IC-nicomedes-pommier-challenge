// Filtros y página del listado guardados en la URL (/?status=pending&subcontractor=sub-004&page=3).
// La URL es la única fuente de verdad: por eso al volver del detalle, recargar
// o compartir el enlace, el listado queda igual que antes.
import Router, { useRouter } from 'next/router';

// update: escribe los cambios en la URL sin recargar (shallow).
// Parte de Router.query (la URL de este instante, no la del último render) para no
// perder un cambio hecho justo antes. Omite valores vacíos y la página 1: URL limpia.
function update(changes) {
  const next = { ...Router.query, ...changes };
  const query = Object.fromEntries(
    Object.entries(next).filter(([key, value]) => value && !(key === 'page' && Number(value) === 1)),
  );
  Router.push({ pathname: '/', query }, undefined, { shallow: true });
}

// Devuelve { ready, filters, setFilter, setPage, clearFilters }
export function useListQuery() {
  const router = useRouter();
  // status / subcontractor / page: valores leídos de la URL (vacíos si no están)
  const { status = '', subcontractor = '', page = '1' } = router.query;

  return {
    // ready: la URL ya fue leída (en el primer render de Next aún viene vacía)
    ready: router.isReady,
    filters: { status, subcontractorId: subcontractor, page: Number(page) || 1 },
    // setFilter: cambia un filtro ('status' o 'subcontractor') y vuelve a la página 1
    setFilter: (name, value) => update({ [name]: value, page: 1 }),
    setPage: (newPage) => update({ page: newPage }),
    // clearFilters: quita los dos filtros y vuelve a la página 1
    clearFilters: () => update({ status: '', subcontractor: '', page: 1 }),
  };
}

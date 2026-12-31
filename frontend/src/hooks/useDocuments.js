// Hooks de lectura de datos. Todos devuelven { data, loading, error, reload }.
import { getDocument, getDocuments, getSubcontractors, getSummary } from '@/services/documentService';
import { useFetch } from './useFetch';

// useDocuments: página del listado; se vuelve a pedir cuando cambia un filtro o la página.
// filters: { status, subcontractorId, page } | ready: la URL ya fue leída
export const useDocuments = (filters, ready) =>
  useFetch(() => getDocuments(filters), [filters.status, filters.subcontractorId, filters.page], ready);

// useDocument: detalle de un documento, con sus folios vecinos.
// folio: viene de la URL | filters: filtros del listado | ready: ya se conocen folio y filtros
export const useDocument = (folio, filters, ready) =>
  useFetch(() => getDocument(folio, filters), [folio, filters.status, filters.subcontractorId], ready);

// useSummary: resumen de la Home ({ total, pending, top_subcontractors })
export const useSummary = () => useFetch(getSummary);

// useSubcontractors: subcontratistas para el filtro
export const useSubcontractors = () => useFetch(getSubcontractors);

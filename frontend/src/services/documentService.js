// Llamadas de documentos y subcontratistas. El backend ya filtra según el perfil.
import { api } from './api';

// PAGE_SIZE: filas por página del listado
export const PAGE_SIZE = 20;

// getDocuments: página del listado. filters: { status, subcontractorId, page }
// Los filtros vacíos se envían como undefined para que axios los omita.
export const getDocuments = ({ status, subcontractorId, page }) =>
  api.get('/documents', {
    params: { status: status || undefined, subcontractor_id: subcontractorId || undefined, page, page_size: PAGE_SIZE },
  }).then((res) => res.data);

// getSummary: { total, pending, top_subcontractors }
export const getSummary = () => api.get('/documents/summary').then((res) => res.data);

// getDocument: detalle de un documento por folio. filters: { status, subcontractorId } del listado;
// con ellos el backend calcula los folios anterior y siguiente (previous_folio, next_folio)
export const getDocument = (folio, { status, subcontractorId }) =>
  api.get(`/documents/${folio}`, {
    params: { status: status || undefined, subcontractor_id: subcontractorId || undefined },
  }).then((res) => res.data);

// changeStatus: aprueba o rechaza. status: 'approved' | 'rejected' | comment: motivo o comentario (opcional)
export const changeStatus = (folio, status, comment) =>
  api.patch(`/documents/${folio}/status`, { status, comment: comment || null }).then((res) => res.data);

// getSubcontractors: lista para el filtro ([{ id, name, rut }])
export const getSubcontractors = () => api.get('/subcontractors').then((res) => res.data);

// Paginación del listado.
import { formatNumber } from '@/utils/documents';

// page: página actual | total: documentos que cumplen los filtros | pageSize: filas por página
// onChange: recibe la nueva página
export default function Pagination({ page, total, pageSize, onChange }) {
  // lastPage: última página disponible (mínimo 1)
  // from / to: posición de la primera y la última fila que se están mostrando
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="pagination" aria-label="Paginación del listado">
      {/* aria-live: al cambiar de página o filtro, los lectores de pantalla anuncian el nuevo rango */}
      <span className="pagination__range" aria-live="polite">
        Mostrando {formatNumber(from)}–{formatNumber(to)} de {formatNumber(total)} documentos
      </span>
      <div className="pagination__controls">
        <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </button>
        <span className="pagination__info">Página {page} de {formatNumber(lastPage)}</span>
        <button type="button" className="btn btn--ghost" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
          Siguiente
        </button>
      </div>
    </nav>
  );
}

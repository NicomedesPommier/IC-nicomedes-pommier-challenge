// Filtros del listado: por estado y por subcontratista.
import { STATUS_LABELS } from '@/utils/documents';

// filters: { status, subcontractorId } | subcontractors: [{ id, name, rut }] (null mientras carga)
// onChange: recibe (nombre del filtro, valor); el valor vacío significa "todos"
// onClear: quita todos los filtros
export default function DocumentFilters({ filters, subcontractors, onChange, onClear }) {
  // hasFilters: hay algún filtro aplicado (muestra el botón de limpiar)
  const hasFilters = Boolean(filters.status || filters.subcontractorId);

  return (
    <div className="filters">
      <label className="field">
        Estado
        <select name="status" value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
          <option value="">Todos</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="field">
        Subcontratista
        <select name="subcontractor" value={filters.subcontractorId}
          onChange={(event) => onChange('subcontractor', event.target.value)}>
          <option value="">Todos</option>
          {(subcontractors || []).map((sub) => <option key={sub.id} value={sub.id}>{sub.name} ({sub.rut})</option>)}
        </select>
      </label>
      {hasFilters && <button type="button" className="btn btn--ghost" onClick={onClear}>Limpiar filtros</button>}
    </div>
  );
}

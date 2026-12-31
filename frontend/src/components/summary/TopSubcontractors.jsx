// Ranking: los 5 subcontratistas con más documentos vencidos o rechazados.
import Icon from '@/components/common/Icon';

// items: [{ id, name, rut, count }] | onSelect: recibe el id del subcontratista clicado
export default function TopSubcontractors({ items, onSelect }) {
  // max: mayor cantidad del ranking; con ella se calcula el largo de cada barra
  const max = Math.max(1, ...items.map((item) => item.count));

  return (
    <div className="top-card">
      <h2 className="top-card__title"><Icon name="alert" /> Más documentos vencidos o rechazados</h2>
      {!items.length && <p className="empty">Ningún subcontratista tiene documentos vencidos o rechazados.</p>}
      <ol className="top-list">
        {items.map((item, index) => (
          <li key={item.id} className="top-list__item">
            <span className="top-list__rank" aria-hidden="true">{index + 1}</span>
            <button type="button" className="btn btn--link top-list__name"
              title={`Ver los documentos de ${item.name}`} onClick={() => onSelect(item.id)}>
              {item.name}
            </button>
            <span className="top-list__rut" translate="no">{item.rut}</span>
            <span className="top-list__bar" aria-hidden="true"><span style={{ width: `${(item.count / max) * 100}%` }} /></span>
            <strong className="top-list__count">{item.count}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}

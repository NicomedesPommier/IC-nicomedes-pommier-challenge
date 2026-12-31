// Tarjeta con los dos números del resumen y un acceso directo a los pendientes.
import { formatNumber } from '@/utils/documents';

// total: documentos visibles para el perfil | pending: cuántos faltan por revisar
// onShowPending: filtra el listado para ver solo los pendientes
export default function Overview({ total, pending, onShowPending }) {
  // pendingShare: porcentaje de documentos que siguen pendientes (largo de la barra)
  const pendingShare = total ? Math.round((pending / total) * 100) : 0;

  return (
    <div className="overview">
      <h2 className="overview__title">Resumen</h2>
      <dl className="overview__figures">
        <div>
          <dt>Documentos en total</dt>
          <dd>{formatNumber(total)}</dd>
        </div>
        <div>
          <dt>Pendientes de revisión</dt>
          <dd>{formatNumber(pending)}</dd>
        </div>
      </dl>
      {/* Barra: el tramo de color es la parte pendiente sobre el total */}
      <div className="overview__bar" aria-hidden="true"><span style={{ width: `${pendingShare}%` }} /></div>
      <div className="overview__footer">
        <span>{pendingShare}&nbsp;% por revisar</span>
        <button type="button" className="btn btn--ghost" disabled={!pending} onClick={onShowPending}>
          Ver pendientes
        </button>
      </div>
    </div>
  );
}

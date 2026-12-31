// Botones Aprobar / Rechazar (los usan el listado y el detalle).
import Icon from '@/components/common/Icon';
import { canChangeTo } from '@/utils/documents';

// folio: documento sobre el que actúan | status: su estado actual | busy: hay un cambio en curso
// onChange: recibe el nuevo estado ('approved' o 'rejected')
// aria-label: en el listado hay un par de botones por fila; el folio los distingue al leerlos en voz alta
export default function StatusActions({ folio, status, busy, onChange }) {
  return (
    <div className="status-actions">
      <button type="button" className="btn btn--approve" aria-label={`Aprobar documento ${folio}`}
        disabled={busy || !canChangeTo(status, 'approved')} onClick={() => onChange('approved')}>
        <Icon name="check" size={15} /> Aprobar
      </button>
      <button type="button" className="btn btn--reject" aria-label={`Rechazar documento ${folio}`}
        disabled={busy || !canChangeTo(status, 'rejected')} onClick={() => onChange('rejected')}>
        <Icon name="close" size={15} /> Rechazar
      </button>
    </div>
  );
}

// Fila del listado: datos del documento, enlace al detalle y acciones.
import Link from 'next/link';
import { TYPE_LABELS, formatDate } from '@/utils/documents';
import StatusBadge from './StatusBadge';
import StatusActions from './StatusActions';

// doc: documento con su subcontratista | busy: se está cambiando un estado
// onChangeStatus: recibe (folio, nuevo estado)
export default function DocumentRow({ doc, busy, onChangeStatus }) {
  return (
    <tr>
      <td>
        <Link href={`/documents/${doc.folio}`} className="table__folio" aria-label={`Ver documento ${doc.folio}`}>
          {doc.folio}
        </Link>
      </td>
      <td>{TYPE_LABELS[doc.type] || doc.type}</td>
      <td>
        <span className="table__name">{doc.subcontractor.name}</span>
        {/* Espacio sin corte: "RUT" y el número nunca quedan en líneas distintas */}
        <span className="table__rut" translate="no">RUT&nbsp;{doc.subcontractor.rut}</span>
      </td>
      <td className="table__number">{formatDate(doc.due_date)}</td>
      <td><StatusBadge status={doc.status} /></td>
      <td>
        <StatusActions folio={doc.folio} status={doc.status} busy={busy}
          onChange={(status) => onChangeStatus(doc.folio, status)} />
      </td>
    </tr>
  );
}

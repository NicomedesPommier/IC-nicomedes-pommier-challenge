// Ficha del detalle de un documento, con el formulario para aprobarlo o rechazarlo.
import { TYPE_LABELS, formatDate, formatDateTime } from '@/utils/documents';
import StatusBadge from './StatusBadge';
import ReviewForm from './ReviewForm';

// doc: documento con su subcontratista | busy: hay un cambio en curso o se está cargando otro folio
// onChangeStatus: recibe (folio, nuevo estado, comentario)
export default function DocumentDetail({ doc, busy, onChangeStatus }) {
  // rows: pares [título, valor] que se muestran en la ficha
  const rows = [
    ['Tipo de documento', TYPE_LABELS[doc.type] || doc.type],
    ['Fecha de vencimiento', formatDate(doc.due_date)],
    ['Subcontratista', doc.subcontractor.name],
    ['RUT', doc.subcontractor.rut],
    ['Revisado por', doc.reviewed_by || 'Sin revisar'],
    ['Fecha de revisión', doc.reviewed_at ? formatDateTime(doc.reviewed_at) : 'Sin revisar'],
  ];

  return (
    <section className={`detail ${busy ? 'detail--busy' : ''}`} aria-busy={busy}>
      <header className="detail__header">
        <h2 className="detail__title">Documento folio {doc.folio}</h2>
        <StatusBadge status={doc.status} />
      </header>
      <dl className="detail__grid">
        {rows.map(([title, value]) => (
          <div key={title} className="detail__item">
            <dt>{title}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        {/* Motivo o comentario de la última revisión: ocupa todo el ancho */}
        {doc.review_comment && (
          <div className="detail__item detail__item--wide">
            <dt>Motivo o comentarios de la revisión</dt>
            <dd>{doc.review_comment}</dd>
          </div>
        )}
      </dl>
      <footer className="detail__footer">
        {/* Un vencido no se revisa: en vez del formulario se explica por qué */}
        {doc.status === 'expired' ? (
          <p className="detail__hint">
            Un documento vencido no se puede revisar: el subcontratista debe presentar uno nuevo.
          </p>
        ) : (
          <ReviewForm folio={doc.folio} status={doc.status} busy={busy}
            onChange={(status, comment) => onChangeStatus(doc.folio, status, comment)} />
        )}
      </footer>
    </section>
  );
}

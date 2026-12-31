// Formulario de revisión del detalle: motivo o comentarios + botones Aprobar / Rechazar.
import { useState } from 'react';
import StatusActions from './StatusActions';

// MAX_LENGTH: largo máximo del comentario (el mismo límite que valida el backend)
const MAX_LENGTH = 500;

// folio / status: documento que se revisa y su estado actual | busy: hay un cambio en curso
// onChange: recibe (nuevo estado, comentario)
export default function ReviewForm({ folio, status, busy, onChange }) {
  // comment: texto escrito por el revisor; se envía junto con la decisión
  const [comment, setComment] = useState('');

  return (
    <div className="review-form">
      <label className="field">
        Motivo o comentarios (opcional)
        <textarea name="comment" rows={3} maxLength={MAX_LENGTH} autoComplete="off" value={comment}
          placeholder="Ej.: falta la firma del representante legal…"
          onChange={(event) => setComment(event.target.value)} />
      </label>
      <div className="review-form__footer">
        <span className="review-form__hint">Se guarda junto con tu decisión. {comment.length}/{MAX_LENGTH}</span>
        <StatusActions folio={folio} status={status} busy={busy} onChange={(newStatus) => onChange(newStatus, comment)} />
      </div>
    </div>
  );
}

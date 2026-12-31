// Etiqueta de color con el estado del documento.
import { STATUS_LABELS } from '@/utils/documents';

// status: 'pending' | 'approved' | 'rejected' | 'expired'
export default function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>;
}

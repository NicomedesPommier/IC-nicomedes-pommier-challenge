// Detalle de documento: muestra un documento, permite aprobarlo o rechazarlo con un motivo
// y pasar al folio anterior o siguiente sin volver al listado.
import Link from 'next/link';
import { useRouter } from 'next/router';
import PrivateLayout from '@/components/layout/PrivateLayout';
import ErrorMessage from '@/components/common/ErrorMessage';
import Icon from '@/components/common/Icon';
import Loader from '@/components/common/Loader';
import Notice from '@/components/common/Notice';
import DocumentDetail from '@/components/documents/DocumentDetail';
import DocumentNav from '@/components/documents/DocumentNav';
import { useDocument } from '@/hooks/useDocuments';
import { filtersFromUrl, useSavedListUrl } from '@/hooks/useListUrl';
import { useStatusChange } from '@/hooks/useStatusChange';

export default function DocumentPage() {
  // query.folio: folio tomado de la URL | isReady: la URL ya fue leída
  const { query, isReady } = useRouter();
  // listUrl: URL del listado con sus filtros y página (null mientras se lee)
  // filters: filtros de esa URL; definen cuál es el folio anterior y el siguiente
  const listUrl = useSavedListUrl();
  const filters = filtersFromUrl(listUrl);
  // doc: documento del backend ({ data, loading, error, reload })
  const doc = useDocument(query.folio, filters, isReady && listUrl !== null);
  // statusChange: aprobar/rechazar; al terminar vuelve a pedir el documento.
  // Al pasar a otro folio se borra el aviso del anterior.
  const statusChange = useStatusChange(doc.reload, query.folio);

  return (
    <PrivateLayout>
      <div className="detail-toolbar">
        <Link href={listUrl || '/'} className="back-link"><Icon name="back" size={16} /> Volver al listado</Link>
        {doc.data && (
          <DocumentNav previousFolio={doc.data.previous_folio} nextFolio={doc.data.next_folio}
            filtered={Boolean(filters.status || filters.subcontractorId)} />
        )}
      </div>
      <Notice message={statusChange.notice} />
      <ErrorMessage message={doc.error || statusChange.error} />
      {doc.loading && !doc.data && <Loader text="Cargando documento…" />}
      {/* key: al cambiar de folio o al guardarse una revisión, la ficha se crea de nuevo
          y el campo de comentario queda vacío */}
      {doc.data && (
        <DocumentDetail key={`${doc.data.folio}-${doc.data.reviewed_at}`} doc={doc.data} onChangeStatus={statusChange.change}
          busy={doc.loading || statusChange.changingFolio !== null} />
      )}
    </PrivateLayout>
  );
}

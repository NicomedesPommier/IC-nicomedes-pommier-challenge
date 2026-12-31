// Home: resumen + listado de documentos. Aquí solo se conectan las piezas;
// la lógica está en los hooks y el dibujo en los componentes.
import PrivateLayout from '@/components/layout/PrivateLayout';
import ErrorMessage from '@/components/common/ErrorMessage';
import Notice from '@/components/common/Notice';
import Panel from '@/components/common/Panel';
import Summary from '@/components/summary/Summary';
import DocumentFilters from '@/components/documents/DocumentFilters';
import DocumentTable from '@/components/documents/DocumentTable';
import Pagination from '@/components/documents/Pagination';
import { useDocuments, useSubcontractors, useSummary } from '@/hooks/useDocuments';
import { useListQuery } from '@/hooks/useListQuery';
import { useSaveListUrl } from '@/hooks/useListUrl';
import { useStatusChange } from '@/hooks/useStatusChange';
import { PAGE_SIZE } from '@/services/documentService';

export default function HomePage() {
  // filters: filtros y página leídos de la URL | setFilter / setPage / clearFilters: los cambian en la URL
  const { ready, filters, setFilter, setPage, clearFilters } = useListQuery();
  // Guarda la URL actual para que el detalle pueda volver al mismo punto
  useSaveListUrl();

  // summary, subcontractors, documents: datos del backend ({ data, loading, error, reload })
  const summary = useSummary();
  const subcontractors = useSubcontractors();
  const documents = useDocuments(filters, ready);

  // statusChange: aprobar/rechazar; al terminar refresca el listado y el resumen
  const statusChange = useStatusChange(() => {
    documents.reload();
    summary.reload();
  });

  // filtersBar: filtros que se muestran en la cabecera del panel del listado
  const filtersBar = (
    <DocumentFilters filters={filters} subcontractors={subcontractors.data} onChange={setFilter} onClear={clearFilters} />
  );

  return (
    <PrivateLayout>
      <Summary summary={summary.data} error={summary.error}
        onShowPending={() => setFilter('status', 'pending')}
        onSelectSubcontractor={(id) => setFilter('subcontractor', id)} />
      <Panel title="Documentos" subtitle="Abre un folio para ver su detalle." actions={filtersBar}>
        <Notice message={statusChange.notice} />
        <ErrorMessage message={documents.error || statusChange.error} />
        <DocumentTable documents={documents.data?.items} loading={documents.loading}
          changingFolio={statusChange.changingFolio} onChangeStatus={statusChange.change} />
        <Pagination page={filters.page} total={documents.data?.total || 0} pageSize={PAGE_SIZE} onChange={setPage} />
      </Panel>
    </PrivateLayout>
  );
}

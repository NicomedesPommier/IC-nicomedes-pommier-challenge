// Resumen de la Home: total, pendientes y ranking de subcontratistas.
import ErrorMessage from '@/components/common/ErrorMessage';
import Loader from '@/components/common/Loader';
import Overview from './Overview';
import TopSubcontractors from './TopSubcontractors';

// summary: { total, pending, top_subcontractors } | error: mensaje si falló la carga
// onShowPending: filtra el listado por pendientes
// onSelectSubcontractor: filtra el listado por el subcontratista elegido en el ranking
export default function Summary({ summary, error, onShowPending, onSelectSubcontractor }) {
  if (error) return <ErrorMessage message={error} />;
  if (!summary) return <Loader text="Cargando resumen…" />;

  return (
    <section className="summary" aria-label="Resumen">
      <Overview total={summary.total} pending={summary.pending} onShowPending={onShowPending} />
      <TopSubcontractors items={summary.top_subcontractors} onSelect={onSelectSubcontractor} />
    </section>
  );
}

// Tabla del listado de documentos.
import DocumentRow from './DocumentRow';
import TableSkeleton from './TableSkeleton';

// COLUMNS: títulos de las columnas, en orden
const COLUMNS = ['Folio', 'Tipo', 'Subcontratista y RUT', 'Vencimiento', 'Estado', 'Acciones'];

// documents: filas de la página actual (null en la primera carga) | loading: pidiendo datos
// changingFolio: folio con un cambio en curso | onChangeStatus: recibe (folio, nuevo estado)
export default function DocumentTable({ documents, loading, changingFolio, onChangeStatus }) {
  if (!documents) return <TableSkeleton />;
  if (!documents.length) {
    return <p className="empty">Ningún documento coincide con estos filtros. Prueba con otro estado o subcontratista.</p>;
  }

  return (
    <div className={`table-wrapper ${loading ? 'table-wrapper--loading' : ''}`} aria-busy={loading}>
      <table className="table">
        {/* caption: título de la tabla, solo para lectores de pantalla */}
        <caption className="visually-hidden">Listado de documentos</caption>
        <thead>
          <tr>{COLUMNS.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <DocumentRow key={doc.folio} doc={doc} busy={changingFolio !== null} onChangeStatus={onChangeStatus} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

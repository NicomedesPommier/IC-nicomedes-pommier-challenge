// Filas grises que ocupan el lugar de la tabla mientras llega la primera página.
// Así la pantalla no salta cuando aparecen los datos.
// ROWS: cantidad de filas de relleno
const ROWS = 8;

export default function TableSkeleton() {
  return (
    <div className="skeleton" role="status" aria-label="Cargando documentos…">
      {Array.from({ length: ROWS }, (_, index) => <span key={index} className="skeleton__row" />)}
    </div>
  );
}

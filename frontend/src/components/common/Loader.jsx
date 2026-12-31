// Indicador de carga: círculo girando + texto. text: mensaje que se muestra
// role="status": los lectores de pantalla anuncian que se está cargando
export default function Loader({ text = 'Cargando…' }) {
  return (
    <p className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      {text}
    </p>
  );
}

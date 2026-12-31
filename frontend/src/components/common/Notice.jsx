// Aviso de que una acción resultó bien (p. ej. "Documento 1056 aprobado.").
// Se dibuja siempre, aunque esté vacío: así los lectores de pantalla anuncian el texto cuando aparece.
// message: texto a mostrar (vacío = no se ve nada)
export default function Notice({ message }) {
  return <p className="notice" role="status" aria-live="polite">{message}</p>;
}

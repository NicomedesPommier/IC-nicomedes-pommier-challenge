// Mensaje de error. message: texto a mostrar (si viene vacío no dibuja nada)
export default function ErrorMessage({ message }) {
  if (!message) return null;
  return <p className="error-message" role="alert">{message}</p>;
}

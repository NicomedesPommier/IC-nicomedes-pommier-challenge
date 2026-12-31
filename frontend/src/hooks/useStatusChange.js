// Acción de aprobar o rechazar un documento (la usan el listado y el detalle).
import { useEffect, useState } from 'react';
import { changeStatus } from '@/services/documentService';
import { errorMessage } from '@/services/api';
import { STATUS_LABELS } from '@/utils/documents';

// onDone: función que refresca los datos en pantalla después del intento
// resetKey: cuando cambia (p. ej. al pasar a otro folio) se borran el aviso y el error
// Devuelve { change, changingFolio, notice, error }
export function useStatusChange(onDone, resetKey) {
  // changingFolio: folio que se está cambiando (null si no hay cambio en curso)
  // notice: aviso de éxito ("Documento 1056 aprobado.") | error: mensaje si falló
  const [changingFolio, setChangingFolio] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    setNotice('');
    setError(null);
  }, [resetKey]);

  // change: pide el cambio al backend. comment: motivo o comentario (opcional).
  // Refresca también si falla, porque un error suele significar que otra persona
  // ya cambió el documento y la pantalla quedó vieja.
  const change = async (folio, status, comment) => {
    setChangingFolio(folio);
    setNotice('');
    setError(null);
    try {
      await changeStatus(folio, status, comment);
      setNotice(`Documento ${folio} ${STATUS_LABELS[status].toLowerCase()}.`);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setChangingFolio(null);
      onDone();
    }
  };

  return { change, changingFolio, notice, error };
}

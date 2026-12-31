// Textos, formatos y reglas de los documentos, compartidos por varios componentes.

// STATUS_LABELS: estado del backend (inglés) -> texto visible
export const STATUS_LABELS = {
  pending: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  expired: 'Vencido',
};

// TYPE_LABELS: tipo de documento del backend -> texto visible
export const TYPE_LABELS = {
  F30: 'F30',
  'F30-1': 'F30-1',
  employment_contract: 'Contrato de trabajo',
  payslip: 'Liquidación de sueldo',
  mutual_certificate: 'Certificado de mutual',
};

// Formateadores de Intl para Chile (se crean una vez y se reutilizan).
// DATE_FORMAT usa UTC para que una fecha sin hora no se corra de día según la zona del usuario.
const DATE_FORMAT = new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
});
const NUMBER_FORMAT = new Intl.NumberFormat('es-CL');

// formatDate: '2027-01-31' -> '31-01-2027'
export const formatDate = (isoDate) => DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));

// formatDateTime: fecha y hora ISO del backend -> '31-12-2026, 11:45' en la hora local del usuario
export const formatDateTime = (isoDateTime) => DATE_TIME_FORMAT.format(new Date(isoDateTime));

// formatNumber: 5000 -> '5.000'
export const formatNumber = (number) => NUMBER_FORMAT.format(number);

// canChangeTo: misma regla que el backend. Un vencido no se revisa
// y no tiene sentido pedir el estado que el documento ya tiene.
export const canChangeTo = (currentStatus, newStatus) => currentStatus !== 'expired' && currentStatus !== newStatus;

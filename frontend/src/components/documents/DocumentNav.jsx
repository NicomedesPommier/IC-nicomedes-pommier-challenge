// Botones Anterior / Siguiente del detalle: recorren los folios en el orden del listado.
import Link from 'next/link';
import Icon from '@/components/common/Icon';

// NavLink: enlace a un folio vecino. Si no hay vecino (folio null) se muestra apagado.
// folio: folio de destino | children: contenido del enlace
function NavLink({ folio, children }) {
  if (!folio) return <span className="btn btn--ghost btn--disabled" aria-disabled="true">{children}</span>;
  return <Link href={`/documents/${folio}`} className="btn btn--ghost">{children}</Link>;
}

// previousFolio / nextFolio: folios vecinos según los filtros del listado (null si no hay)
// filtered: el listado tenía filtros aplicados (cambia el texto de ayuda)
export default function DocumentNav({ previousFolio, nextFolio, filtered }) {
  return (
    <nav className="document-nav" aria-label="Recorrer documentos">
      <span className="document-nav__hint">{filtered ? 'Según los filtros del listado' : 'En el orden del listado'}</span>
      <NavLink folio={previousFolio}><Icon name="back" size={16} /> Anterior</NavLink>
      <NavLink folio={nextFolio}>Siguiente <Icon name="forward" size={16} /></NavLink>
    </nav>
  );
}

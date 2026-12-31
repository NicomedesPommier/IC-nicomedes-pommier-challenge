// Tarjeta con título que agrupa una sección de la página.
// title: título | subtitle: texto secundario (opcional)
// actions: elementos a la derecha del título (p. ej. los filtros) | children: contenido
export default function Panel({ title, subtitle, actions, children }) {
  return (
    <section className="panel">
      <header className="panel__header">
        <div>
          <h2 className="panel__title">{title}</h2>
          {subtitle && <p className="panel__subtitle">{subtitle}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

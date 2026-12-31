// Íconos de la app dibujados en SVG (sin librerías externas).
// ICONS: nombre del ícono -> trazo que lo dibuja
const ICONS = {
  shield: 'M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3zm-3 9l2 2 4-4',
  document: 'M7 3h7l5 5v13H7V3zm7 0v5h5M10 13h6M10 17h6',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-14v5l3 2',
  alert: 'M12 4l9 16H3l9-16zm0 6v4m0 3v.01',
  logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h9',
  back: 'M15 6l-6 6 6 6',
  forward: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
  close: 'M6 6l12 12M18 6L6 18',
};

// name: clave de ICONS | size: ancho y alto en píxeles
export default function Icon({ name, size = 18 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

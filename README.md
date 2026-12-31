# Control de documentos de cumplimiento

App full stack para revisar los documentos de cumplimiento que los subcontratistas presentan a una empresa. Autenticación y autorización construidas desde cero, sin librerías de auth.

El enunciado original está en [docs/DESAFIO.md](docs/DESAFIO.md).

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (React 19), axios, SCSS |
| Backend | Python 3.12, FastAPI |
| Persistencia | MongoDB 8 |

## Cómo levantar el proyecto

Requisito: Docker.

```bash
docker compose up --build
```

- App: http://localhost:3000
- API (Swagger): http://localhost:8000/docs

El primer arranque carga el seed solo: 200 subcontratistas, 5.000 documentos y los 3 usuarios. En los siguientes arranques detecta que ya hay datos y no hace nada.

Para entrar rápido: usuario **`admin`**, contraseña **`admin`**.

| Perfil | Usuario | Contraseña | Qué ve |
|---|---|---|---|
| Admin base (demostración) | admin | `admin` | Los 5.000 documentos |
| Admin | admin@challenge.ai | `MyChallenge2026$1` | Los 5.000 documentos |
| Revisor | revisor@challenge.ai | `MyChallenge2026$1` | Los 1.234 documentos de su cartera (50 subcontratistas) |

Los dos últimos son los usuarios que pide el enunciado. El admin base es un atajo para probar la app: una contraseña así solo es aceptable en una demo.

Comandos útiles:

```bash
docker compose exec backend pytest                       # tests de integración
docker compose exec backend python -m app.seed --reset   # volver a cargar los datos desde cero
docker compose down -v                                   # apagar y borrar la base
```

## Estructura

La regla en todo el proyecto: archivos cortos con una sola responsabilidad, y un comentario antes de cada bloque que dice qué hace y qué es cada variable. Si algo falla, se encuentra leyendo pocas líneas.

```
backend/
  app/
    main.py            Crea la app y conecta las rutas
    config.py          Variables de entorno
    db.py              Conexión, colecciones e índices
    security.py        Hash de contraseñas y JWT
    deps.py            Obtiene la sesión y el usuario de cada request
    schemas.py         Formas de entrada y salida de la API
    seed.py            Carga de datos
    routers/           Rutas HTTP (auth, documents): solo reciben y responden
    services/          Lógica (sessions, throttle, documents)
  tests/               Tests de integración
frontend/
  src/
    pages/             Una página por vista; solo conectan hooks con componentes
    components/        Piezas visuales, sin lógica de datos
    hooks/             Toda la lógica: sesión, datos, filtros, cambio de estado
    services/          Llamadas HTTP con axios
    styles/            SCSS separado en base/, components/ y pages/
    proxy.js           Redirección a /login cuando no hay sesión
```

Por ejemplo, [frontend/src/pages/index.jsx](frontend/src/pages/index.jsx) (la Home) no tiene lógica propia: llama a `useListQuery`, `useDocuments`, `useSummary` y `useStatusChange`, y pasa los resultados a `Summary`, `DocumentFilters`, `DocumentTable` y `Pagination`.

## Decisiones técnicas

### Autenticación

**JWT con sesión en el servidor.** El login crea un documento en la colección `sessions` y firma un JWT (HS256) que lleva el id de esa sesión (`sid`). En cada request el backend verifica la firma y el vencimiento, y además comprueba que la sesión siga existiendo. El logout borra la sesión, así que el token deja de servir al instante aunque no haya vencido.

- *Qué cuesta:* una lectura a Mongo por request (por `_id`, la más barata que hay). Se pierde el "sin estado" del JWT puro, pero el enunciado pide revocación real, y un JWT puro no se puede revocar.
- *Alternativa descartada:* lista negra de tokens revocados. Es el mismo costo por request, y la lista blanca de sesiones permite además cerrar una sesión puntual o todas las de un usuario.
- Un índice TTL borra solas las sesiones vencidas.
- El rol y la cartera del usuario no van en el token: se leen de la base en cada request. Si cambian los permisos, aplican de inmediato.

**El JWT viaja en una cookie `httpOnly`, no en `localStorage`.** JavaScript no puede leerla, así que un XSS no puede robar el token. Para que la cookie sea del mismo origen, Next reenvía `/api/*` al backend (`rewrites`); el navegador solo habla con `localhost:3000` y no hay que abrir CORS.

- *CSRF:* la cookie es `SameSite=Lax` y la API solo acepta JSON, así que otro sitio no puede hacer un POST con la cookie del usuario.
- `Secure` se activa con `COOKIE_SECURE=true` (en local se usa HTTP).

**Contraseñas con argon2id** (`argon2-cffi`), el algoritmo que hoy recomienda OWASP.

**El login no revela información.** Email inexistente y contraseña incorrecta devuelven el mismo `401`. Cuando el email no existe, igual se verifica contra un hash falso para que la respuesta tarde lo mismo.

**Freno a la fuerza bruta.** Tras 5 intentos fallidos, ese email queda bloqueado 15 minutos (`429`). Es por email y no por IP: es simple, pero permite que alguien bloquee a propósito la cuenta de otro (ver "Qué dejé fuera").

**Detalles del JWT:** el algoritmo está fijo al verificar (rechaza `alg: none` y cambios de algoritmo), `exp`, `sub` y `sid` son obligatorios, y `JWT_SECRET` no tiene valor por defecto en el código: si falta, el backend no arranca.

**Rutas protegidas en dos capas.** `proxy.js` de Next redirige a `/login` si no hay cookie, pero solo por experiencia de usuario. La seguridad real está en el backend: todas las rutas salvo el login exigen sesión válida. Un `401` además borra la cookie, para que el navegador no se quede con un token muerto.

### Autorización

**El subconjunto del revisor es una cartera de subcontratistas.** El seed le asigna 1 de cada 4 (`sub-004`, `sub-008`, ...: 50 de 200) y la guarda en el documento del usuario, así que es la misma en cada inicio de sesión. Elegí este criterio porque se parece al caso real: un revisor tiene asignadas ciertas empresas.

**Un solo punto de control.** La función `scope_filter` en [backend/app/services/documents.py](backend/app/services/documents.py) traduce el usuario a un filtro de Mongo, y todas las consultas (listado, resumen, ranking, detalle, cambio de estado, filtro de subcontratistas) lo usan. No hay ninguna consulta de documentos que no pase por ahí.

**Fuera de la cartera se responde `404`, no `403`.** Así el revisor no puede averiguar qué folios existen.

### Datos y consultas

- **Sin N+1 en el listado.** Cada fila muestra nombre y RUT del subcontratista. Se trae la página de documentos y luego todos sus subcontratistas en una sola consulta (`$in`): una consulta extra por página, no una por fila.
- **Índices** pensados para el listado: `(status, folio)` y `(subcontractor_id, status, folio)`, más `folio` único.
- **Paginación por offset** (`skip`/`limit`). Con 5.000 documentos es suficiente y permite saltar de página.
- **`due_date` se guarda como texto `YYYY-MM-DD`,** igual que en los datos de ejemplo. Mongo no tiene tipo "solo fecha"; como texto ISO se ordena bien y no hay problemas de zona horaria.
- **Seed determinista** (semilla fija): siempre genera los mismos datos, con RUT de dígito verificador válido. El reparto de documentos entre subcontratistas es desigual a propósito, para que el ranking del resumen tenga sentido.

### Cambio de estado

- Solo se puede pedir `approved` o `rejected`.
- Se puede corregir una decisión (aprobado ↔ rechazado), porque equivocarse de botón es fácil.
- Un documento **vencido no se puede revisar**: lo correcto es que el subcontratista presente uno nuevo. Responde `409`.
- **El cambio es atómico.** La condición de estado va dentro del mismo `find_one_and_update`, así dos revisores a la vez no se pisan: el segundo recibe `409` y la pantalla se refresca.
- Se guarda quién revisó, cuándo y su motivo o comentario (`reviewed_by`, `reviewed_at`, `review_comment`).
- **El motivo es opcional.** Se escribe en el detalle, junto a los botones. No lo hice obligatorio porque el enunciado pide que aprobar o rechazar desde el listado sea una acción simple, de un clic.
- **Recorrer folios desde el detalle.** Los botones Anterior y Siguiente siguen el orden y los filtros del listado: con el filtro "Pendiente" se puede revisar un documento tras otro sin volver al listado. Los folios vecinos los calcula el backend con el mismo `scope_filter`, así que tampoco sacan al revisor de su cartera.
- Al arrancar, el backend marca como vencidos los pendientes cuya fecha ya pasó.

### Frontend

- **Los filtros y la página viven en la URL** (`/?status=pending&subcontractor=sub-004&page=3`). Es la única fuente de verdad: volver del detalle, usar el botón atrás, recargar o compartir el enlace dejan el listado igual. El enlace "Volver al listado" del detalle usa la última URL del listado, guardada en `sessionStorage`.
- **Pages Router de Next.** Todas las vistas están detrás del login y piden sus datos desde el navegador con axios, así que no se aprovecharían los Server Components. A cambio, la carpeta `pages/` calza directo con la estructura del proyecto.
- **Sin librería de estado ni de fetching.** Un hook propio y corto (`useFetch`) cubre carga, error, recarga y descarta respuestas viejas cuando se cambian filtros rápido.
- **El logout recarga la página completa,** para que no quede en memoria ningún dato del usuario que salió.
- **Un interceptor de axios** lleva al login ante cualquier `401` (sesión vencida o revocada desde otro lado).

## Tests

31 tests de integración en [backend/tests/](backend/tests/). Corren contra la app real y un MongoDB real, en una base aparte (`challenge_test`) que se recrea antes de cada test. No usé mocks: lo que quiero probar es justamente que la firma del JWT, la sesión en Mongo y los filtros de las consultas funcionan juntos.

Elegí qué testear preguntándome qué es lo más caro si falla:

| Qué se prueba | Por qué |
|---|---|
| Tras el logout, el mismo token ya no sirve | Es el requisito central de la autenticación |
| Tokens falsos, vencidos, sin firma o sin sesión dan `401` | Nadie debe entrar fabricando un token |
| Todas las rutas privadas dan `401` sin sesión | Una ruta olvidada es una fuga |
| Login: mismo error para email o contraseña mala, y bloqueo tras 5 fallos | No dar pistas ni permitir fuerza bruta |
| El revisor no ve ni modifica nada fuera de su cartera, por ninguna ruta | El error de autorización típico es proteger el listado y olvidar el detalle o el cambio de estado |
| Resumen y filtros respetan el perfil y coinciden con la base | Los totales también filtran información |
| Filtros combinados y paginación sin filas repetidas | Es el uso principal de la Home |
| Reglas del cambio de estado (`409`, `422`, `404`) | Un estado inválido en un sistema de cumplimiento es un dato corrupto |
| El motivo se guarda con la revisión y se reemplaza en la siguiente | Un motivo viejo junto a una decisión nueva sería información falsa |
| Anterior y Siguiente respetan los filtros y la cartera del revisor | Es una ruta más por la que podría filtrarse un folio ajeno |

No hay tests de frontend en el repositorio. El flujo completo (login, filtros, paginación, detalle, aprobar, volver, logout y ambos perfiles) lo verifiqué con un navegador headless manejado por script durante el desarrollo.

## Qué dejé fuera y qué haría con más tiempo

- **Refresh tokens.** Hoy hay una sola sesión de 8 horas. Con más tiempo: token de acceso corto y refresh con rotación.
- **Bloqueo de login más fino.** Combinar email + IP y usar espera creciente, para que no se pueda bloquear la cuenta de otra persona.
- **Token anti-CSRF explícito.** `SameSite=Lax` cubre los navegadores actuales; un token adicional sería defensa en profundidad.
- **Gestión de sesiones.** "Cerrar todas mis sesiones" y listado de dispositivos; el modelo de datos ya lo permite.
- **Historial de auditoría.** Hoy solo se guarda la última revisión. Falta una colección con cada cambio (hoy una revisión nueva reemplaza el motivo anterior) y exigir el motivo al rechazar.
- **Vencimiento automático.** El paso de pendiente a vencido corre solo al arrancar. Debería ser una tarea diaria.
- **Tests de frontend.** Pruebas end-to-end con Playwright dentro del repositorio y en CI.
- **CI.** GitHub Actions que corra los tests en cada push.
- **TypeScript** en el frontend, generando los tipos desde el OpenAPI de FastAPI.
- **Buscador de subcontratistas.** Con 200 opciones, un `select` simple alcanza justo; con más haría falta autocompletar.
- **Paginación por cursor,** si el volumen creciera mucho más allá de los 5.000 documentos.
- **Producción.** HTTPS, `COOKIE_SECURE=true`, secretos en un gestor, MongoDB con usuario y contraseña, y una imagen del backend sin las dependencias de test.

## Cómo trabajé

Desarrollé el proyecto con Claude Code como asistente. Para revisar y pulir el frontend usé dos skills (registradas en [skills-lock.json](skills-lock.json); su código no se sube al repositorio): Web Design Guidelines de Vercel (accesibilidad, formularios, foco, formatos) e Impeccable (jerarquía, contraste, estados y consistencia visual). Cada parte se verificó antes de darla por buena: tests de integración contra MongoDB real, prueba del flujo completo en navegador y arranque desde cero con `docker compose up`.

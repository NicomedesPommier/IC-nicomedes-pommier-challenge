# Desafío técnico para postulante: Autenticación desde cero

Gracias por avanzar en el proceso. Este desafío parece simple, pero esconde muchas decisiones: autenticación y autorización construidas desde cero. Es full stack: evaluamos backend y frontend por igual.

Más que la cantidad de código, nos interesa cómo piensas y cómo trabajas. ¿Cómo configuras tus herramientas? ¿Qué usas para simplificar tu desarrollo, tu discovery y el resto de tu proceso? Esperamos una forma de trabajar lo más 2026 posible, por decirlo de alguna manera. Por eso puedes usar IA libremente: evaluamos cómo pensaste la solución, no quién tecleó.

## Qué vas a construir

Una app para llevar el control de los documentos de cumplimiento que los subcontratistas presentan a una empresa ficticia. Tiene tres vistas:

| Vista | Qué hace |
|---|---|
| **Login** | Es la única ruta pública. |
| **Home** | Muestra los datos del usuario, el resumen y el listado de documentos. Permite cerrar sesión. |
| **Detalle de documento** | Muestra un documento y permite cambiar su estado. |

No se requieren mantenedores ni pantallas de administración.

## Perfiles y usuarios

| Perfil | Usuario | Qué ve |
|---|---|---|
| **Admin** | admin@challenge.ai | Todos los documentos. |
| **Revisor** | revisor@challenge.ai | Solo un subconjunto de esos documentos. |

Ambos usan la misma contraseña: `MyChallenge2026$1`.

El criterio para elegir el subconjunto no importa. Puedes definir uno arbitrario, siempre que se aplique de forma consistente cada vez que el usuario inicia sesión.

## Datos

Usuarios, documentos y subcontratistas vienen de un seed: un seeder, un script o un dump de base de datos.

| Entidad | Campos | Mínimo en el seed |
|---|---|---|
| **Documento** | Folio, tipo, fecha de vencimiento, estado y subcontratista. | 5.000 |
| **Subcontratista** | Al menos nombre y RUT. | 200 |
| **Usuario** | Los dos usuarios de la tabla anterior. | 2 |

- **Tipos de documento**, por ejemplo: F30, F30-1, contrato de trabajo, liquidación de sueldo o certificado de mutual.
- **Estados:** pendiente, aprobado, rechazado o vencido.

En [`datos-ejemplo.json`](datos-ejemplo.json) hay dos subcontratistas y cinco documentos de muestra para que tengas con qué partir. Los campos y los estados están en inglés (pending, approved, rejected, expired). El resto es tuyo.

## La Home

- **Resumen:** total de documentos, cantidad de documentos pendientes de revisión y los 5 subcontratistas con más documentos vencidos o rechazados.
- **Listado:** paginado, con nombre y RUT del subcontratista en cada fila.
- **Filtros:** por estado y por subcontratista.
- **Navegación:** al entrar al detalle de un documento y volver, el listado conserva los filtros y la página en que estaba el usuario.
- **Cambio de estado:** una acción simple para aprobar o rechazar un documento, disponible tanto en el listado como en el detalle.

Todo lo anterior respeta el perfil.

## Reglas técnicas

### Stack

| Capa | Tecnología |
|---|---|
| **Frontend** | Next.js (react), con axios como cliente HTTP. |
| **Backend** | Go/Gin o Python (FastAPI). |
| **Persistencia** | MongoDB. |

### Autenticación

- Autenticación con JWT. El backend debe poder revocar sesiones: un logout invalida la sesión en el servidor, no solo en el cliente. Cómo lo implementas es decisión tuya.
- **No puedes** usar librerías de autenticación (BetterAuth, NextAuth/Auth.js, Clerk, Supabase Auth, Firebase Auth, etc.).
- **Sí puedes** usar librerías de bajo nivel: hashing (bcrypt/argon2) y una librería para firmar y verificar JWT.

## Entregables

1. **Repositorio público en GitHub**, con el nombre `IC-<nombre>-<apellido>-challenge` (por ejemplo, `IC-camila-rojas-challenge`).
2. **Un `README`** que incluya:
    - Cómo levantar el proyecto.
    - Decisiones técnicas: qué decidiste y por qué.
    - Qué dejaste fuera y qué harías con más tiempo.
3. **Tests de integración del backend.** No medimos cobertura: nos interesa qué decidiste testear y por qué.

**Obligatorio:** el proyecto debe levantar de forma simple. Lo ideal es que baste con un `docker compose up`.

**Cuando termines:** envíame un correo a [esteban.sanchez@iconstruye.com](mailto:esteban.sanchez@iconstruye.com) con el asunto `IC challenge [Nombre y apellido]` y el enlace a tu repositorio de GitHub. Vuelve a adjuntar tu currículum e incluye tu perfil de LinkedIn por favor.

## Plazo

Tienes hasta 4 días desde que recibes el desafío. No buscamos algo perfecto; buscamos decisiones conscientes.

## Qué sigue

1. Revisamos tu repositorio.
2. Si todo va bien, tenemos una entrevista corta para que nos cuentes cómo pensaste la solución.
3. Entrevista final.

Según el resultado del desafío, también podemos pasar directo a la entrevista final. Siempre damos feedback en caso de que decidamos no avanzar.

Si tienes dudas, escríbeme a [esteban.sanchez@iconstruye.com](mailto:esteban.sanchez@iconstruye.com). Te deseamos mucha suerte y éxito.

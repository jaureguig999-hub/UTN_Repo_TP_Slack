# Documentación del Backend — API de Espacios de Trabajo (estilo Slack)

> API REST desarrollada con **Node.js, Express 5 y MongoDB (Mongoose)** para el Trabajo Integrador Final Full Stack (UTN).

- **API desplegada (Vercel):** `https://utnrepotpslack-backend.vercel.app`
- **Documentación Swagger / OpenAPI:** `https://utnrepotpslack-backend.vercel.app/api/docs`
- **Frontend desplegado (Vercel):** `https://utn-repo-tp-slack.vercel.app`
- **Colección de Postman:** [SLACK API.postman_collection.json](./docs/SLACK%20API.postman_collection.json)

---

## 1. Alcance e Implementación

- **Autenticación y seguridad (`/api/auth` y `/api/users/me`)**
  - Registro de usuarios con contraseña hasheada con `bcrypt` (12 rondas).
  - Envío de correo de verificación mediante `nodemailer` (Gmail) con token JWT de 7 días.
  - Endpoint público de verificación de cuenta (`GET /api/auth/verify-email`) y reenvío de verificación (`GET /api/auth/verify-email/:email/resend`).
  - Recuperación y restablecimiento de contraseña (`POST /api/auth/forgot-password` y `POST /api/auth/reset-password` con JWT de 1 hora y `purpose: 'password_reset'`).
  - Inicio de sesión (`POST /api/auth/login`) que valida cuenta activa + email verificado y devuelve un JWT con expiración de 24 horas.
  - Consulta de perfil del usuario autenticado (`GET /api/users/me`), protegida por JWT y sin exponer `password`.
- **Espacios de trabajo (`/api/workspaces`)**
  - Listado de workspaces del usuario autenticado con sus miembros (`GET /api/workspaces`).
  - Creación de workspace asignando automáticamente al creador el rol `owner` (`POST /api/workspaces`).
  - Detalle (`GET /:workspace_id`), edición (`PUT /:workspace_id`, roles `owner`/`admin`) y eliminación en cascada (`DELETE /:workspace_id`, rol `owner` — elimina miembros, canales y mensajes asociados).
- **Miembros (`/api/workspaces/:workspace_id/members`)**
  - Listado de miembros (`GET`), alta por email con asignación de rol (`POST`, `owner` puede asignar `admin`/`user` y `admin` solo `user`) y baja de miembro (`DELETE /:member_id`, respetando jerarquía de roles y protegiendo al `owner`).
- **Canales (`/api/workspaces/:workspace_id/channels`)**
  - CRUD completo: listar (`GET`), detalle (`GET /:channel_id`), crear (`POST`), actualizar (`PUT /:channel_id`) y eliminar en cascada con sus mensajes (`DELETE /:channel_id`). Creación/edición/eliminación restringidas a `owner` y `admin`.
- **Mensajes de canal (`/api/workspaces/:workspace_id/channels/:channel_id/messages`)**
  - Listar mensajes cronológicamente (`GET`, populando autor sin `password`), enviar mensaje (`POST`), editar mensaje propio (`PUT /:message_id`, solo autor) y eliminar mensaje (`DELETE /:message_id`, autor, `owner` o `admin`).

---

## 2. Stack Tecnológico y Arquitectura en Capas

| Componente | Tecnología |
|---|---|
| Runtime | Node.js (ES Modules, `type: module`) |
| Framework HTTP | Express 5 |
| Base de datos | MongoDB Atlas + Mongoose |
| Autenticación | JWT (`jsonwebtoken`, expiración 24h) |
| Encriptación | `bcrypt` (passwords) + `node:crypto` AES-256-GCM (logger) |
| Emails | `nodemailer` (Gmail App Password) |
| Documentación | `swagger-jsdoc` + `swagger-ui-express` + Postman Collection JSON |
| Deploy | Vercel (`vercel.json` con `@vercel/node`, exporta `app` en `src/main.js`) |

```text
Backend/
├── docs/
│   └── SLACK API.postman_collection.json
├── scripts/
│   └── descifrar-log-db.js
├── src/
│   ├── main.js                  → App Express, CORS, conexión MongoDB, routers y export para Vercel
│   ├── config/                  → environment.config.js, mongo.config.js, mailer.config.js
│   ├── routes/                  → auth.router.js, user.router.js, workspace.router.js, channels.router.js, channelMessages.router.js
│   ├── controllers/             → auth, user, workspace, channel, channelMessage (HTTP req/res)
│   ├── services/                → auth, user, workspace, channel, channelMessage (lógica de negocio)
│   ├── repositories/            → user, workspace, member, channel, channelMessage (acceso a MongoDB)
│   ├── models/                  → user, workspace, member, channel, channelMessage, requestLog
│   ├── middlewares/             → auth.middleware.js, workspace.middleware.js, logger.middleware.js, error.middleware.js
│   ├── docs/                    → openapi.config.js
│   └── utils/                   → ServerError, bcrypt.util.js, email-templates.js, logger-crypto.util.js
├── .env.example
├── package.json
└── vercel.json
```

---

## 3. Middlewares

### Globales (en `src/main.js`)
1. `cors({ origin })`: habilita peticiones desde `URL_FRONTEND` y `URL_BACKEND`.
2. `express.json()`: parsea bodies JSON.
3. Conexión a MongoDB (`connectMongoDB()`): cachea la promesa de conexión (patrón serverless) y devuelve `503` si falla.
4. `loggerMiddleware`: registra cada consulta en `RequestLog` cifrando bodies de escritura y excluyendo datos sensibles de `/api/auth`.
5. `errorHandlerMiddleware`: centraliza `ServerError` (`error.status`), JSON inválido (`400`), `CastError` (`400`), `ValidationError` (`400`), clave duplicada `11000` (`409`) y errores inesperados (`500`).

### Por ruta
- **`authMiddleware`**: exige `Authorization: Bearer <token>`, verifica firma y expiración del JWT e inyecta `request.user`.
- **`workspaceMiddleware(valid_roles)`**: valida `ObjectId`, verifica que el workspace exista (`404`), que `request.user` sea miembro (`403`) y que su rol esté en `valid_roles` (`403`).

---

## 4. Documentación de Endpoints

Leyenda: 🌐 Público · 🔐 `authMiddleware` (JWT) · 🏢 `workspaceMiddleware(roles)`

### Salud (`/`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/` | 🌐 | Verifica que la API esté activa (`200`). |

### Autenticación (`/api/auth`)
| Método | Ruta | Acceso | Body / Query | Descripción |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | 🌐 | Body: `{ username, email, password }` | Crea usuario con password bcrypt y envía mail de verificación (`201`). |
| `POST` | `/api/auth/login` | 🌐 | Body: `{ email, password }` | Valida credenciales, usuario activo y email verificado; devuelve `{ data: { auth_token } }` (expira en `24h`). |
| `GET` | `/api/auth/verify-email` | 🌐 | Query: `?verification_token=...` | Verifica el token y marca `email_verificado: true`. |
| `GET` | `/api/auth/verify-email/:email/resend` | 🌐 | Param: `:email` | Reenvía correo de verificación con respuesta uniforme anti-enumeración. |
| `POST` | `/api/auth/forgot-password` | 🌐 | Body: `{ email }` | Envía enlace de restablecimiento de contraseña (JWT 1h). |
| `POST` | `/api/auth/reset-password` | 🌐 | Body: `{ reset_token, password }` | Valida token `password_reset` y guarda la nueva contraseña hasheada. |

### Usuarios (`/api/users`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/users/me` | 🔐 | Devuelve los datos del usuario autenticado (`_id`, `nombre`, `email`, etc., sin `password`). |

### Espacios de Trabajo (`/api/workspaces`)
| Método | Ruta | Acceso | Body | Descripción |
|---|---|---|---|---|
| `GET` | `/api/workspaces` | 🔐 | — | Lista todos los workspaces donde el usuario es miembro junto a sus miembros. |
| `POST` | `/api/workspaces` | 🔐 | `{ name, description? }` | Crea un workspace (`name` máx 30, `description` máx 200) y asigna rol `owner` al creador (`201`). |
| `GET` | `/api/workspaces/:workspace_id` | 🔐 🏢 `[]` | — | Obtiene el detalle de un workspace si el usuario es miembro. |
| `PUT` | `/api/workspaces/:workspace_id` | 🔐 🏢 `['owner','admin']` | `{ name, description }` | Actualiza nombre y descripción del workspace y devuelve el documento actualizado. |
| `DELETE` | `/api/workspaces/:workspace_id` | 🔐 🏢 `['owner']` | — | Elimina el workspace, sus miembros, canales y mensajes en cascada. |

### Miembros (`/api/workspaces/:workspace_id/members`)
| Método | Ruta | Acceso | Body | Descripción |
|---|---|---|---|---|
| `GET` | `/api/workspaces/:workspace_id/members` | 🔐 🏢 `[]` | — | Lista los miembros del workspace (`member_id`, `user_id`, `member_nombre`, `member_rol`). |
| `POST` | `/api/workspaces/:workspace_id/members` | 🔐 🏢 `['admin','owner']` | `{ email, rol }` | Agrega un usuario registrado al workspace (`owner` asigna `admin`/`user`; `admin` solo `user`). |
| `DELETE` | `/api/workspaces/:workspace_id/members/:member_id` | 🔐 🏢 `['owner','admin']` | — | Quita un miembro del workspace (no permite quitar al `owner`). |

### Canales (`/api/workspaces/:workspace_id/channels`)
| Método | Ruta | Acceso | Body | Descripción |
|---|---|---|---|---|
| `GET` | `/api/workspaces/:workspace_id/channels` | 🔐 🏢 `[]` | — | Lista los canales del workspace. |
| `GET` | `/api/workspaces/:workspace_id/channels/:channel_id` | 🔐 🏢 `[]` | — | Obtiene el detalle de un canal verificando pertenencia al workspace. |
| `POST` | `/api/workspaces/:workspace_id/channels` | 🔐 🏢 `['owner','admin']` | `{ name, description? }` | Crea un canal (`name` máx 50, `description` máx 1000). |
| `PUT` | `/api/workspaces/:workspace_id/channels/:channel_id` | 🔐 🏢 `['owner','admin']` | `{ name, description? }` | Actualiza nombre y descripción del canal. |
| `DELETE` | `/api/workspaces/:workspace_id/channels/:channel_id` | 🔐 🏢 `['owner','admin']` | — | Elimina el canal y todos sus mensajes. |

### Mensajes de Canal (`/api/workspaces/:workspace_id/channels/:channel_id/messages`)
| Método | Ruta | Acceso | Body | Descripción |
|---|---|---|---|---|
| `GET` | `/.../messages` | 🔐 🏢 `[]` | — | Lista los mensajes del canal ordenados cronológicamente (con autor populado sin `password`). |
| `POST` | `/.../messages` | 🔐 🏢 `[]` | `{ content }` | Crea un mensaje en el canal (`content` máx 2000 caracteres). |
| `PUT` | `/.../messages/:message_id` | 🔐 🏢 `[]` | `{ content }` | Edita un mensaje (restringido al autor del mensaje; marca `editado: true`). |
| `DELETE` | `/.../messages/:message_id` | 🔐 🏢 `[]` | — | Elimina un mensaje (permitido al autor, `owner` o `admin`). |

---

## 5. Variables de Entorno y Ejecución Local

Creá un archivo `Backend/.env` a partir de [Backend/.env.example](./.env.example):

```env
PORT=8080
MONGO_DB_URI=TU_MONGO_URI
MONGO_DB_NAME=slack_utn
JWT_SECRET_KEY=TU_CLAVE_SECRETA_JWT
GMAIL_USER=tu_email@gmail.com
GMAIL_PASSWORD=tu_app_password_de_16_caracteres
URL_BACKEND=http://localhost:8080
URL_FRONTEND=http://localhost:5173
LOGGER_PRIVATE_KEY=TU_CLAVE_PRIVADA_LOGGER
```

### Comandos
```bash
npm install
npm run dev    # desarrollo con --watch
npm start      # ejecucion tradicional
```

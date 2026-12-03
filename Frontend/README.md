# Documentación del Frontend — TeamSpace (React + Vite)

> Interfaz web responsiva (`320px` a `2000px`) desarrollada con **React 19, Vite 8 y React Router 8**, integrada completamente con la API REST del Backend.

- **Aplicación web desplegada (Vercel):** `https://utn-teamspace.vercel.app`
- **API Backend consumida:** `https://utnrepotpslack-backend.vercel.app`

---

## 1. Funcionalidades y Pantallas Implementadas

### Pantallas Públicas
- **`/login`** (`LoginScreen`): inicio de sesión con validación de credenciales, manejo de errores y almacenamiento de `auth_token` en `localStorage`.
- **`/register`** (`RegisterScreen`): registro de cuenta nueva con aviso para confirmar el correo electrónico.
- **`/verify-email`** (`VerifyEmailScreen`): procesa el parámetro `?verification_token=...` del enlace recibido por correo y activa la cuenta.
- **`/resend-email-verification`** (`ResendEmailVerificationScreen`): reenvía el correo de verificación.
- **`/forgot-password`** (`ForgotPasswordScreen`): solicita el enlace de restablecimiento de contraseña.
- **`/reset-password`** (`ResetPasswordScreen`): procesa `?reset_token=...`, valida confirmación de contraseña y actualiza la clave.

### Pantallas Protegidas (`AuthMiddleware` + JWT)
- **`AppHeader` (cabecera global):** incluye botón marcado `← Mis espacios` y un **menú desplegable de perfil** al hacer clic en tu avatar/nombre que muestra los datos reales de `GET /api/users/me` (nombre, email, estado de verificación, fecha de ingreso) junto al botón **Cerrar sesión**.
- **`/` y `/home`** (`HomeScreeen`): saludo personalizado y listado de espacios de trabajo con sus miembros (`WorkspaceList`).
- **`/workspaces/new`** (`CreateWorkspaceScreen`): formulario para crear un nuevo espacio de trabajo (validación de longitud máxima: nombre 30 caracteres, descripción 200).
- **`/workspace/:workspace_id` y `/workspace/:workspace_id/:channel_id`** (`WorkspaceScreen`):
  - **Barra lateral de Canales (`ChannelSidebar`):** fija a la izquierda en escritorio, lista scrolleable de canales y creación rápida (`owner`/`admin`).
  - **Modal de Miembros:** accesible desde `Miembros (N)`, con el formulario **Agregar miembro** fijo en la parte superior y la lista de miembros con scroll interno debajo (`owner`/`admin` pueden agregar y quitar según jerarquía).
  - **Modal de Info del espacio:** detalle del workspace, edición (`owner`/`admin`) y eliminación en cascada (`owner`).
  - **Mensajería del Canal (`ChannelChat`):** lectura cronológica de mensajes, envío con `Enter` o botón, edición inline de mensajes propios, eliminación (autor, `owner` o `admin`), y botón manual **`↻ Actualizar`** (pensado para arquitectura HTTP REST sin WebSockets en Vercel Serverless).

---

## 2. Diseño Responsivo (320px a 2000px)

- **Escritorio (`> 720px` hasta `2000px`):** diseño de 2 columnas limpias (sidebar de canales fijo + área de chat principal) con modales dedicados para Miembros e Info del espacio.
- **Móvil (`320px` – `720px`):** flujo directo por pantallas completas:
  - Sin canal seleccionado: barra del espacio + lista blanca compacta de canales.
  - Al tocar un canal: vista de chat a pantalla completa con botón `← Canales` para volver y barra de escritura fija abajo.

---

## 3. Estructura del Proyecto

```text
Frontend/
├── public/
├── src/
│   ├── App.jsx                  → Definición de rutas públicas y protegidas
│   ├── main.jsx                 → Punto de entrada React + BrowserRouter
│   ├── globals.css              → Variables CSS de marca y estilos base
│   ├── Components/
│   │   ├── Alert/               → Alertas inline de éxito, info y error
│   │   ├── AppHeader/           → Cabecera con navegación y menú desplegable de perfil
│   │   ├── BrandLogo/           → Identidad visual SVG propia de TeamSpace
│   │   ├── ChannelChat/         → Detalle/CRUD del canal y chat de mensajes
│   │   ├── ChannelSidebar/      → Lista scrolleable y creación de canales
│   │   ├── Form/                → TextField, TextArea y FormButton reutilizables
│   │   └── WorkspaceList/       → Listado de espacios de trabajo en Home
│   ├── Contexts/
│   │   ├── WorkspaceContext.jsx → Estado compartido del workspace y miembros
│   │   └── ChannelContext.jsx   → Estado compartido de canales y mensajes
│   ├── Middlewares/
│   │   └── AuthMiddleware.jsx   → Valida token JWT, carga /api/users/me y provee logout
│   ├── hooks/
│   │   ├── useForm.jsx
│   │   ├── useRequest.jsx
│   │   └── useWorkspaceList.jsx
│   ├── screens/                 → Pantallas por cada ruta de la aplicación
│   └── services/
│       ├── apiClient.js         → Cliente fetch centralizado (Authorization + manejo de 401)
│       ├── authService.js
│       ├── workspaceService.js
│       ├── channelService.js
│       └── messageService.js
├── .env.example
├── package.json
├── vercel.json                  → Rewrite SPA para React Router en Vercel
└── vite.config.js
```

---

## 4. Variables de Entorno y Ejecución Local

Creá `Frontend/.env` a partir de [Frontend/.env.example](./.env.example):

```env
VITE_APP_URL_BACKEND=http://localhost:8080
```

En Vercel (producción), configurá `VITE_APP_URL_BACKEND` apuntando a `https://utnrepotpslack-backend.vercel.app`.

### Comandos
```bash
npm install
npm run dev      # servidor de desarrollo Vite (http://localhost:5173)
npm run build    # compilación para producción (carpeta dist/)
npm run preview  # previsualización del build local
```

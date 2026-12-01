# Documentación del Frontend — App estilo Slack (React + Vite)

> Interfaz web responsiva (`320px` a `2000px`) desarrollada con **React 19, Vite 8 y React Router 8**, integrada completamente con la API REST del Backend.

- **Aplicación web desplegada (Vercel):** `https://utn-repo-tp-slack.vercel.app`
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
- **`/` y `/home`** (`HomeScreeen`): muestra la barra superior con el usuario autenticado (`GET /api/users/me`), botón de **Cerrar sesión** y el listado de espacios de trabajo con sus miembros (`WorkspaceList`).
- **`/workspaces/new`** (`CreateWorkspaceScreen`): formulario para crear un nuevo espacio de trabajo (validación de longitud máxima: nombre 30 caracteres, descripción 200).
- **`/workspace/:workspace_id` y `/workspace/:workspace_id/:channel_id`** (`WorkspaceScreen`):
  - **Detalle, edición y eliminación de Workspace:** ver datos y rol del usuario actual (`owner`, `admin`, `user`); editar nombre/descripción (`owner`/`admin`) y eliminar en cascada (`owner`).
  - **Gestión de Miembros:** listar miembros con rol, agregar usuarios registrados por email (`owner`/`admin`) y quitar miembros respetando permisos.
  - **Gestión de Canales (`ChannelSidebar` + `ChannelChat`):** listar canales, crear nuevos (`owner`/`admin`), ver detalle, editar y eliminar canales.
  - **Mensajería del Canal:** lectura de mensajes ordenada cronológicamente (actualización automática cada 8 segundos en pestañas activas + botón **Actualizar**), envío de mensajes (`Enter` o botón), edición inline de mensajes propios y eliminación (autor, `owner` o `admin`).

---

## 2. Diseño Responsivo (320px a 2000px)

- **Escritorio (`> 1060px` hasta `2000px`):** vista de 3 columnas estilo Slack (sidebar de canales, detalle del espacio + chat, panel de miembros).
- **Tablet (`721px` – `1060px`):** 2 columnas principales y panel de miembros debajo.
- **Móvil (`320px` – `720px`):** barra superior de pestañas (**Canales | Chat e Info | Miembros**) para navegar cómodamente sin desbordes horizontales.

---

## 3. Estructura del Proyecto

```text
Frontend/
├── public/
├── src/
│   ├── App.jsx                  → Definición de rutas públicas y protegidas
│   ├── main.jsx                 → Punto de entrada React + BrowserRouter
│   ├── globals.css              → Variables CSS de marca (paleta Slack) y estilos base
│   ├── Components/
│   │   ├── Alert/               → Alertas inline de éxito, info y error
│   │   ├── AppHeader/           → Cabecera con usuario conectado y botón Cerrar sesión
│   │   ├── ChannelChat/         → Detalle/CRUD del canal y chat de mensajes
│   │   ├── ChannelSidebar/      → Lista y creación de canales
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

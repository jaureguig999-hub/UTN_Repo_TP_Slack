# TeamSpace — Trabajo Integrador Final Full Stack (UTN)

Aplicación web Full Stack de comunicación y colaboración por equipos (**TeamSpace**) para gestionar espacios de trabajo (`workspaces`), miembros por rol (`owner`, `admin`, `user`), canales temáticos y mensajería dentro de cada canal, con autenticación segura mediante JWT y verificación de correo electrónico.

---

## Despliegues Públicos (Vercel + MongoDB Atlas)

- **Frontend (React + Vite):** https://utn-teamspace.vercel.app
- **Backend API (Node.js + Express):** https://utnrepotpslack-backend.vercel.app
- **Repositorio GitHub (Monorepo):** https://github.com/jaureguig999-hub/UTN_Repo_TP_Slack

---

## Origen del Proyecto (Cursada UTN)

Este proyecto nació como Trabajo Integrador Final del curso **Full Stack Developer (React + Node.js/Express + MongoDB)** en la **UTN**, a partir de los requisitos oficiales documentados en [consigna.md](./consigna.md).

A partir de la base trabajada en clase, el proyecto fue completado, auditado, refactorizado y evolucionado hacia una identidad propia (**TeamSpace**) lista para producción.

---

## Decisiones Técnicas y Arquitectura

- **Arquitectura en capas (Backend):** separación estricta `routes -> controllers -> services -> repositories -> models`, con middlewares dedicados para CORS, autenticación JWT (expiración 24h), autorización por rol dentro del workspace, logging cifrado con AES-256-GCM y manejo centralizado de errores.
- **Mensajería vía HTTP REST vs WebSockets (limitación de Vercel Serverless):**  
  El Backend está desplegado en **Vercel** mediante funciones serverless (`@vercel/node`), las cuales son efímeras y **no mantienen conexiones WebSocket persistentes** (`Socket.io`). Por ese motivo, la mensajería de canales se implementó sobre HTTP REST tradicional:
  - Los mensajes se actualizan de forma inmediata al enviar, editar o eliminar.
  - Para consultar mensajes nuevos enviados por otros integrantes del equipo se utiliza el botón **`↻ Actualizar`** dentro del canal, evitando polling innecesario en segundo plano.
- **UX adaptativa Escritorio / Móvil (`320px` a `2000px`):**
  - **Escritorio:** diseño de 2 columnas con barra lateral izquierda fija de canales, menú desplegable de perfil alimentado por `GET /api/users/me` y modales dedicados para **Miembros** (con formulario de alta fijo arriba y lista scrolleable debajo) e **Info del espacio**.
  - **Móvil:** flujo directo por vistas completas estilo mensajería móvil (lista blanca de canales -> chat a pantalla completa con botón `← Canales` y barra de escritura fija abajo).

---

## Estructura del Monorepositorio

- **[Backend/](./Backend/README.md):** API REST en Node.js + Express 5 + MongoDB (Mongoose), `bcrypt`, JWT, `nodemailer`, `cors`, validación de inputs y colección de Postman ([SLACK API.postman_collection.json](./Backend/docs/SLACK%20API.postman_collection.json)).
- **[Frontend/](./Frontend/README.md):** SPA en React 19 + Vite 8 + React Router 8, responsiva de `320px` a `2000px`, integrada con todos los endpoints del Backend.
- **[consigna.md](./consigna.md):** enunciado oficial del Trabajo Integrador que dio origen al proyecto.

---

## Ejecución Rápida en Entorno Local

1. **Backend:**
   ```bash
   cd Backend
   npm install
   # Copiar .env.example a .env y completar credenciales (MongoDB Atlas, JWT, Gmail)
   npm run dev
   ```
2. **Frontend:**
   ```bash
   cd Frontend
   npm install
   # Copiar .env.example a .env (VITE_APP_URL_BACKEND=http://localhost:8080)
   npm run dev
   ```

Para ver la documentación detallada de endpoints, variables de entorno y pantallas, consultá [Backend/README.md](./Backend/README.md) y [Frontend/README.md](./Frontend/README.md).

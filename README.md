# Slack Clone — Trabajo Integrador Final Full Stack (UTN)

Aplicación web Full Stack inspirada en **Slack** para gestionar espacios de trabajo (`workspaces`), miembros por rol, canales temáticos y mensajería dentro de cada canal, con autenticación segura mediante JWT y verificación de correo electrónico.

---

## Despliegues Públicos (Vercel + MongoDB Atlas)

- **Frontend (React + Vite):** https://utn-repo-tp-slack.vercel.app
- **Backend API (Node.js + Express):** https://utnrepotpslack-backend.vercel.app
- **Swagger / OpenAPI Docs:** https://utnrepotpslack-backend.vercel.app/api/docs
- **Repositorio GitHub (Monorepo):** https://github.com/jaureguig999-hub/UTN_Repo_TP_Slack

---

## Estructura del Monorepositorio

- **[Backend/](./Backend/README.md):** API REST en Node.js + Express 5 + MongoDB (Mongoose), arquitectura en capas (`routes -> controllers -> services -> repositories`), `bcrypt`, JWT con expiración, `nodemailer`, `cors`, validación de inputs, manejo centralizado de errores, OpenAPI y colección de Postman ([SLACK API.postman_collection.json](./Backend/docs/SLACK%20API.postman_collection.json)).
- **[Frontend/](./Frontend/README.md):** SPA en React 19 + Vite 8 + React Router 8, responsiva de `320px` a `2000px`, integrada con todos los endpoints del Backend.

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

# Sistema de Gestión – Fase 1

React + Vite + Tailwind CSS + Supabase JS + React Router.

Incluye: login con Supabase Auth, rutas protegidas, dashboard inicial y menú lateral.

## Variables de entorno
Defínelas en Vercel (o en un archivo `.env` si trabajas localmente):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Comandos
- `npm install`
- `npm run dev`
- `npm run build`

## Estructura
- `src/config/` nombre de la app, menú y tabla de perfiles
- `src/lib/` cliente de Supabase y utilidades
- `src/context/` AuthContext (sesión y perfil)
- `src/routes/` ProtectedRoute
- `src/components/` layout (Sidebar, Topbar) y UI
- `src/pages/` Login, Dashboard, módulos pendientes

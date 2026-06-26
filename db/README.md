# DataShield AI

Plataforma SaaS para evaluar el cumplimiento de la Ley 1581 de Protección de Datos Personales en Colombia.

## Stack

React 19 · TypeScript · Vite · TailwindCSS v4 · shadcn/ui · React Router DOM · React Hook Form · Zod · TanStack Query · Supabase · Framer Motion · Recharts · Lucide · Sonner.

## Configuración

1. Crear archivo `.env` en la raíz:

```
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-anon-key>
```

2. Instalar dependencias y arrancar:

```
bun install
bun dev
```

## Conectar Supabase manualmente

1. Crear proyecto en https://supabase.com
2. Aplicar la migración inicial (`supabase/migrations/0001_init.sql`):
   - Vía CLI: `supabase db push`
   - O pegando el SQL en el **SQL Editor** del dashboard.
3. (Opcional) Generar tipos:
   ```
   npx supabase gen types typescript --project-id <id> > src/types/database.types.ts
   ```
4. **Habilitar Google OAuth** en Authentication → Providers → Google, con tus credenciales de Google Cloud (Client ID + Secret). Configurar `Authorized redirect URI`:
   `https://<tu-proyecto>.supabase.co/auth/v1/callback`
5. **Asignar primer admin** (después de registrarte):
   ```sql
   insert into public.user_roles (user_id, role)
   values ('<UUID-de-tu-usuario>', 'admin');
   ```

## Estructura

```
src/
  components/   ui/, layout/, auth/, landing/, dashboard/, common/
  pages/        public/, app/, NotFoundPage.tsx
  hooks/
  services/     orquestan reglas de negocio
  repositories/ acceso directo a Supabase
  contexts/     AuthContext, ThemeContext (next-themes)
  schemas/      validaciones Zod
  types/        domain + enums + database.types
  constants/    app, routes, navigation
  lib/          supabase, queryClient, utils
  router.tsx    rutas + guards por rol
```

Componentes no llaman Supabase directo. Flujo: `componente → hook → service → repository → supabase`.

## Configurar nombre de la app

Edita `src/constants/app.ts`. Todas las referencias (header, landing, títulos) leen de ahí.


# Plan — DataShield AI (Fase 1: scaffolding completo)

## Decisiones confirmadas
- **Router:** migrar de TanStack Start → **Vite + React Router DOM v6** (SPA pura). Reescribo el bootstrap.
- **Entrega:** todo en una sola fase.
- **Google Login:** sin broker de Lovable; se conecta manualmente con credenciales propias en Supabase.
- **Supabase:** **no se conecta ahora**. Dejo migraciones SQL listas en `supabase/migrations/` y el cliente leyendo `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` desde `.env`. El usuario conectará manualmente.
- **Admin seed:** omitido. Se asigna por SQL después de conectar.

## Trade-offs a saber
- Migrar a React Router DOM elimina SSR, server functions y el flujo TanStack. Es un SPA cliente puro — coherente con el stack que pediste (React + Vite + React Router + Supabase).
- Sin Supabase conectado **no puedo correr migraciones ni RLS reales**; quedan como archivos `.sql` versionados listos para aplicar (`supabase db push` o pegar en SQL editor).
- Hasta que conectes Supabase, las páginas privadas mostrarán "no autenticado" — esperado.

---

## Arquitectura

```
src/
├── main.tsx                    # bootstrap React + Router + Providers
├── App.tsx                     # <RouterProvider/>
├── router.tsx                  # definición de rutas + guards
├── components/
│   ├── ui/                     # shadcn (ya existe)
│   ├── layout/                 # AppShell, Sidebar, Header, Footer
│   ├── auth/                   # LoginForm, SignupForm, ResetForm
│   ├── landing/                # Hero, Features, Process, FAQ, CTA
│   ├── dashboard/              # StatCard, QuickActions, RecentItem
│   └── common/                 # EmptyState, PageHeader, LoadingState, RoleGate
├── pages/
│   ├── public/                 # Landing, Login, Signup, ForgotPwd, ResetPwd
│   ├── app/                    # Dashboard
│   ├── admin/                  # Empresas, Usuarios, Cuestionarios, Diagnósticos, IA, Configuración
│   ├── evaluador/              # Empresas, Diagnósticos
│   ├── cliente/                # MisDiagnosticos, Documentos, MiEmpresa
│   └── NotFound.tsx
├── hooks/
│   ├── useAuth.ts              # sesión + user + role
│   ├── useRole.ts
│   ├── useCurrentCompany.ts
│   └── use-mobile.tsx (ya existe)
├── services/                   # orquestación negocio (llaman repositories)
│   ├── auth.service.ts
│   ├── companies.service.ts
│   ├── questionnaires.service.ts
│   ├── evaluations.service.ts
│   └── documents.service.ts
├── repositories/               # acceso directo a Supabase (queries puras)
│   ├── profiles.repo.ts
│   ├── roles.repo.ts
│   ├── companies.repo.ts
│   ├── questionnaires.repo.ts
│   ├── evaluations.repo.ts
│   └── documents.repo.ts
├── contexts/
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx        # light/dark
├── types/
│   ├── database.types.ts       # tipos generados de Supabase (placeholder)
│   ├── domain.ts               # Company, Questionnaire, Evaluation, etc.
│   └── enums.ts                # AppRole, AnswerValue, EntityStatus
├── utils/
│   ├── format.ts
│   ├── validation.ts           # helpers Zod compartidos
│   └── permissions.ts
├── constants/
│   ├── app.ts                  # APP_NAME, APP_DESC (config fácil rename)
│   ├── routes.ts               # ROUTES.* tipadas
│   └── navigation.ts           # menús por rol
├── lib/
│   ├── supabase.ts             # cliente
│   ├── queryClient.ts          # TanStack Query
│   └── utils.ts (ya existe)
└── styles.css                  # tokens shadcn (ya existe)
```

**Regla:** componentes nunca llaman Supabase directo. Flujo: `componente → hook → service → repository → supabase`.

---

## Base de datos (archivo SQL: `supabase/migrations/0001_init.sql`)

Tablas con campos base (`id uuid pk default gen_random_uuid()`, `created_at`, `updated_at`, `created_by`, `status` enum lógico) + triggers `updated_at`.

- `app_role` enum: `admin | evaluador | cliente`
- `entity_status` enum: `active | inactive | archived`
- `answer_value` enum: `yes | partial | no | unknown`

**Tablas:**
`profiles`, `user_roles`, `companies`, `company_users` (pivot N:N usuario↔empresa con rol en empresa), `questionnaires` (con `version`), `sections`, `questions` (con `weight`, `order`, `version_snapshot`), `question_options` (porcentaje configurable por opción), `evaluations` (snapshot inmutable, duplicable), `evaluation_answers`, `recommendations`, `generated_documents`, `uploaded_documents`, `analysis_results`, `improvement_plans`, `notifications`, `activity_logs`, `audit_logs`.

**Seguridad:**
- `user_roles` separada (anti escalación). Función `has_role(uuid, app_role)` `security definer`.
- RLS habilitado en **todas** las tablas.
- Políticas por rol: admin (full), evaluador (empresas asignadas vía `company_users`), cliente (sólo su empresa).
- `GRANT` explícitos a `authenticated` / `service_role` (no `anon`).
- Trigger `on_auth_user_created` → crea `profiles`.
- Storage buckets: `company-documents` (privado), `generated-reports` (privado), `avatars` (público).

**Inmutabilidad de evaluaciones:** `evaluation_answers` referencia snapshot de `question_id` + `question_text` + `weight` + `option_percentage` para que cambios futuros en cuestionarios no alteren históricos.

---

## Auth y rutas

- `AuthContext` con `onAuthStateChange` (registrado UNA vez), `getUser()` para validación.
- `<ProtectedRoute requiredRoles={[...]}>` usando React Router v6 `Outlet`.
- Rutas:

```
/                       Landing (público)
/login, /signup, /forgot-password, /reset-password
/app                    layout privado con Sidebar+Header
  /dashboard
  /admin/empresas, /admin/usuarios, /admin/cuestionarios,
  /admin/diagnosticos, /admin/ia, /admin/configuracion
  /evaluador/empresas, /evaluador/diagnosticos
  /cliente/diagnosticos, /cliente/documentos, /cliente/empresa
*                       NotFound
```

Páginas internas vacías muestran `PageHeader + EmptyState` ("Módulo en preparación") — no datos simulados.

---

## Layout

- **Sidebar:** colapsable, items filtrados por rol desde `constants/navigation.ts`, item activo con `NavLink`.
- **Header:** empresa activa (selector si usuario tiene >1), avatar + dropdown (perfil, cerrar sesión), botón notificaciones (badge desde tabla `notifications`, sin realtime aún).
- **AppShell:** layout grid responsive, dark mode toggle.

---

## Landing

Secciones: Hero (título + subtítulo + CTAs), Features (6 cards lucide icons), Process (4 pasos), Benefits, FAQ (Accordion shadcn), CTA final, Footer.
Estilo: blanco amplio, tipografía limpia, animaciones Framer Motion sutiles (fade-up on scroll), sin gradientes saturados.

---

## Configurabilidad del nombre

`src/constants/app.ts`:
```ts
export const APP_CONFIG = {
  name: "DataShield AI",
  shortName: "DataShield",
  tagline: "...",
  supportEmail: "...",
} as const;
```
Toda referencia (header, landing, `<title>`, emails) lee de aquí.

---

## Validaciones

- Esquemas Zod por entidad en `src/schemas/` (login, signup, company, questionnaire, etc.).
- React Hook Form + `zodResolver`.
- Mensajes en español.

---

## Calidad

- `tsconfig` strict, sin `any`.
- ESLint corre limpio.
- Build pasa (`bun run build`).
- Componentes pequeños y reutilizables.
- Comentarios sólo donde aporten.

---

## Lo que NO incluye esta fase
- Motor de IA.
- Motor de cálculo de diagnósticos / scoring.
- Generación real de PDFs / reportes.
- Gráficos del dashboard (sólo cards estructurales).
- Realtime / notificaciones push.
- Edge Functions implementadas (queda la carpeta `supabase/functions/` lista).

---

## Pasos de ejecución
1. Migrar bootstrap: eliminar TanStack Start (`src/router.tsx`, `src/routes/`, `src/server.ts`, `src/start.ts`, `routeTree.gen.ts`), reescribir `vite.config.ts` sin plugin TanStack, crear `index.html`, `src/main.tsx`, `src/App.tsx`.
2. Instalar deps faltantes: `react-router-dom`, `framer-motion`, `recharts`, `@supabase/supabase-js`, `@fontsource/inter`.
3. Crear estructura de carpetas + archivos base (constants, types, lib, contexts).
4. Migración SQL completa en `supabase/migrations/0001_init.sql` + README de aplicación manual.
5. Componentes layout (Sidebar, Header, AppShell) + RoleGate.
6. Páginas auth (Login/Signup/Forgot/Reset) funcionales contra Supabase.
7. Landing completa.
8. Dashboard + páginas internas con `EmptyState`.
9. Router con guards.
10. Verificar build + typecheck limpios.

Al terminar verifico compilación TS sin errores y reporto qué pasos manuales debes hacer (conectar Supabase, aplicar migración, configurar Google OAuth, asignar primer admin).

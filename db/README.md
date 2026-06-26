# Base de datos — DataShield AI

Este directorio contiene el SQL de inicialización para Supabase.

## Aplicar `init.sql`

Opción A — Supabase Dashboard:
1. Abre tu proyecto en https://supabase.com
2. SQL Editor → New query
3. Pega el contenido de `init.sql` y ejecuta

Opción B — Supabase CLI:
```bash
supabase db push
```
(asegúrate de que `init.sql` esté en `supabase/migrations/0001_init.sql`)

## Asignar primer admin

Después de registrarte por primera vez, ejecuta en SQL Editor:

```sql
insert into public.user_roles (user_id, role)
values ('<UUID-de-tu-usuario>', 'admin');
```

El UUID está en Authentication → Users.

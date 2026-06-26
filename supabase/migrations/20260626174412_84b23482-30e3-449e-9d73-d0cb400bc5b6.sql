
-- Fix search_path en set_updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = public
as $$
begin new.updated_at = now(); return new; end;
$$;

-- Revocar EXECUTE público en funciones internas (siguen siendo invocables desde políticas/triggers)
revoke all on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
revoke all on function public.user_belongs_to_company(uuid, uuid) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

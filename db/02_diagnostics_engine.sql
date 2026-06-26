-- ============================================================================
-- DataShield AI — Motor de diagnósticos (extensión)
-- Aplica DESPUÉS de db/init.sql
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Extensiones de columnas
-- ---------------------------------------------------------------------------
alter table public.questionnaires
  add column if not exists is_default boolean not null default false;

alter table public.sections
  add column if not exists code text;

alter table public.questions
  add column if not exists description text,
  add column if not exists legal_basis text,
  add column if not exists is_required boolean not null default true;

alter table public.evaluations
  add column if not exists name text,
  add column if not exists notes text,
  add column if not exists scheduled_at timestamptz,
  add column if not exists last_saved_at timestamptz,
  add column if not exists duplicated_from uuid references public.evaluations(id) on delete set null;

alter table public.evaluation_answers
  add column if not exists answered_by uuid references auth.users(id) on delete set null,
  add column if not exists section_id uuid references public.sections(id) on delete set null;

-- Garantiza una respuesta por pregunta por evaluación
do $$ begin
  alter table public.evaluation_answers
    add constraint evaluation_answers_unique unique (evaluation_id, question_id);
exception when duplicate_table then null; when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Niveles de cumplimiento configurables
-- ---------------------------------------------------------------------------
create table if not exists public.compliance_levels (
  id uuid primary key default gen_random_uuid(),
  questionnaire_id uuid references public.questionnaires(id) on delete cascade,
  label text not null,
  min_score numeric not null,
  max_score numeric not null,
  color text,
  description text,
  "order" integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.compliance_levels to authenticated;
grant all on public.compliance_levels to service_role;
alter table public.compliance_levels enable row level security;

drop trigger if exists trg_compliance_levels_updated_at on public.compliance_levels;
create trigger trg_compliance_levels_updated_at before update on public.compliance_levels
  for each row execute function public.set_updated_at();

create policy "compliance_levels_read" on public.compliance_levels for select to authenticated using (true);
create policy "compliance_levels_admin_write" on public.compliance_levels for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ---------------------------------------------------------------------------
-- Comentarios por respuesta (histórico)
-- ---------------------------------------------------------------------------
create table if not exists public.evaluation_comments (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  question_id uuid references public.questions(id) on delete set null,
  section_id uuid references public.sections(id) on delete set null,
  content text not null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
grant select, insert, update, delete on public.evaluation_comments to authenticated;
grant all on public.evaluation_comments to service_role;
alter table public.evaluation_comments enable row level security;

create policy "evaluation_comments_access" on public.evaluation_comments for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- ---------------------------------------------------------------------------
-- Evidencias por pregunta (referencia a uploaded_documents)
-- ---------------------------------------------------------------------------
create table if not exists public.evaluation_evidences (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  question_id uuid references public.questions(id) on delete set null,
  document_id uuid not null references public.uploaded_documents(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
grant select, insert, update, delete on public.evaluation_evidences to authenticated;
grant all on public.evaluation_evidences to service_role;
alter table public.evaluation_evidences enable row level security;

create policy "evaluation_evidences_access" on public.evaluation_evidences for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- ---------------------------------------------------------------------------
-- Observaciones por categoría dentro de una evaluación
-- ---------------------------------------------------------------------------
create table if not exists public.evaluation_section_notes (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  unique (evaluation_id, section_id)
);
grant select, insert, update, delete on public.evaluation_section_notes to authenticated;
grant all on public.evaluation_section_notes to service_role;
alter table public.evaluation_section_notes enable row level security;

drop trigger if exists trg_eval_section_notes_updated_at on public.evaluation_section_notes;
create trigger trg_eval_section_notes_updated_at before update on public.evaluation_section_notes
  for each row execute function public.set_updated_at();

create policy "evaluation_section_notes_access" on public.evaluation_section_notes for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- ---------------------------------------------------------------------------
-- Timeline / actividad
-- ---------------------------------------------------------------------------
create table if not exists public.evaluation_activity (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert on public.evaluation_activity to authenticated;
grant all on public.evaluation_activity to service_role;
alter table public.evaluation_activity enable row level security;

create policy "evaluation_activity_select" on public.evaluation_activity for select to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));
create policy "evaluation_activity_insert" on public.evaluation_activity for insert to authenticated
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(), 'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- ---------------------------------------------------------------------------
-- Auditoría global
-- ---------------------------------------------------------------------------
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text,
  entity_id uuid,
  ip text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;

create policy "audit_log_admin_select" on public.audit_log for select to authenticated
  using (public.has_role(auth.uid(), 'admin') or user_id = auth.uid());
create policy "audit_log_insert_self" on public.audit_log for insert to authenticated
  with check (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- ---------------------------------------------------------------------------
-- Storage bucket para evidencias (crear manualmente o vía dashboard)
-- ---------------------------------------------------------------------------
-- create policy via Supabase UI for bucket 'evidences'

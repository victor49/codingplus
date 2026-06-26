
create extension if not exists pgcrypto;

do $$ begin create type public.app_role as enum ('admin','evaluador','cliente'); exception when duplicate_object then null; end $$;
do $$ begin create type public.entity_status as enum ('active','inactive','archived'); exception when duplicate_object then null; end $$;
do $$ begin create type public.answer_value as enum ('yes','partial','no','unknown'); exception when duplicate_object then null; end $$;
do $$ begin create type public.evaluation_status as enum ('draft','in_progress','completed','archived'); exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- USER_ROLES
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;

create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "user_roles_select_own_or_admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "user_roles_admin_manage" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- COMPANIES
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  nit text not null unique,
  economic_sector text,
  employees_count integer,
  email text,
  phone text,
  city text,
  department text,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
grant select, insert, update, delete on public.companies to authenticated;
grant all on public.companies to service_role;
alter table public.companies enable row level security;
drop trigger if exists trg_companies_updated_at on public.companies;
create trigger trg_companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();

create table if not exists public.company_users (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'cliente',
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);
grant select, insert, update, delete on public.company_users to authenticated;
grant all on public.company_users to service_role;
alter table public.company_users enable row level security;

create or replace function public.user_belongs_to_company(_user_id uuid, _company_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.company_users where user_id=_user_id and company_id=_company_id);
$$;

create policy "companies_select" on public.companies for select to authenticated
  using (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), id));
create policy "companies_admin_all" on public.companies for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "company_users_select" on public.company_users for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id));
create policy "company_users_admin_manage" on public.company_users for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- QUESTIONNAIRES
create table if not exists public.questionnaires (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  version integer not null default 1,
  status public.entity_status not null default 'active',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  questionnaire_id uuid not null references public.questionnaires(id) on delete cascade,
  title text not null,
  description text,
  code text,
  "order" integer not null default 0,
  weight numeric not null default 1,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  text text not null,
  help_text text,
  description text,
  legal_basis text,
  is_required boolean not null default true,
  weight numeric not null default 1,
  "order" integer not null default 0,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  value public.answer_value not null,
  label text not null,
  percentage numeric not null default 0,
  "order" integer not null default 0,
  unique (question_id, value)
);
grant select, insert, update, delete on public.questionnaires, public.sections, public.questions, public.question_options to authenticated;
grant all on public.questionnaires, public.sections, public.questions, public.question_options to service_role;
alter table public.questionnaires enable row level security;
alter table public.sections enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
drop trigger if exists trg_questionnaires_updated_at on public.questionnaires;
create trigger trg_questionnaires_updated_at before update on public.questionnaires for each row execute function public.set_updated_at();
drop trigger if exists trg_sections_updated_at on public.sections;
create trigger trg_sections_updated_at before update on public.sections for each row execute function public.set_updated_at();
drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at before update on public.questions for each row execute function public.set_updated_at();

create policy "questionnaires_read" on public.questionnaires for select to authenticated using (true);
create policy "questionnaires_admin_write" on public.questionnaires for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "sections_read" on public.sections for select to authenticated using (true);
create policy "sections_admin_write" on public.sections for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "questions_read" on public.questions for select to authenticated using (true);
create policy "questions_admin_write" on public.questions for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "question_options_read" on public.question_options for select to authenticated using (true);
create policy "question_options_admin_write" on public.question_options for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- EVALUATIONS
create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  questionnaire_id uuid not null references public.questionnaires(id) on delete restrict,
  questionnaire_version integer not null,
  evaluator_id uuid references auth.users(id) on delete set null,
  title text,
  name text,
  notes text,
  scheduled_at timestamptz,
  last_saved_at timestamptz,
  duplicated_from uuid,
  status public.evaluation_status not null default 'draft',
  score numeric,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
do $$ begin
  alter table public.evaluations add constraint evaluations_duplicated_from_fkey
    foreign key (duplicated_from) references public.evaluations(id) on delete set null;
exception when duplicate_object then null; end $$;

create table if not exists public.evaluation_answers (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  section_id uuid references public.sections(id) on delete set null,
  question_text_snapshot text not null,
  question_weight_snapshot numeric not null,
  answer public.answer_value not null,
  answer_percentage_snapshot numeric not null,
  notes text,
  answered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (evaluation_id, question_id)
);
grant select, insert, update, delete on public.evaluations, public.evaluation_answers to authenticated;
grant all on public.evaluations, public.evaluation_answers to service_role;
alter table public.evaluations enable row level security;
alter table public.evaluation_answers enable row level security;
drop trigger if exists trg_evaluations_updated_at on public.evaluations;
create trigger trg_evaluations_updated_at before update on public.evaluations for each row execute function public.set_updated_at();
drop trigger if exists trg_evaluation_answers_updated_at on public.evaluation_answers;
create trigger trg_evaluation_answers_updated_at before update on public.evaluation_answers for each row execute function public.set_updated_at();

create policy "evaluations_select" on public.evaluations for select to authenticated
  using (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id));
create policy "evaluations_insert" on public.evaluations for insert to authenticated
  with check (public.has_role(auth.uid(),'admin')
    or (public.has_role(auth.uid(),'evaluador') and public.user_belongs_to_company(auth.uid(), company_id)));
create policy "evaluations_update" on public.evaluations for update to authenticated
  using (public.has_role(auth.uid(),'admin')
    or (public.has_role(auth.uid(),'evaluador') and public.user_belongs_to_company(auth.uid(), company_id)));

create policy "evaluation_answers_access" on public.evaluation_answers for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- RECOMMENDATIONS / ANALYSIS / PLANS
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  title text not null, description text, priority text,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.improvement_plans (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  title text not null, content jsonb not null default '{}'::jsonb,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
grant select, insert, update, delete on public.recommendations, public.analysis_results, public.improvement_plans to authenticated;
grant all on public.recommendations, public.analysis_results, public.improvement_plans to service_role;
alter table public.recommendations enable row level security;
alter table public.analysis_results enable row level security;
alter table public.improvement_plans enable row level security;
drop trigger if exists trg_recommendations_updated_at on public.recommendations;
create trigger trg_recommendations_updated_at before update on public.recommendations for each row execute function public.set_updated_at();
drop trigger if exists trg_analysis_results_updated_at on public.analysis_results;
create trigger trg_analysis_results_updated_at before update on public.analysis_results for each row execute function public.set_updated_at();
drop trigger if exists trg_improvement_plans_updated_at on public.improvement_plans;
create trigger trg_improvement_plans_updated_at before update on public.improvement_plans for each row execute function public.set_updated_at();

create policy "recommendations_access" on public.recommendations for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));
create policy "analysis_results_access" on public.analysis_results for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));
create policy "improvement_plans_access" on public.improvement_plans for all to authenticated
  using (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

-- DOCUMENTS
create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  evaluation_id uuid references public.evaluations(id) on delete set null,
  storage_path text not null, filename text not null,
  mime_type text, size_bytes bigint,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.generated_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  evaluation_id uuid references public.evaluations(id) on delete set null,
  document_type text not null, storage_path text not null,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
grant select, insert, update, delete on public.uploaded_documents, public.generated_documents to authenticated;
grant all on public.uploaded_documents, public.generated_documents to service_role;
alter table public.uploaded_documents enable row level security;
alter table public.generated_documents enable row level security;
drop trigger if exists trg_uploaded_documents_updated_at on public.uploaded_documents;
create trigger trg_uploaded_documents_updated_at before update on public.uploaded_documents for each row execute function public.set_updated_at();
drop trigger if exists trg_generated_documents_updated_at on public.generated_documents;
create trigger trg_generated_documents_updated_at before update on public.generated_documents for each row execute function public.set_updated_at();

create policy "uploaded_documents_access" on public.uploaded_documents for all to authenticated
  using (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id))
  with check (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id));
create policy "generated_documents_access" on public.generated_documents for all to authenticated
  using (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id))
  with check (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), company_id));

-- NOTIFICATIONS / LOGS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, body text, read_at timestamptz,
  status public.entity_status not null default 'active',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  company_id uuid references public.companies(id) on delete set null,
  action text not null, payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  entity_table text not null, entity_id uuid,
  action text not null, diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.notifications to authenticated;
grant select, insert on public.activity_logs to authenticated;
grant select on public.audit_logs to authenticated;
grant all on public.notifications, public.activity_logs, public.audit_logs to service_role;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;
alter table public.audit_logs enable row level security;
drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at before update on public.notifications for each row execute function public.set_updated_at();

create policy "notifications_own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications_update_own" on public.notifications for update to authenticated using (user_id = auth.uid());
create policy "activity_logs_select" on public.activity_logs for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "activity_logs_insert" on public.activity_logs for insert to authenticated
  with check (user_id = auth.uid() or user_id is null);
create policy "audit_logs_admin_only" on public.audit_logs for select to authenticated
  using (public.has_role(auth.uid(),'admin'));

-- COMPLIANCE LEVELS
create table if not exists public.compliance_levels (
  id uuid primary key default gen_random_uuid(),
  questionnaire_id uuid references public.questionnaires(id) on delete cascade,
  label text not null, min_score numeric not null, max_score numeric not null,
  color text, description text, "order" integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.compliance_levels to authenticated;
grant all on public.compliance_levels to service_role;
alter table public.compliance_levels enable row level security;
drop trigger if exists trg_compliance_levels_updated_at on public.compliance_levels;
create trigger trg_compliance_levels_updated_at before update on public.compliance_levels
  for each row execute function public.set_updated_at();
create policy "compliance_levels_read" on public.compliance_levels for select to authenticated using (true);
create policy "compliance_levels_admin_write" on public.compliance_levels for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- EVALUATION COMMENTS / EVIDENCES / SECTION NOTES / ACTIVITY / AUDIT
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
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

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
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

create table if not exists public.evaluation_section_notes (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  content text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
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
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))))
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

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
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));
create policy "evaluation_activity_insert" on public.evaluation_activity for insert to authenticated
  with check (exists (select 1 from public.evaluations e where e.id = evaluation_id
    and (public.has_role(auth.uid(),'admin') or public.user_belongs_to_company(auth.uid(), e.company_id))));

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null, entity text, entity_id uuid, ip text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;
create policy "audit_log_admin_select" on public.audit_log for select to authenticated
  using (public.has_role(auth.uid(),'admin') or user_id = auth.uid());
create policy "audit_log_insert_self" on public.audit_log for insert to authenticated
  with check (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

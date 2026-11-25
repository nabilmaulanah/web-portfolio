-- ============================================================================
-- 006_ats_resumes.sql
-- Career Studio - ATS Resume Builder.
-- Jalankan SETELAH 005_social_connections.sql.
-- ============================================================================

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  title varchar(150) not null default 'CV Baru',
  template_key varchar(40) not null default 'ats-classic'
    check (template_key in (
      'ats-classic',
      'modern-professional',
      'executive',
      'creative-minimal',
      'developer-tech'
    )),
  content jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resumes_user on public.resumes (user_id, updated_at desc);

-- Hanya boleh ada satu CV utama (default) per pengguna.
create unique index if not exists uq_resumes_one_default_per_user
  on public.resumes (user_id)
  where is_default = true;

drop trigger if exists trg_resumes_updated on public.resumes;
create trigger trg_resumes_updated
  before update on public.resumes
  for each row execute function public.set_updated_at();

alter table public.resumes enable row level security;

drop policy if exists "resumes_select_own" on public.resumes;
create policy "resumes_select_own"
  on public.resumes for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "resumes_insert_own" on public.resumes;
create policy "resumes_insert_own"
  on public.resumes for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "resumes_update_own" on public.resumes;
create policy "resumes_update_own"
  on public.resumes for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "resumes_delete_own" on public.resumes;
create policy "resumes_delete_own"
  on public.resumes for delete
  to authenticated
  using (user_id = auth.uid());

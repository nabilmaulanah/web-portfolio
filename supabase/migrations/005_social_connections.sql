-- ============================================================================
-- 005_social_connections.sql
-- Sistem koneksi antar mahasiswa + notifikasi.
-- Jalankan SETELAH 004_storage_policies.sql.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- user_connections
-- ----------------------------------------------------------------------------
create table if not exists public.user_connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.user_pengguna(id) on delete cascade,
  receiver_id uuid not null references public.user_pengguna(id) on delete cascade,
  status varchar(20) not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_connections_not_self check (requester_id <> receiver_id)
);

-- Satu pasangan hanya boleh punya satu permintaan/koneksi aktif.
-- Rejected/cancelled tidak dihitung sehingga request baru diperbolehkan.
create unique index if not exists uq_user_connections_active_pair
  on public.user_connections (
    least(requester_id, receiver_id),
    greatest(requester_id, receiver_id)
  )
  where status in ('pending', 'accepted');

create index if not exists idx_user_connections_requester on public.user_connections (requester_id);
create index if not exists idx_user_connections_receiver on public.user_connections (receiver_id);
create index if not exists idx_user_connections_status on public.user_connections (status);

drop trigger if exists trg_user_connections_updated on public.user_connections;
create trigger trg_user_connections_updated
  before update on public.user_connections
  for each row execute function public.set_updated_at();

alter table public.user_connections enable row level security;

drop policy if exists "user_connections_select_participant" on public.user_connections;
create policy "user_connections_select_participant"
  on public.user_connections for select
  to authenticated
  using (requester_id = auth.uid() or receiver_id = auth.uid() or public.is_admin());

drop policy if exists "user_connections_insert_requester" on public.user_connections;
create policy "user_connections_insert_requester"
  on public.user_connections for insert
  to authenticated
  with check (
    requester_id = auth.uid()
    and receiver_id <> auth.uid()
    and status = 'pending'
  );

drop policy if exists "user_connections_update_participant" on public.user_connections;
create policy "user_connections_update_participant"
  on public.user_connections for update
  to authenticated
  using (requester_id = auth.uid() or receiver_id = auth.uid())
  with check (requester_id = auth.uid() or receiver_id = auth.uid());

drop policy if exists "user_connections_delete_participant" on public.user_connections;
create policy "user_connections_delete_participant"
  on public.user_connections for delete
  to authenticated
  using (requester_id = auth.uid() or receiver_id = auth.uid());

-- ----------------------------------------------------------------------------
-- notifications
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_pengguna(id) on delete cascade,
  type varchar(40) not null default 'info',
  title varchar(150) not null,
  message text,
  link varchar(255),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);
create index if not exists idx_notifications_unread on public.notifications (user_id, is_read);

alter table public.notifications enable row level security;

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own"
  on public.notifications for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "notifications_insert_self_or_admin" on public.notifications;
create policy "notifications_insert_self_or_admin"
  on public.notifications for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- Trigger status koneksi:
--  * Hanya penerima yang boleh accept/reject.
--  * Hanya pengirim yang boleh cancel.
--  ---------------------------------------------------------------------------
create or replace function public.guard_connection_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if auth.uid() is not null then
      if new.status in ('accepted', 'rejected') and auth.uid() <> old.receiver_id then
        raise exception 'Hanya penerima permintaan yang dapat menerima/menolak';
      end if;
      if new.status = 'cancelled' and auth.uid() <> old.requester_id then
        raise exception 'Hanya pengirim permintaan yang dapat membatalkan';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_connection_status on public.user_connections;
create trigger trg_guard_connection_status
  before update on public.user_connections
  for each row execute function public.guard_connection_status();

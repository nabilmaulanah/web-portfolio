-- ============================================================================
-- 007_connection_functions.sql
-- RPC atomik untuk permintaan & keputusan koneksi + notifikasi.
-- SECURITY DEFINER dipakai agar pembuatan notifikasi untuk pengguna lain
-- dapat dilakukan tanpa mengekspos service role key ke aplikasi.
-- Semua fungsi memverifikasi auth.uid() sehingga tetap aman.
-- Jalankan SETELAH 006_ats_resumes.sql.
-- ============================================================================

create or replace function public.request_connection(p_receiver uuid)
returns public.user_connections
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_connections;
  v_name text;
begin
  if v_uid is null then
    raise exception 'Anda harus login.';
  end if;
  if p_receiver is null or p_receiver = v_uid then
    raise exception 'Tidak dapat mengirim permintaan ke diri sendiri.';
  end if;
  if not exists (select 1 from public.user_pengguna where id = p_receiver) then
    raise exception 'Pengguna tidak ditemukan.';
  end if;

  select * into v_row
  from public.user_connections
  where (requester_id = v_uid and receiver_id = p_receiver)
     or (requester_id = p_receiver and receiver_id = v_uid)
  order by updated_at desc
  limit 1;

  if v_row.id is not null then
    if v_row.status = 'accepted' then
      raise exception 'Anda sudah terhubung dengan pengguna ini.';
    end if;
    if v_row.status = 'pending' then
      raise exception 'Permintaan koneksi sudah ada.';
    end if;
    update public.user_connections
      set requester_id = v_uid,
          receiver_id = p_receiver,
          status = 'pending',
          updated_at = now()
      where id = v_row.id
      returning * into v_row;
  else
    insert into public.user_connections (requester_id, receiver_id, status)
    values (v_uid, p_receiver, 'pending')
    returning * into v_row;
  end if;

  select nama into v_name from public.user_pengguna where id = v_uid;

  insert into public.notifications (user_id, type, title, message, link)
  values (
    p_receiver,
    'connection_request',
    'Permintaan koneksi baru',
    coalesce(v_name, 'Seseorang') || ' ingin terhubung dengan Anda.',
    '/connections'
  );

  return v_row;
end;
$$;

create or replace function public.respond_connection(p_id uuid, p_action text)
returns public.user_connections
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_connections;
  v_name text;
begin
  if v_uid is null then
    raise exception 'Anda harus login.';
  end if;

  select * into v_row
  from public.user_connections
  where id = p_id
    and (requester_id = v_uid or receiver_id = v_uid);

  if v_row.id is null then
    raise exception 'Permintaan koneksi tidak ditemukan.';
  end if;

  select nama into v_name from public.user_pengguna where id = v_uid;

  if p_action = 'accept' then
    if v_row.receiver_id <> v_uid then
      raise exception 'Hanya penerima yang dapat menerima permintaan.';
    end if;
    if v_row.status <> 'pending' then
      raise exception 'Permintaan tidak lagi berstatus pending.';
    end if;
    update public.user_connections set status = 'accepted' where id = p_id returning * into v_row;
    insert into public.notifications (user_id, type, title, message, link)
    values (v_row.requester_id, 'connection_accepted', 'Permintaan koneksi diterima',
            coalesce(v_name, 'Seseorang') || ' menerima permintaan koneksi Anda.', '/connections');
    return v_row;

  elsif p_action = 'reject' then
    if v_row.receiver_id <> v_uid then
      raise exception 'Hanya penerima yang dapat menolak permintaan.';
    end if;
    if v_row.status <> 'pending' then
      raise exception 'Permintaan tidak lagi berstatus pending.';
    end if;
    update public.user_connections set status = 'rejected' where id = p_id returning * into v_row;
    insert into public.notifications (user_id, type, title, message, link)
    values (v_row.requester_id, 'connection_rejected', 'Permintaan koneksi ditolak',
            coalesce(v_name, 'Seseorang') || ' menolak permintaan koneksi Anda.', '/connections');
    return v_row;

  elsif p_action = 'cancel' then
    if v_row.requester_id <> v_uid then
      raise exception 'Hanya pengirim yang dapat membatalkan permintaan.';
    end if;
    if v_row.status <> 'pending' then
      raise exception 'Permintaan tidak lagi berstatus pending.';
    end if;
    update public.user_connections set status = 'cancelled' where id = p_id returning * into v_row;
    insert into public.notifications (user_id, type, title, message, link)
    values (v_row.receiver_id, 'connection_cancelled', 'Permintaan koneksi dibatalkan',
            coalesce(v_name, 'Seseorang') || ' membatalkan permintaan koneksi.', '/connections');
    return v_row;

  elsif p_action = 'remove' then
    if v_row.status <> 'accepted' then
      raise exception 'Hanya koneksi aktif yang dapat dihapus.';
    end if;
    delete from public.user_connections where id = p_id;
    return v_row;

  else
    raise exception 'Aksi tidak valid.';
  end if;
end;
$$;

revoke all on function public.request_connection(uuid) from public;
revoke all on function public.respond_connection(uuid, text) from public;
grant execute on function public.request_connection(uuid) to authenticated;
grant execute on function public.respond_connection(uuid, text) to authenticated;

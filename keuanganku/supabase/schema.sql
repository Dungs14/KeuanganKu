-- =============================================================================
-- Skema Database: Web Keuangan Pribadi (Supabase / PostgreSQL)
-- Mata uang: Rupiah (BIGINT bilangan bulat, tanpa desimal)
-- Keamanan: Row Level Security (RLS) aktif di semua tabel
-- =============================================================================

-- Ekstensi UUID (biasanya sudah aktif di Supabase)
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tabel: dompet
-- Saldo akhir TIDAK disimpan di sini, melainkan dihitung lewat view saldo_dompet
-- agar tidak pernah selisih.
-- -----------------------------------------------------------------------------
create table if not exists public.dompet (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null check (char_length(trim(nama)) > 0),
  jenis text not null check (jenis in ('tunai', 'bank', 'ewallet')),
  saldo_awal bigint not null default 0,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_dompet_user_id on public.dompet(user_id);

-- -----------------------------------------------------------------------------
-- 2. Tabel: kategori
-- jenis: 'masuk' atau 'keluar'
-- -----------------------------------------------------------------------------
create table if not exists public.kategori (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null check (char_length(trim(nama)) > 0),
  jenis text not null check (jenis in ('masuk', 'keluar')),
  ikon text not null default 'tag',
  warna text not null default '#059669',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, nama, jenis)
);

create index if not exists idx_kategori_user_id on public.kategori(user_id);

-- -----------------------------------------------------------------------------
-- 3. Tabel: transaksi
-- tanggal menggunakan tipe DATE agar tidak bergeser zona waktu (WIB).
-- jumlah disimpan sebagai BIGINT > 0 (Rupiah bulat).
-- Aturan konsistensi:
--   - transfer: dompet_tujuan_id wajib ada & berbeda dari dompet_id, kategori_id NULL
--   - masuk / keluar: dompet_tujuan_id NULL, kategori_id wajib ada
-- -----------------------------------------------------------------------------
create table if not exists public.transaksi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tanggal date not null default current_date,
  jumlah bigint not null check (jumlah > 0),
  jenis text not null check (jenis in ('masuk', 'keluar', 'transfer')),
  dompet_id uuid not null references public.dompet(id) on delete restrict,
  dompet_tujuan_id uuid references public.dompet(id) on delete restrict,
  kategori_id uuid references public.kategori(id) on delete restrict,
  catatan text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_transaksi_relasi check (
    (
      jenis = 'transfer'
      and dompet_tujuan_id is not null
      and dompet_tujuan_id <> dompet_id
      and kategori_id is null
    )
    or (
      jenis in ('masuk', 'keluar')
      and dompet_tujuan_id is null
      and kategori_id is not null
    )
  )
);

create index if not exists idx_transaksi_user_tanggal
  on public.transaksi(user_id, tanggal desc, created_at desc);
create index if not exists idx_transaksi_dompet_id on public.transaksi(dompet_id);
create index if not exists idx_transaksi_dompet_tujuan_id on public.transaksi(dompet_tujuan_id);
create index if not exists idx_transaksi_kategori_id on public.transaksi(kategori_id);

-- Trigger updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_transaksi_updated_at on public.transaksi;
create trigger trg_transaksi_updated_at
  before update on public.transaksi
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Tabel: anggaran
-- bulan disimpan dalam format 'YYYY-MM' (contoh: '2026-12')
-- -----------------------------------------------------------------------------
create table if not exists public.anggaran (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kategori_id uuid not null references public.kategori(id) on delete cascade,
  bulan char(7) not null check (bulan ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  batas bigint not null check (batas > 0),
  created_at timestamptz not null default now(),
  unique (user_id, kategori_id, bulan)
);

create index if not exists idx_anggaran_user_bulan on public.anggaran(user_id, bulan);

-- -----------------------------------------------------------------------------
-- 5. View: saldo_dompet (security_invoker = true agar mengikuti RLS user)
-- saldo = saldo_awal + masuk - keluar - transfer_keluar + transfer_masuk
-- -----------------------------------------------------------------------------
create or replace view public.saldo_dompet
with (security_invoker = true) as
select
  d.id,
  d.user_id,
  d.nama,
  d.jenis,
  d.saldo_awal,
  d.is_archived,
  d.created_at,
  (
    d.saldo_awal
    + coalesce((
        select sum(t.jumlah) from public.transaksi t
        where t.user_id = d.user_id and t.dompet_id = d.id and t.jenis = 'masuk'
      ), 0)
    - coalesce((
        select sum(t.jumlah) from public.transaksi t
        where t.user_id = d.user_id and t.dompet_id = d.id and t.jenis = 'keluar'
      ), 0)
    - coalesce((
        select sum(t.jumlah) from public.transaksi t
        where t.user_id = d.user_id and t.dompet_id = d.id and t.jenis = 'transfer'
      ), 0)
    + coalesce((
        select sum(t.jumlah) from public.transaksi t
        where t.user_id = d.user_id and t.dompet_tujuan_id = d.id and t.jenis = 'transfer'
      ), 0)
  )::bigint as saldo_sekarang
from public.dompet d;

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- Hanya pemilik akun (auth.uid() = user_id) yang bisa membaca/mengubah data.
-- -----------------------------------------------------------------------------
alter table public.dompet enable row level security;
alter table public.kategori enable row level security;
alter table public.transaksi enable row level security;
alter table public.anggaran enable row level security;

-- Policies: dompet
create policy "dompet_select_own" on public.dompet
  for select using (auth.uid() = user_id);
create policy "dompet_insert_own" on public.dompet
  for insert with check (auth.uid() = user_id);
create policy "dompet_update_own" on public.dompet
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dompet_delete_own" on public.dompet
  for delete using (auth.uid() = user_id);

-- Policies: kategori
create policy "kategori_select_own" on public.kategori
  for select using (auth.uid() = user_id);
create policy "kategori_insert_own" on public.kategori
  for insert with check (auth.uid() = user_id);
create policy "kategori_update_own" on public.kategori
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "kategori_delete_own" on public.kategori
  for delete using (auth.uid() = user_id);

-- Policies: transaksi
create policy "transaksi_select_own" on public.transaksi
  for select using (auth.uid() = user_id);
create policy "transaksi_insert_own" on public.transaksi
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.dompet d where d.id = dompet_id and d.user_id = auth.uid()
    )
    and (
      dompet_tujuan_id is null
      or exists (
        select 1 from public.dompet d2 where d2.id = dompet_tujuan_id and d2.user_id = auth.uid()
      )
    )
    and (
      kategori_id is null
      or exists (
        select 1 from public.kategori k where k.id = kategori_id and k.user_id = auth.uid()
      )
    )
  );
create policy "transaksi_update_own" on public.transaksi
  for update using (auth.uid() = user_id) with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.dompet d where d.id = dompet_id and d.user_id = auth.uid()
    )
    and (
      dompet_tujuan_id is null
      or exists (
        select 1 from public.dompet d2 where d2.id = dompet_tujuan_id and d2.user_id = auth.uid()
      )
    )
    and (
      kategori_id is null
      or exists (
        select 1 from public.kategori k where k.id = kategori_id and k.user_id = auth.uid()
      )
    )
  );
create policy "transaksi_delete_own" on public.transaksi
  for delete using (auth.uid() = user_id);

-- Policies: anggaran
create policy "anggaran_select_own" on public.anggaran
  for select using (auth.uid() = user_id);
create policy "anggaran_insert_own" on public.anggaran
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.kategori k where k.id = kategori_id and k.user_id = auth.uid()
    )
  );
create policy "anggaran_update_own" on public.anggaran
  for update using (auth.uid() = user_id) with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.kategori k where k.id = kategori_id and k.user_id = auth.uid()
    )
  );
create policy "anggaran_delete_own" on public.anggaran
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 7. Seed otomatis dompet & kategori bawaan saat user baru mendaftar
-- -----------------------------------------------------------------------------
create or replace function public.seed_default_user_data()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.dompet (user_id, nama, jenis, saldo_awal)
  values
    (new.id, 'Tunai', 'tunai', 0),
    (new.id, 'Rekening Bank', 'bank', 0),
    (new.id, 'E-Wallet', 'ewallet', 0);

  insert into public.kategori (user_id, nama, jenis, ikon, warna)
  values
    (new.id, 'Makan', 'keluar', 'utensils', '#f97316'),
    (new.id, 'Transport', 'keluar', 'car', '#0284c7'),
    (new.id, 'Tagihan', 'keluar', 'receipt', '#e11d48'),
    (new.id, 'Belanja', 'keluar', 'shopping-bag', '#8b5cf6'),
    (new.id, 'Kesehatan', 'keluar', 'heart-pulse', '#ec4899'),
    (new.id, 'Hiburan', 'keluar', 'gamepad-2', '#eab308'),
    (new.id, 'Lainnya', 'keluar', 'more-horizontal', '#64748b'),
    (new.id, 'Gaji', 'masuk', 'briefcase', '#059669'),
    (new.id, 'Freelance', 'masuk', 'laptop', '#0d9488'),
    (new.id, 'Bonus', 'masuk', 'gift', '#16a34a'),
    (new.id, 'Lainnya', 'masuk', 'plus-circle', '#64748b')
  on conflict (user_id, nama, jenis) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_seed on auth.users;
create trigger on_auth_user_created_seed
  after insert on auth.users
  for each row execute function public.seed_default_user_data();

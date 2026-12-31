# KeuanganKu — Web Keuangan Pribadi

Aplikasi web pencatatan keuangan pribadi berbasis **Next.js + Tailwind CSS + Recharts + Supabase**, dirancang *mobile-first* untuk mata uang **Rupiah (bilangan bulat)** agar bisa menjawab tiga pertanyaan utama:

1. **Berapa uang saya sekarang?** — total saldo & saldo per dompet dihitung otomatis dari `saldo_awal + transaksi`.
2. **Ke mana uang saya pergi?** — grafik donat per kategori dan perbandingan pemasukan vs pengeluaran 6 bulan terakhir.
3. **Apakah bulan ini masih sesuai anggaran?** — batas anggaran per kategori dengan peringatan otomatis saat mencapai 80% atau melebihi batas.

---

## Fitur yang Sudah Tersedia

- **Beranda (`/`)**: Total saldo (bisa disembunyikan), pemasukan/pengeluaran bulan ini, selisih & progres anggaran, kartu tiap dompet, 5 transaksi terakhir, dan tombol aksi cepat.
- **Tambah & Ubah Transaksi (`/tambah`)**: Alur cepat *mobile-first* — switcher `Keluar / Masuk / Transfer`, input Rupiah besar dengan titik ribuan otomatis + preset cepat (`+15rb`, `+25rb`, `+50rb`, dll.), grid ikon kategori, pemilih dompet, tanggal default hari ini (WIB), dan opsi *Simpan & Tambah Lagi*.
- **Riwayat (`/riwayat`)**: Dikelompokkan per tanggal, navigasi bulan / semua bulan, pencarian real-time, filter jenis/dompet/kategori, ubah & hapus dengan dialog konfirmasi.
- **Laporan (`/laporan`)**: Grafik donat per kategori (keluar/masuk), perbandingan 6 bulan terakhir (Recharts), selisih bersih & rasio tabungan, serta kepatuhan anggaran per kategori.
- **Pengaturan (`/pengaturan`)**: Kelola dompet (termasuk arsip), kelola kategori (ikon & warna), atur anggaran bulanan per kategori, ekspor **CSV (Excel)**, cadangan/pulihkan **JSON**, serta status akun Supabase.
- **Login (`/login`)**: Siap untuk **Supabase Auth** (daftar & masuk) dengan **Row Level Security (RLS)**.
- **PWA-ready**: Sudah dilengkapi `public/manifest.json` dan `public/icon.svg` agar bisa dipasang di layar utama ponsel (*Add to Home Screen*).

> Aplikasi mendukung **Mode Lokal** (`localStorage` + data contoh realistis) secara otomatis ketika `.env.local` belum diisi, sehingga bisa langsung dicoba tanpa setup server.

---

## Cara Menjalankan di Lokal

1. Pastikan **Node.js LTS** (v18 atau v20+) sudah terpasang.
2. Buka terminal di folder proyek ini, lalu jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:3000` di browser.

---

## Mengaktifkan Supabase (Sinkronisasi Ponsel & Laptop)

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor**, salin seluruh isi file `supabase/schema.sql`, lalu jalankan (*Run*).
   Skema ini otomatis membuat:
   - Tabel `dompet`, `kategori`, `transaksi`, `anggaran` (dengan `BIGINT` Rupiah, `DATE`, dan `CHECK` constraint transfer)
   - View `saldo_dompet` (`security_invoker = true`) untuk menghitung saldo dinamis
   - **Row Level Security (RLS)** di semua tabel agar hanya pemilik akun yang bisa mengakses datanya
   - Trigger otomatis untuk membuat dompet & kategori bawaan saat akun baru mendaftar
3. Salin `.env.local.example` menjadi `.env.local`, lalu isi nilainya dari **Project Settings → API** di Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
4. Restart server (`npm run dev`). Aplikasi otomatis beralih dari Mode Lokal ke mode Supabase + Login.

---

## Deploy ke GitHub Pages

Aplikasi ini sudah dikonfigurasi untuk **static export** (`output: "export"` → folder `out/`) dan dilengkapi workflow otomatis [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) serta `public/.nojekyll`.

### Langkah Deploy

1. Buat repositori baru di GitHub (contoh: `keuangan-pribadi`).
   > Pada paket GitHub Free, GitHub Pages hanya tersedia untuk repositori **public**. Jangan khawatir: tanpa Supabase, data keuangan Anda **tidak dikirim ke GitHub** — semuanya tersimpan lokal di `localStorage` browser masing-masing.
2. Push seluruh isi folder proyek ini ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Deploy KeuanganKu ke GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/USERNAME/keuangan-pribadi.git
   git push -u origin main
   ```
3. Di GitHub, buka **Settings → Pages → Build and deployment → Source**, lalu pilih **GitHub Actions**.
4. *(Opsional — jika ingin sinkronisasi Supabase + Login)*:
   - Buka **Settings → Secrets and variables → Actions → Variables**
   - Tambahkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` *(jangan pernah memasukkan `service_role` key!)*
   - Di dashboard Supabase → **Authentication → URL Configuration**:
     - **Site URL**: `https://USERNAME.github.io/keuangan-pribadi/`
     - **Redirect URLs**: `https://USERNAME.github.io/keuangan-pribadi/login/`
5. Buka tab **Actions** dan tunggu workflow **Deploy to GitHub Pages** selesai hijau. Website akan aktif di:
   `https://USERNAME.github.io/keuangan-pribadi/` (atau `https://USERNAME.github.io/` jika nama repositorinya `USERNAME.github.io`).

### Uji Build Statis di Lokal (Opsional)

```bash
# Linux/macOS
NEXT_PUBLIC_BASE_PATH=/keuangan-pribadi npm run build

# Windows PowerShell
$env:NEXT_PUBLIC_BASE_PATH="/keuangan-pribadi"; npm run build
```

Hasil file statis tersedia di folder `out/`.

---

## Catatan Keamanan

- Jangan pernah menyimpan PIN ATM, CVV, atau kata sandi m-banking di aplikasi ini.
- Seluruh nominal disimpan sebagai bilangan bulat Rupiah (`BIGINT`).
- Transaksi `transfer` **tidak dihitung** dalam total pemasukan maupun pengeluaran bulanan agar laporan tetap akurat.

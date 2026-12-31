"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  Palette,
  Plus,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useFinance } from "@/components/FinanceProvider";
import { TransactionItem } from "@/components/TransactionItem";
import { EmptyState } from "@/components/EmptyState";
import {
  hitungKategoriBreakdown,
  hitungProgresAnggaran,
  hitungRingkasanBulan,
} from "@/lib/calculations";
import { getDompetGradient, getDompetIcon, getDompetLabel } from "@/lib/icons";
import { cn, currentMonthKey, formatMonthLabel, formatRupiah } from "@/lib/utils";

export default function BerandaPage() {
  const {
    ready,
    error,
    mode,
    dompet,
    saldoDompet,
    totalSaldo,
    kategori,
    transaksi,
    anggaran,
    hideBalance,
    toggleHideBalance,
    preferences,
  } = useFinance();

  const bulanIni = currentMonthKey();

  const dompetMap = useMemo(() => new Map(dompet.map((d) => [d.id, d])), [dompet]);
  const kategoriMap = useMemo(() => new Map(kategori.map((k) => [k.id, k])), [kategori]);

  const activeWallets = useMemo(
    () => saldoDompet.filter((d) => !d.is_archived),
    [saldoDompet]
  );

  const ringkasan = useMemo(
    () => hitungRingkasanBulan(transaksi, bulanIni),
    [transaksi, bulanIni]
  );

  const topKategori = useMemo(
    () => hitungKategoriBreakdown(transaksi, kategori, bulanIni, "keluar").slice(0, 4),
    [transaksi, kategori, bulanIni]
  );

  const progresAnggaran = useMemo(
    () => hitungProgresAnggaran(anggaran, transaksi, kategori, bulanIni),
    [anggaran, transaksi, kategori, bulanIni]
  );

  const peringatanAnggaran = useMemo(
    () => progresAnggaran.filter((p) => p.status !== "aman"),
    [progresAnggaran]
  );

  const totalBatasAnggaran = useMemo(
    () => progresAnggaran.reduce((sum, p) => sum + p.anggaran.batas, 0),
    [progresAnggaran]
  );

  const totalTerpakaiAnggaran = useMemo(
    () => progresAnggaran.reduce((sum, p) => sum + p.terpakai, 0),
    [progresAnggaran]
  );

  const persenAnggaranTotal =
    totalBatasAnggaran > 0
      ? Math.round((totalTerpakaiAnggaran / totalBatasAnggaran) * 100)
      : 0;

  const recentTransaksi = useMemo(() => transaksi.slice(0, 5), [transaksi]);

  const mask = (amount: number, opts?: { compact?: boolean; withSign?: boolean }) =>
    hideBalance ? "Rp ••••••" : formatRupiah(amount, opts);

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-3xl bg-slate-200/80" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        </div>
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
            {formatMonthLabel(bulanIni)}
          </p>
          <h1 className="mt-0.5 truncate text-2xl font-extrabold tracking-tight text-slate-900">
            Halo, {preferences.displayName.trim() || "KeuanganKu"}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/pengaturan?tab=tampilan"
            title="Ganti warna background, ikon & nama"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-white hover:text-brand-700"
          >
            <Palette className="h-4 w-4" />
          </Link>
          {mode === "local" && (
            <Link
              href="/pengaturan?tab=data"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/80 transition hover:bg-amber-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Mode Lokal
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Hero Saldo Card */}
      <section className="brand-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-soft sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-8 h-40 w-40 rounded-full bg-white/15 blur-2xl" />

        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Total Saldo Sekarang
            </span>
            <button
              type="button"
              onClick={toggleHideBalance}
              aria-label={hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <p className="tabular-nums mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {mask(totalSaldo)}
          </p>

          {/* Arus Kas Bulan Ini */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-white/85">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/25">
                  <ArrowDownLeft className="h-3.5 w-3.5 text-white" />
                </span>
                <span className="text-xs font-medium">Pemasukan</span>
              </div>
              <p className="tabular-nums mt-1.5 text-base font-bold sm:text-lg">
                {mask(ringkasan.totalMasuk)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-white/85">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-400/30">
                  <ArrowUpRight className="h-3.5 w-3.5 text-rose-100" />
                </span>
                <span className="text-xs font-medium">Pengeluaran</span>
              </div>
              <p className="tabular-nums mt-1.5 text-base font-bold sm:text-lg">
                {mask(ringkasan.totalKeluar)}
              </p>
            </div>
          </div>

          {/* Aksi Cepat */}
          <div className="mt-5 grid grid-cols-3 gap-2">
            <Link
              href="/tambah?jenis=keluar"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-rose-600 shadow-sm transition hover:bg-rose-50 active:scale-[0.98]"
            >
              <ArrowUpRight className="h-4 w-4" />
              Keluar
            </Link>
            <Link
              href="/tambah?jenis=masuk"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50 active:scale-[0.98]"
            >
              <ArrowDownLeft className="h-4 w-4" />
              Masuk
            </Link>
            <Link
              href="/tambah?jenis=transfer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/20 px-3 py-2.5 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-white/30 active:scale-[0.98]"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Transfer
            </Link>
          </div>
        </div>
      </section>

      {/* Status Anggaran Bulan Ini */}
      <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                ringkasan.selisih >= 0
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              )}
            >
              {peringatanAnggaran.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              ) : (
                <TrendingUp className="h-4 w-4" />
              )}
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Selisih bulan ini:{" "}
                <span
                  className={cn(
                    "tabular-nums",
                    ringkasan.selisih >= 0 ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {mask(ringkasan.selisih, { withSign: true })}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                {totalBatasAnggaran > 0
                  ? `Terpakai ${persenAnggaranTotal}% dari total anggaran ${mask(totalBatasAnggaran)}`
                  : ringkasan.totalMasuk > 0
                    ? `Rasio tabungan ${ringkasan.rasioTabungan}% dari pemasukan bulan ini`
                    : "Belum ada anggaran diatur bulan ini."}
              </p>
            </div>
          </div>
          <Link
            href="/pengaturan?tab=anggaran"
            className="shrink-0 text-xs font-bold text-brand-700 hover:underline"
          >
            Atur
          </Link>
        </div>

        {totalBatasAnggaran > 0 && (
          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  persenAnggaranTotal > 100
                    ? "bg-rose-500"
                    : persenAnggaranTotal >= 80
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                )}
                style={{ width: `${Math.min(100, Math.max(0, persenAnggaranTotal))}%` }}
              />
            </div>

            {peringatanAnggaran.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {peringatanAnggaran.map((p) => (
                  <span
                    key={p.anggaran.id}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      p.status === "melebihi"
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                    )}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    {p.kategori.nama}: {p.persen}%
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Dompet Terpisah */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Dompet Saya</h2>
          <Link
            href="/pengaturan?tab=dompet"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 hover:underline"
          >
            Kelola
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
          {activeWallets.map((w) => {
            const Icon = getDompetIcon(w.jenis, preferences.walletIcons[w.id]);
            return (
              <Link
                key={w.id}
                href={`/riwayat?dompet=${w.id}`}
                className="flex min-w-[168px] shrink-0 flex-col justify-between rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-soft sm:min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                      getDompetGradient(w.jenis)
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {getDompetLabel(w.jenis)}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="truncate text-xs font-semibold text-slate-500">{w.nama}</p>
                  <p className="tabular-nums mt-0.5 truncate text-base font-extrabold text-slate-900">
                    {mask(w.saldo_sekarang)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Grid Bawah: 5 Transaksi Terakhir + Ke Mana Uang Pergi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* 5 Transaksi Terakhir */}
        <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 lg:col-span-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">5 Transaksi Terakhir</h2>
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 hover:underline"
            >
              Lihat semua
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTransaksi.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Belum ada transaksi"
              description="Catat pemasukan atau pengeluaran pertama Anda hanya dalam beberapa detik."
              actionLabel="Tambah Transaksi"
              actionHref="/tambah"
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTransaksi.map((t) => (
                <TransactionItem
                  key={t.id}
                  transaksi={t}
                  dompetMap={dompetMap}
                  kategoriMap={kategoriMap}
                  showDate
                  hideAmount={hideBalance}
                />
              ))}
            </div>
          )}

          <Link
            href="/tambah"
            className="mt-4 hidden w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50 md:flex"
          >
            <Plus className="h-4 w-4" />
            Catat transaksi baru
          </Link>
        </section>

        {/* Ke Mana Uang Pergi (Top Kategori) */}
        <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Pengeluaran Terbesar</h2>
            <Link
              href="/laporan"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 hover:underline"
            >
              Laporan
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {topKategori.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Belum ada pengeluaran bulan ini.
            </p>
          ) : (
            <div className="space-y-3.5">
              {topKategori.map((row) => (
                <div key={row.kategori_id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: row.warna }}
                      />
                      <span className="truncate font-semibold text-slate-800">{row.nama}</span>
                    </div>
                    <span className="tabular-nums shrink-0 font-bold text-slate-900">
                      {mask(row.total, { compact: true })}{" "}
                      <span className="font-medium text-slate-400">({row.persen}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, row.persen)}%`,
                        backgroundColor: row.warna,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

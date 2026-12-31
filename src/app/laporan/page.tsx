"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Scale,
  Wallet,
} from "lucide-react";
import { useFinance } from "@/components/FinanceProvider";
import { CategoryDonutChart, MonthlyTrendChart } from "@/components/Charts";
import {
  hitungKategoriBreakdown,
  hitungProgresAnggaran,
  hitungRingkasanBulan,
  hitungTrenBulanan,
} from "@/lib/calculations";
import { getKategoriIcon } from "@/lib/icons";
import { cn, currentMonthKey, formatMonthLabel, formatRupiah, shiftMonthKey } from "@/lib/utils";

export default function LaporanPage() {
  const { ready, kategori, transaksi, anggaran } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey());
  const [breakdownJenis, setBreakdownJenis] = useState<"keluar" | "masuk">("keluar");

  const ringkasan = useMemo(
    () => hitungRingkasanBulan(transaksi, selectedMonth),
    [transaksi, selectedMonth]
  );

  const prevRingkasan = useMemo(
    () => hitungRingkasanBulan(transaksi, shiftMonthKey(selectedMonth, -1)),
    [transaksi, selectedMonth]
  );

  const breakdown = useMemo(
    () => hitungKategoriBreakdown(transaksi, kategori, selectedMonth, breakdownJenis),
    [transaksi, kategori, selectedMonth, breakdownJenis]
  );

  const totalBreakdown = breakdownJenis === "keluar" ? ringkasan.totalKeluar : ringkasan.totalMasuk;

  const tren = useMemo(
    () => hitungTrenBulanan(transaksi, selectedMonth, 6),
    [transaksi, selectedMonth]
  );

  const progresAnggaran = useMemo(
    () => hitungProgresAnggaran(anggaran, transaksi, kategori, selectedMonth),
    [anggaran, transaksi, kategori, selectedMonth]
  );

  const deltaKeluar = ringkasan.totalKeluar - prevRingkasan.totalKeluar;

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-40 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        </div>
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Month Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Laporan</h1>
          <p className="text-xs text-slate-500">
            Analisis ke mana uang pergi dan perbandingan antar bulan.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-slate-200/70">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[126px] text-center text-xs font-bold text-slate-900">
            {formatMonthLabel(selectedMonth)}
          </span>
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <div className="flex items-center gap-2 text-emerald-600">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-slate-500">Total Masuk</span>
          </div>
          <p className="tabular-nums mt-3 text-xl font-extrabold text-slate-900">
            {formatRupiah(ringkasan.totalMasuk)}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <div className="flex items-center gap-2 text-rose-600">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-slate-500">Total Keluar</span>
          </div>
          <p className="tabular-nums mt-3 text-xl font-extrabold text-slate-900">
            {formatRupiah(ringkasan.totalKeluar)}
          </p>
          {prevRingkasan.totalKeluar > 0 && (
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {deltaKeluar === 0
                ? "Sama dengan bulan lalu"
                : deltaKeluar > 0
                  ? `Naik ${formatRupiah(deltaKeluar, { compact: true })} dari bulan lalu`
                  : `Hemat ${formatRupiah(Math.abs(deltaKeluar), { compact: true })} dari bulan lalu`}
            </p>
          )}
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <div className="flex items-center gap-2 text-sky-600">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50">
              <Scale className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-slate-500">Selisih Bersih</span>
          </div>
          <p
            className={cn(
              "tabular-nums mt-3 text-xl font-extrabold",
              ringkasan.selisih >= 0 ? "text-emerald-600" : "text-rose-600"
            )}
          >
            {formatRupiah(ringkasan.selisih, { withSign: true })}
          </p>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            {ringkasan.totalMasuk > 0
              ? `Rasio tabungan: ${ringkasan.rasioTabungan}%`
              : "Transfer antar dompet tidak dihitung"}
          </p>
        </div>
      </div>

      {/* Breakdown per Kategori */}
      <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Ringkasan per Kategori</h2>
            <p className="text-xs text-slate-500">{formatMonthLabel(selectedMonth)}</p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setBreakdownJenis("keluar")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                breakdownJenis === "keluar"
                  ? "bg-white text-rose-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setBreakdownJenis("masuk")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                breakdownJenis === "masuk"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          <CategoryDonutChart
            data={breakdown}
            total={totalBreakdown}
            label={breakdownJenis === "keluar" ? "Total Keluar" : "Total Masuk"}
          />

          <div className="space-y-3">
            {breakdown.length === 0 ? (
              <p className="text-center text-xs text-slate-500">
                Belum ada transaksi {breakdownJenis} pada bulan ini.
              </p>
            ) : (
              breakdown.map((row) => {
                const Icon = getKategoriIcon(row.ikon);
                return (
                  <div key={row.kategori_id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                          style={{ backgroundColor: row.warna }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{row.nama}</p>
                          <p className="text-[11px] text-slate-400">
                            {row.jumlahTransaksi} transaksi · {row.persen}%
                          </p>
                        </div>
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-bold text-slate-900">
                        {formatRupiah(row.total)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, row.persen)}%`,
                          backgroundColor: row.warna,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Perbandingan 6 Bulan */}
      <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Perbandingan 6 Bulan Terakhir</h2>
            <p className="text-xs text-slate-500">Pemasukan vs Pengeluaran (tanpa transfer)</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Masuk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Keluar
            </span>
          </div>
        </div>

        <MonthlyTrendChart data={tren} />
      </section>

      {/* Status Anggaran Bulan Ini */}
      <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Kepatuhan Anggaran</h2>
            <p className="text-xs text-slate-500">
              Peringatan muncul otomatis saat pemakaian mencapai 80%.
            </p>
          </div>
          <Link
            href="/pengaturan?tab=anggaran"
            className="text-xs font-bold text-brand-700 hover:underline"
          >
            Atur anggaran
          </Link>
        </div>

        {progresAnggaran.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-8 text-center">
            <Wallet className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-700">
              Belum ada anggaran untuk {formatMonthLabel(selectedMonth)}
            </p>
            <Link
              href="/pengaturan?tab=anggaran"
              className="mt-3 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Buat anggaran
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {progresAnggaran.map((item) => (
              <div key={item.anggaran.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.kategori.warna }}
                    />
                    <span className="font-bold text-slate-900">{item.kategori.nama}</span>
                    {item.status !== "aman" && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          item.status === "melebihi"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        )}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {item.status === "melebihi" ? "Melebihi batas" : "Hampir batas"}
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums font-semibold text-slate-600">
                    <strong className="text-slate-900">{formatRupiah(item.terpakai)}</strong> /{" "}
                    {formatRupiah(item.anggaran.batas)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      item.status === "melebihi"
                        ? "bg-rose-500"
                        : item.status === "hampir"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    )}
                    style={{ width: `${Math.min(100, Math.max(0, item.persen))}%` }}
                  />
                </div>
                <p className="tabular-nums text-[11px] text-slate-500">
                  {item.sisa >= 0
                    ? `Sisa ${formatRupiah(item.sisa)} (${100 - item.persen}% tersisa)`
                    : `Lewat ${formatRupiah(Math.abs(item.sisa))} dari batas bulan ini`}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

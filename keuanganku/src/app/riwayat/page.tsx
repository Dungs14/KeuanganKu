"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useFinance } from "@/components/FinanceProvider";
import { TransactionItem } from "@/components/TransactionItem";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import type { JenisTransaksi, Transaksi } from "@/types/finance";
import {
  cn,
  currentMonthKey,
  formatMonthLabel,
  formatRupiah,
  formatTanggalPanjang,
  shiftMonthKey,
} from "@/lib/utils";

function RiwayatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { ready, dompet, kategori, transaksi, removeTransaksi, showToast } = useFinance();

  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey());
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterJenis, setFilterJenis] = useState<JenisTransaksi | "semua">("semua");
  const [filterDompet, setFilterDompet] = useState<string>(searchParams.get("dompet") ?? "semua");
  const [filterKategori, setFilterKategori] = useState<string>("semua");
  const [showFilterPanel, setShowFilterPanel] = useState(
    Boolean(searchParams.get("dompet"))
  );
  const [targetDelete, setTargetDelete] = useState<Transaksi | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dompetMap = useMemo(() => new Map(dompet.map((d) => [d.id, d])), [dompet]);
  const kategoriMap = useMemo(() => new Map(kategori.map((k) => [k.id, k])), [kategori]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transaksi.filter((t) => {
      if (!showAllMonths && !t.tanggal.startsWith(selectedMonth)) return false;
      if (filterJenis !== "semua" && t.jenis !== filterJenis) return false;
      if (
        filterDompet !== "semua" &&
        t.dompet_id !== filterDompet &&
        t.dompet_tujuan_id !== filterDompet
      ) {
        return false;
      }
      if (filterKategori !== "semua" && t.kategori_id !== filterKategori) return false;

      if (q) {
        const kat = t.kategori_id ? kategoriMap.get(t.kategori_id)?.nama ?? "" : "";
        const w1 = dompetMap.get(t.dompet_id)?.nama ?? "";
        const w2 = t.dompet_tujuan_id ? dompetMap.get(t.dompet_tujuan_id)?.nama ?? "" : "";
        const haystack = `${t.catatan} ${kat} ${w1} ${w2} ${t.jumlah}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    transaksi,
    showAllMonths,
    selectedMonth,
    filterJenis,
    filterDompet,
    filterKategori,
    searchQuery,
    kategoriMap,
    dompetMap,
  ]);

  const summary = useMemo(() => {
    let masuk = 0;
    let keluar = 0;
    for (const t of filtered) {
      if (t.jenis === "masuk") masuk += t.jumlah;
      if (t.jenis === "keluar") keluar += t.jumlah;
    }
    return { masuk, keluar };
  }, [filtered]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaksi[]>();
    for (const t of filtered) {
      const list = map.get(t.tanggal) ?? [];
      list.push(t);
      map.set(t.tanggal, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  const activeFilterCount =
    (filterJenis !== "semua" ? 1 : 0) +
    (filterDompet !== "semua" ? 1 : 0) +
    (filterKategori !== "semua" ? 1 : 0);

  const resetFilters = () => {
    setFilterJenis("semua");
    setFilterDompet("semua");
    setFilterKategori("semua");
    setSearchQuery("");
  };

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await removeTransaksi(targetDelete.id);
      setTargetDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus transaksi.", "error");
    } finally {
      setDeleting(false);
    }
  };

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-40 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Riwayat Transaksi
          </h1>
          <p className="text-xs text-slate-500">
            Cari, filter, ubah, atau hapus catatan keuangan Anda.
          </p>
        </div>
        <Link
          href="/tambah"
          className="hidden items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 md:inline-flex"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </Link>
      </div>

      {/* Month Navigator & Summary */}
      <div className="rounded-3xl bg-white p-4 shadow-card ring-1 ring-slate-200/70 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={showAllMonths}
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[132px] text-center text-sm font-bold text-slate-900">
              {showAllMonths ? "Semua Bulan" : formatMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              disabled={showAllMonths}
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAllMonths((v) => !v)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition",
              showAllMonths
                ? "bg-brand-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {showAllMonths ? "Tampilkan per bulan" : "Lihat semua bulan"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
          <div>
            <p className="text-[11px] font-medium text-slate-500">Masuk</p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-emerald-600">
              {formatRupiah(summary.masuk, { compact: true })}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">Keluar</p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-rose-600">
              {formatRupiah(summary.keluar, { compact: true })}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500">Jumlah Data</p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-slate-900">
              {filtered.length}
            </p>
          </div>
        </div>
      </div>

      {/* Search + Filter Controls */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari catatan, kategori, dompet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 shadow-card placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-600"
                aria-label="Hapus pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilterPanel((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-bold shadow-card transition",
              showFilterPanel || activeFilterCount > 0
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {activeFilterCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {showFilterPanel && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/70 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Jenis
              </label>
              <select
                value={filterJenis}
                onChange={(e) => setFilterJenis(e.target.value as JenisTransaksi | "semua")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:outline-none"
              >
                <option value="semua">Semua jenis</option>
                <option value="keluar">Pengeluaran</option>
                <option value="masuk">Pemasukan</option>
                <option value="transfer">Transfer</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Dompet
              </label>
              <select
                value={filterDompet}
                onChange={(e) => setFilterDompet(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:outline-none"
              >
                <option value="semua">Semua dompet</option>
                {dompet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Kategori
              </label>
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-brand-500 focus:outline-none"
              >
                <option value="semua">Semua kategori</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama} ({k.jenis})
                  </option>
                ))}
              </select>
            </div>

            {(activeFilterCount > 0 || searchQuery) && (
              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Reset semua filter
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grouped Transaction List */}
      {grouped.length === 0 ? (
        <EmptyState
          icon={ListOrdered}
          title="Tidak ada transaksi ditemukan"
          description="Coba ubah filter pencarian atau catat transaksi baru untuk bulan ini."
          actionLabel={activeFilterCount > 0 || searchQuery ? "Reset Filter" : "Tambah Transaksi"}
          actionHref={activeFilterCount > 0 || searchQuery ? undefined : "/tambah"}
          onAction={activeFilterCount > 0 || searchQuery ? resetFilters : undefined}
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([tanggal, items]) => {
            const harianKeluar = items
              .filter((i) => i.jenis === "keluar")
              .reduce((s, i) => s + i.jumlah, 0);
            const harianMasuk = items
              .filter((i) => i.jenis === "masuk")
              .reduce((s, i) => s + i.jumlah, 0);
            return (
              <section
                key={tanggal}
                className="overflow-hidden rounded-3xl bg-white px-5 py-3 shadow-card ring-1 ring-slate-200/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="text-xs font-bold text-slate-700">
                    {formatTanggalPanjang(tanggal)}
                  </h2>
                  <div className="tabular-nums flex items-center gap-3 text-[11px] font-semibold">
                    {harianMasuk > 0 && (
                      <span className="text-emerald-600">+{formatRupiah(harianMasuk)}</span>
                    )}
                    {harianKeluar > 0 && (
                      <span className="text-rose-600">-{formatRupiah(harianKeluar)}</span>
                    )}
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {items.map((t) => (
                    <TransactionItem
                      key={t.id}
                      transaksi={t}
                      dompetMap={dompetMap}
                      kategoriMap={kategoriMap}
                      onEdit={(tx) => router.push(`/tambah?edit=${tx.id}`)}
                      onDelete={(tx) => setTargetDelete(tx)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(targetDelete)}
        title="Hapus transaksi ini?"
        description={
          targetDelete
            ? `Transaksi ${formatRupiah(targetDelete.jumlah)} akan dihapus dan saldo dompet otomatis dihitung ulang.`
            : ""
        }
        confirmLabel="Hapus"
        destructive
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setTargetDelete(null)}
      />
    </div>
  );
}

export default function RiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-12 w-40 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
        </div>
      }
    >
      <RiwayatContent />
    </Suspense>
  );
}

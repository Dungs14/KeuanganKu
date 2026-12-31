"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, Calendar, Check, FileText, Trash2 } from "lucide-react";
import type { JenisTransaksi, Transaksi } from "@/types/finance";
import { getDompetIcon, getKategoriIcon } from "@/lib/icons";
import {
  cn,
  formatRibuanInput,
  formatRupiah,
  parseRupiahInput,
  todayWIB,
} from "@/lib/utils";
import { useFinance } from "./FinanceProvider";
import { ConfirmDialog } from "./ConfirmDialog";

const NOMINAL_PRESETS = [15_000, 25_000, 50_000, 100_000, 250_000, 500_000];

interface TransactionFormProps {
  initialJenis?: JenisTransaksi;
  editTransaksi?: Transaksi;
}

export function TransactionForm({ initialJenis = "keluar", editTransaksi }: TransactionFormProps) {
  const router = useRouter();
  const {
    dompet,
    saldoDompet,
    kategori,
    preferences,
    addTransaksi,
    editTransaksi: saveEditTransaksi,
    removeTransaksi,
    showToast,
  } = useFinance();

  const isEdit = Boolean(editTransaksi);

  const activeDompet = useMemo(
    () => dompet.filter((d) => !d.is_archived || d.id === editTransaksi?.dompet_id || d.id === editTransaksi?.dompet_tujuan_id),
    [dompet, editTransaksi]
  );

  const saldoMap = useMemo(
    () => new Map(saldoDompet.map((s) => [s.id, s.saldo_sekarang])),
    [saldoDompet]
  );

  const [jenis, setJenis] = useState<JenisTransaksi>(editTransaksi?.jenis ?? initialJenis);
  const [jumlahStr, setJumlahStr] = useState<string>(
    editTransaksi ? formatRibuanInput(String(editTransaksi.jumlah)) : ""
  );
  const [dompetId, setDompetId] = useState<string>(
    editTransaksi?.dompet_id ?? activeDompet[0]?.id ?? ""
  );
  const [dompetTujuanId, setDompetTujuanId] = useState<string>(
    editTransaksi?.dompet_tujuan_id ?? activeDompet[1]?.id ?? ""
  );
  const [kategoriId, setKategoriId] = useState<string>(editTransaksi?.kategori_id ?? "");
  const [tanggal, setTanggal] = useState<string>(editTransaksi?.tanggal ?? todayWIB());
  const [catatan, setCatatan] = useState<string>(editTransaksi?.catatan ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const kategoriByJenis = useMemo(
    () =>
      kategori.filter(
        (k) =>
          k.jenis === (jenis === "masuk" ? "masuk" : "keluar") &&
          (!k.is_archived || k.id === editTransaksi?.kategori_id)
      ),
    [kategori, jenis, editTransaksi]
  );

  // Sinkronkan default dompet saat state siap
  useEffect(() => {
    if (!dompetId && activeDompet.length > 0) {
      setDompetId(activeDompet[0].id);
    }
    if (jenis === "transfer" && (!dompetTujuanId || dompetTujuanId === dompetId)) {
      const other = activeDompet.find((d) => d.id !== (dompetId || activeDompet[0]?.id));
      if (other) setDompetTujuanId(other.id);
    }
  }, [activeDompet, dompetId, dompetTujuanId, jenis]);

  // Sinkronkan default kategori saat jenis berubah
  useEffect(() => {
    if (jenis === "transfer") return;
    const valid = kategoriByJenis.some((k) => k.id === kategoriId);
    if (!valid && kategoriByJenis.length > 0) {
      setKategoriId(kategoriByJenis[0].id);
    }
  }, [jenis, kategoriByJenis, kategoriId]);

  const nominal = parseRupiahInput(jumlahStr);

  const handleSetYesterday = () => {
    const today = todayWIB();
    const [y, m, d] = today.split("-").map(Number);
    const yesterday = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
    setTanggal(yesterday);
  };

  const handleAddPreset = (amount: number) => {
    const current = parseRupiahInput(jumlahStr);
    const next = current + amount;
    setJumlahStr(formatRibuanInput(String(next)));
    setFormError(null);
  };

  const submitTransaction = async (keepAdding = false) => {
    setFormError(null);

    if (nominal <= 0) {
      setFormError("Masukkan jumlah Rupiah lebih dari 0.");
      return;
    }

    if (!dompetId) {
      setFormError("Pilih dompet terlebih dahulu.");
      return;
    }

    if (jenis === "transfer") {
      if (!dompetTujuanId) {
        setFormError("Pilih dompet tujuan transfer.");
        return;
      }
      if (dompetTujuanId === dompetId) {
        setFormError("Dompet tujuan harus berbeda dari dompet asal.");
        return;
      }
    } else if (!kategoriId) {
      setFormError("Pilih kategori transaksi.");
      return;
    }

    if (!tanggal) {
      setFormError("Pilih tanggal transaksi.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        tanggal,
        jumlah: nominal,
        jenis,
        dompet_id: dompetId,
        dompet_tujuan_id: jenis === "transfer" ? dompetTujuanId : null,
        kategori_id: jenis === "transfer" ? null : kategoriId,
        catatan,
      };

      if (isEdit && editTransaksi) {
        await saveEditTransaksi(editTransaksi.id, payload);
        router.push("/riwayat");
        return;
      }

      await addTransaksi(payload);

      if (keepAdding) {
        setJumlahStr("");
        setCatatan("");
      } else {
        router.push("/");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan transaksi.";
      setFormError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitTransaction(false);
  };

  const handleConfirmDelete = async () => {
    if (!editTransaksi) return;
    setSubmitting(true);
    try {
      await removeTransaksi(editTransaksi.id);
      router.push("/riwayat");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus transaksi.";
      showToast(msg, "error");
      setSubmitting(false);
    }
  };

  const accentBorder =
    jenis === "masuk"
      ? "focus-within:border-emerald-500 focus-within:ring-emerald-500/20"
      : jenis === "transfer"
        ? "focus-within:border-sky-500 focus-within:ring-sky-500/20"
        : "focus-within:border-rose-500 focus-within:ring-rose-500/20";

  return (
    <div className="mx-auto max-w-xl">
      {/* Top Bar */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              {isEdit ? "Ubah Transaksi" : "Tambah Transaksi"}
            </h1>
            <p className="text-xs text-slate-500">
              {isEdit
                ? "Perbarui detail lalu simpan perubahan."
                : "Isi jumlah, pilih kategori, simpan."}
            </p>
          </div>
        </div>

        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
            aria-label="Hapus transaksi"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Segmented Switcher Jenis */}
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/70 p-1">
          {(
            [
              { value: "keluar", label: "Keluar", activeClass: "bg-white text-rose-600 shadow-sm" },
              { value: "masuk", label: "Masuk", activeClass: "bg-white text-emerald-700 shadow-sm" },
              { value: "transfer", label: "Transfer", activeClass: "bg-white text-sky-700 shadow-sm" },
            ] as const
          ).map((item) => {
            const active = jenis === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setJenis(item.value);
                  setFormError(null);
                }}
                className={cn(
                  "rounded-xl py-2.5 text-sm font-bold transition",
                  active ? item.activeClass : "text-slate-600 hover:text-slate-900"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Big Rupiah Amount Card */}
        <div
          className={cn(
            "rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-card ring-4 ring-transparent transition",
            accentBorder
          )}
        >
          <label htmlFor="nominal-input" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Jumlah (Rupiah)
          </label>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={cn(
                "text-2xl font-bold",
                jenis === "masuk"
                  ? "text-emerald-600"
                  : jenis === "transfer"
                    ? "text-sky-600"
                    : "text-rose-500"
              )}
            >
              Rp
            </span>
            <input
              id="nominal-input"
              type="text"
              inputMode="numeric"
              autoFocus={!isEdit}
              placeholder="0"
              value={jumlahStr}
              onChange={(e) => {
                setJumlahStr(formatRibuanInput(e.target.value));
                setFormError(null);
              }}
              className="tabular-nums w-full bg-transparent text-4xl font-extrabold tracking-tight text-slate-900 placeholder:text-slate-300 focus:outline-none"
            />
            {jumlahStr && (
              <button
                type="button"
                onClick={() => setJumlahStr("")}
                className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200"
              >
                Reset
              </button>
            )}
          </div>

          {/* Preset Cepat */}
          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-0.5">
            {NOMINAL_PRESETS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => handleAddPreset(amount)}
                className="tabular-nums shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 active:scale-95"
              >
                +{amount / 1000}rb
              </button>
            ))}
          </div>
        </div>

        {/* Kategori Grid (for masuk / keluar) */}
        {jenis !== "transfer" && (
          <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Kategori
            </p>
            {kategoriByJenis.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada kategori. Tambahkan dulu di halaman Pengaturan.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {kategoriByJenis.map((kat) => {
                  const Icon = getKategoriIcon(kat.ikon);
                  const selected = kategoriId === kat.id;
                  return (
                    <button
                      key={kat.id}
                      type="button"
                      onClick={() => setKategoriId(kat.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition active:scale-95",
                        selected
                          ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                          : "border-slate-200/80 bg-white hover:bg-slate-50"
                      )}
                    >
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: kat.warna }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span
                        className={cn(
                          "line-clamp-1 text-xs",
                          selected ? "font-bold text-brand-800" : "font-medium text-slate-700"
                        )}
                      >
                        {kat.nama}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Dompet Selector */}
        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {jenis === "transfer" ? "Dari Dompet" : "Dompet"}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {activeDompet.map((d) => {
              const Icon = getDompetIcon(d.jenis, preferences.walletIcons[d.id]);
              const selected = dompetId === d.id;
              const saldo = saldoMap.get(d.id) ?? d.saldo_awal;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDompetId(d.id);
                    if (jenis === "transfer" && dompetTujuanId === d.id) {
                      const other = activeDompet.find((item) => item.id !== d.id);
                      if (other) setDompetTujuanId(other.id);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98]",
                    selected
                      ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                      : "border-slate-200/80 bg-white hover:bg-slate-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      selected ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{d.nama}</p>
                    <p className="tabular-nums truncate text-[11px] text-slate-500">
                      {formatRupiah(saldo, { compact: true })}
                    </p>
                  </div>
                  {selected && <Check className="h-4 w-4 shrink-0 text-brand-600" />}
                </button>
              );
            })}
          </div>

          {jenis === "transfer" && (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Ke Dompet Tujuan
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {activeDompet.filter((d) => d.id !== dompetId).length === 0 ? (
                <p className="text-xs text-rose-600">
                  Tambahkan minimal 2 dompet di halaman Pengaturan untuk mencatat transfer.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activeDompet
                    .filter((d) => d.id !== dompetId)
                    .map((d) => {
                      const Icon = getDompetIcon(d.jenis, preferences.walletIcons[d.id]);
                      const selected = dompetTujuanId === d.id;
                      const saldo = saldoMap.get(d.id) ?? d.saldo_awal;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDompetTujuanId(d.id)}
                          className={cn(
                            "flex items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98]",
                            selected
                              ? "border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/20"
                              : "border-slate-200/80 bg-white hover:bg-slate-50"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                              selected ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-600"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-slate-900">{d.nama}</p>
                            <p className="tabular-nums truncate text-[11px] text-slate-500">
                              {formatRupiah(saldo, { compact: true })}
                            </p>
                          </div>
                          {selected && <Check className="h-4 w-4 shrink-0 text-sky-600" />}
                        </button>
                      );
                    })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Tanggal & Catatan */}
        <div className="grid grid-cols-1 gap-4 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="tanggal-input"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                <Calendar className="h-3.5 w-3.5" />
                Tanggal
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTanggal(todayWIB())}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
                >
                  Hari ini
                </button>
                <button
                  type="button"
                  onClick={handleSetYesterday}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
                >
                  Kemarin
                </button>
              </div>
            </div>
            <input
              id="tanggal-input"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="catatan-input"
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              <FileText className="h-3.5 w-3.5" />
              Catatan (Opsional)
            </label>
            <input
              id="catatan-input"
              type="text"
              maxLength={120}
              placeholder={
                jenis === "transfer" ? "Contoh: Top up GoPay" : "Contoh: Makan siang nasi padang"
              }
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {formError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] disabled:opacity-60"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : `Simpan ${nominal > 0 ? formatRupiah(nominal) : "Transaksi"}`}
          </button>
          {!isEdit && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submitTransaction(true)}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Simpan & Tambah Lagi
            </button>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Hapus transaksi ini?"
        description="Saldo dompet akan otomatis dihitung ulang setelah transaksi ini dihapus."
        confirmLabel="Hapus"
        destructive
        loading={submitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}

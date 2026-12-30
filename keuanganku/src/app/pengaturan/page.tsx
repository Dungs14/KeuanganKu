"use client";

import { Suspense, useMemo, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Tag,
  Target,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import { useFinance } from "@/components/FinanceProvider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { FinanceState, JenisDompet, JenisKategori } from "@/types/finance";
import {
  KATEGORI_ICON_OPTIONS,
  KATEGORI_WARNA_OPTIONS,
  getDompetGradient,
  getDompetIcon,
  getDompetLabel,
  getKategoriIcon,
} from "@/lib/icons";
import {
  cn,
  currentMonthKey,
  downloadFile,
  escapeCsvCell,
  formatMonthLabel,
  formatRibuanInput,
  formatRupiah,
  formatSignedRibuanInput,
  parseRupiahInput,
  parseSignedRupiahInput,
  shiftMonthKey,
} from "@/lib/utils";

type TabId = "dompet" | "kategori" | "anggaran" | "data";

function PengaturanContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(
    initialTab && ["dompet", "kategori", "anggaran", "data"].includes(initialTab)
      ? initialTab
      : "dompet"
  );

  const tabs: { id: TabId; label: string; icon: typeof Wallet }[] = [
    { id: "dompet", label: "Dompet", icon: Wallet },
    { id: "kategori", label: "Kategori", icon: Tag },
    { id: "anggaran", label: "Anggaran", icon: Target },
    { id: "data", label: "Data & Akun", icon: Database },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Pengaturan</h1>
        <p className="text-xs text-slate-500">
          Kelola dompet, kategori, batas anggaran bulanan, dan ekspor data.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition",
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {activeTab === "dompet" && <DompetTab />}
      {activeTab === "kategori" && <KategoriTab />}
      {activeTab === "anggaran" && <AnggaranTab />}
      {activeTab === "data" && <DataTab />}
    </div>
  );
}

/* --------------------------------- TAB: DOMPET --------------------------------- */
function DompetTab() {
  const { saldoDompet, addDompet, editDompet, removeDompet, showToast } = useFinance();
  const [nama, setNama] = useState("");
  const [jenis, setJenis] = useState<JenisDompet>("bank");
  const [saldoAwalStr, setSaldoAwalStr] = useState("");
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      showToast("Nama dompet wajib diisi.", "error");
      return;
    }
    setBusy(true);
    try {
      await addDompet({
        nama,
        jenis,
        saldo_awal: parseSignedRupiahInput(saldoAwalStr),
        is_archived: false,
      });
      setNama("");
      setSaldoAwalStr("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambah dompet.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleArchive = async (id: string, archived?: boolean) => {
    try {
      await editDompet(id, { is_archived: !archived });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui dompet.", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeDompet(id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus dompet.", "error");
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70"
      >
        <h2 className="text-sm font-bold text-slate-900">Tambah Dompet Baru</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Nama (mis. Mandiri, OVO)"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          />
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisDompet)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="tunai">Tunai</option>
            <option value="bank">Rekening Bank</option>
            <option value="ewallet">E-Wallet</option>
          </select>
          <input
            type="text"
            inputMode="numeric"
            placeholder="Saldo awal (Rp)"
            value={saldoAwalStr}
            onChange={(e) => setSaldoAwalStr(formatSignedRibuanInput(e.target.value))}
            className="tabular-nums rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Tambah Dompet
        </button>
      </form>

      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Daftar Dompet</h2>
          <span className="text-[11px] text-slate-500">
            Saldo dihitung otomatis dari saldo awal + transaksi
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {saldoDompet.map((w) => {
            const Icon = getDompetIcon(w.jenis);
            return (
              <div
                key={w.id}
                className={cn("flex items-center gap-3 py-3.5", w.is_archived && "opacity-60")}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                    getDompetGradient(w.jenis)
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {w.nama}{" "}
                    {w.is_archived && (
                      <span className="ml-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        Diarsipkan
                      </span>
                    )}
                  </p>
                  <p className="tabular-nums text-xs text-slate-500">
                    {getDompetLabel(w.jenis)} · Saldo awal: {formatRupiah(w.saldo_awal)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-sm font-extrabold text-slate-900">
                    {formatRupiah(w.saldo_sekarang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleToggleArchive(w.id, w.is_archived)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    title={w.is_archived ? "Aktifkan kembali" : "Arsipkan dompet"}
                  >
                    {w.is_archived ? (
                      <ArchiveRestore className="h-4 w-4" />
                    ) : (
                      <Archive className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(w.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Hapus dompet"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- TAB: KATEGORI --------------------------------- */
function KategoriTab() {
  const { kategori, addKategori, editKategori, removeKategori, showToast } = useFinance();
  const [nama, setNama] = useState("");
  const [jenis, setJenis] = useState<JenisKategori>("keluar");
  const [ikon, setIkon] = useState("utensils");
  const [warna, setWarna] = useState(KATEGORI_WARNA_OPTIONS[0]);
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      showToast("Nama kategori wajib diisi.", "error");
      return;
    }
    setBusy(true);
    try {
      await addKategori({ nama, jenis, ikon, warna, is_archived: false });
      setNama("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambah kategori.", "error");
    } finally {
      setBusy(false);
    }
  };

  const renderGroup = (targetJenis: JenisKategori, label: string) => {
    const items = kategori.filter((k) => k.jenis === targetJenis);
    return (
      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <h3 className="mb-3 text-sm font-bold text-slate-900">{label}</h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {items.map((k) => {
            const Icon = getKategoriIcon(k.ikon);
            return (
              <div
                key={k.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 p-3",
                  k.is_archived && "opacity-60"
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: k.warna }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="truncate text-sm font-semibold text-slate-800">{k.nama}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void editKategori(k.id, { is_archived: !k.is_archived })}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title={k.is_archived ? "Aktifkan" : "Arsipkan"}
                  >
                    {k.is_archived ? (
                      <ArchiveRestore className="h-4 w-4" />
                    ) : (
                      <Archive className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      removeKategori(k.id).catch((err) =>
                        showToast(
                          err instanceof Error ? err.message : "Gagal menghapus kategori.",
                          "error"
                        )
                      )
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70"
      >
        <h2 className="text-sm font-bold text-slate-900">Tambah Kategori Baru</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Nama kategori"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          />
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisKategori)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="keluar">Pengeluaran</option>
            <option value="masuk">Pemasukan</option>
          </select>
          <select
            value={ikon}
            onChange={(e) => setIkon(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            {KATEGORI_ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Ikon: {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-slate-500">Warna:</span>
          {KATEGORI_WARNA_OPTIONS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => setWarna(hex)}
              className={cn(
                "h-7 w-7 rounded-full transition",
                warna === hex ? "ring-2 ring-slate-900 ring-offset-2" : "hover:scale-110"
              )}
              style={{ backgroundColor: hex }}
              aria-label={`Pilih warna ${hex}`}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Tambah Kategori
        </button>
      </form>

      {renderGroup("keluar", "Kategori Pengeluaran")}
      {renderGroup("masuk", "Kategori Pemasukan")}
    </div>
  );
}

/* --------------------------------- TAB: ANGGARAN --------------------------------- */
function AnggaranTab() {
  const { kategori, anggaran, transaksi, saveAnggaran, removeAnggaran, showToast } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const keluarKategori = useMemo(
    () => kategori.filter((k) => k.jenis === "keluar" && !k.is_archived),
    [kategori]
  );

  const anggaranMap = useMemo(() => {
    const map = new Map<string, { id: string; batas: number }>();
    for (const a of anggaran) {
      if (a.bulan === selectedMonth) {
        map.set(a.kategori_id, { id: a.id, batas: a.batas });
      }
    }
    return map;
  }, [anggaran, selectedMonth]);

  const terpakaiMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transaksi) {
      if (t.jenis === "keluar" && t.tanggal.startsWith(selectedMonth) && t.kategori_id) {
        map.set(t.kategori_id, (map.get(t.kategori_id) ?? 0) + t.jumlah);
      }
    }
    return map;
  }, [transaksi, selectedMonth]);

  const handleSave = async (kategoriId: string) => {
    const key = `${selectedMonth}:${kategoriId}`;
    const existing = anggaranMap.get(kategoriId);
    const raw = drafts[key] ?? (existing ? formatRibuanInput(String(existing.batas)) : "");
    const amount = parseRupiahInput(raw);

    if (amount <= 0) {
      if (existing) {
        await removeAnggaran(existing.id);
      } else {
        showToast("Masukkan batas anggaran lebih dari Rp 0.", "error");
      }
      return;
    }

    try {
      await saveAnggaran({ kategori_id: kategoriId, bulan: selectedMonth, batas: amount });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan anggaran.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-card ring-1 ring-slate-200/70">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Batas Anggaran Bulanan</h2>
          <p className="text-xs text-slate-500">
            Kosongkan atau isi 0 untuk menghapus batas pada kategori tertentu.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[120px] text-center text-xs font-bold text-slate-900">
            {formatMonthLabel(selectedMonth)}
          </span>
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-100 rounded-3xl bg-white px-5 py-2 shadow-card ring-1 ring-slate-200/70">
        {keluarKategori.map((kat) => {
          const Icon = getKategoriIcon(kat.ikon);
          const key = `${selectedMonth}:${kat.id}`;
          const existing = anggaranMap.get(kat.id);
          const terpakai = terpakaiMap.get(kat.id) ?? 0;
          const value =
            drafts[key] !== undefined
              ? drafts[key]
              : existing
                ? formatRibuanInput(String(existing.batas))
                : "";

          return (
            <div
              key={kat.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: kat.warna }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{kat.nama}</p>
                  <p className="tabular-nums text-xs text-slate-500">
                    Terpakai bulan ini: {formatRupiah(terpakai)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-44">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Tanpa batas"
                    value={value}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [key]: formatRibuanInput(e.target.value),
                      }))
                    }
                    className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm font-semibold text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleSave(kat.id)}
                  className="shrink-0 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
                >
                  Simpan
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- TAB: DATA & AKUN --------------------------------- */
function DataTab() {
  const {
    mode,
    userEmail,
    dompet,
    kategori,
    transaksi,
    anggaran,
    resetDemoData,
    clearTransactions,
    importJsonState,
    signOut,
    showToast,
  } = useFinance();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmMode, setConfirmMode] = useState<"reset" | "clear" | null>(null);

  const handleExportCsv = () => {
    const dompetMap = new Map(dompet.map((d) => [d.id, d.nama]));
    const kategoriMap = new Map(kategori.map((k) => [k.id, k.nama]));

    const header = [
      "Tanggal",
      "Jenis",
      "Jumlah (Rp)",
      "Kategori",
      "Dompet Asal",
      "Dompet Tujuan",
      "Catatan",
    ];
    const rows = transaksi.map((t) => [
      t.tanggal,
      t.jenis,
      t.jumlah,
      t.kategori_id ? kategoriMap.get(t.kategori_id) ?? "" : "",
      dompetMap.get(t.dompet_id) ?? "",
      t.dompet_tujuan_id ? dompetMap.get(t.dompet_tujuan_id) ?? "" : "",
      t.catatan,
    ]);

    const csv =
      "\uFEFF" +
      [header, ...rows].map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")).join("\r\n");

    downloadFile(csv, `keuanganku-transaksi-${currentMonthKey()}.csv`, "text/csv;charset=utf-8;");
    showToast("File CSV berhasil diunduh");
  };

  const handleExportJson = () => {
    const payload: FinanceState = { dompet, kategori, transaksi, anggaran };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `keuanganku-backup-${currentMonthKey()}.json`,
      "application/json"
    );
    showToast("Cadangan JSON berhasil diunduh");
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FinanceState;
      if (
        !Array.isArray(parsed.dompet) ||
        !Array.isArray(parsed.kategori) ||
        !Array.isArray(parsed.transaksi) ||
        !Array.isArray(parsed.anggaran)
      ) {
        throw new Error("Format file cadangan tidak sesuai.");
      }
      importJsonState(parsed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal membaca file JSON.", "error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-5">
      {/* Status Penyimpanan & Keamanan */}
      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
              mode === "supabase"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            )}
          >
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-bold text-slate-900">
              {mode === "supabase" ? "Terhubung ke Supabase (RLS Aktif)" : "Mode Lokal (Tanpa Server)"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {mode === "supabase"
                ? `Masuk sebagai ${userEmail ?? "pengguna"}. Hanya akun Anda yang dapat membaca dan mengubah data berkat Row Level Security.`
                : "Data saat ini disimpan di localStorage browser perangkat ini agar bisa langsung dicoba. Untuk sinkronisasi ponsel & laptop, isi .env.local dengan kunci Supabase dan jalankan supabase/schema.sql."}
            </p>
            <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
              Demi keamanan, jangan pernah menyimpan PIN ATM atau kata sandi bank di aplikasi ini.
            </p>
            {mode === "supabase" && userEmail && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                Keluar dari akun
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ekspor Data */}
      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <h2 className="text-sm font-bold text-slate-900">Ekspor & Cadangan Data</h2>
        <p className="mt-1 text-xs text-slate-500">
          Unduh transaksi dalam format CSV (siap dibuka di Excel) atau cadangan penuh JSON.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700"
          >
            <Download className="h-4 w-4" />
            Ekspor CSV (Excel)
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Cadangkan JSON
          </button>

          {mode === "local" && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => void handleImportJson(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <Upload className="h-4 w-4" />
                Pulihkan JSON
              </button>
            </>
          )}
        </div>
      </div>

      {/* Aksi Mode Lokal */}
      {mode === "local" && (
        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <h2 className="text-sm font-bold text-slate-900">Kelola Data Lokal</h2>
          <p className="mt-1 text-xs text-slate-500">
            Kosongkan transaksi untuk mulai dari Rp 0, atau reset seluruh data lokal ke awal.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmMode("clear")}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Kosongkan Transaksi
            </button>
            <button
              type="button"
              onClick={() => setConfirmMode("reset")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset ke Awal (Rp 0)
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmMode !== null}
        title={
          confirmMode === "clear" ? "Kosongkan semua transaksi?" : "Reset data lokal ke Rp 0?"
        }
        description={
          confirmMode === "clear"
            ? "Semua transaksi dan anggaran akan dihapus, saldo awal dompet direset ke Rp 0, sedangkan daftar dompet dan kategori tetap tersimpan."
            : "Semua riwayat, anggaran, dan saldo awal akan dikembalikan ke Rp 0 dengan dompet & kategori bawaan."
        }
        confirmLabel={confirmMode === "clear" ? "Kosongkan" : "Reset"}
        destructive={confirmMode === "clear"}
        onConfirm={() => {
          if (confirmMode === "clear") clearTransactions();
          if (confirmMode === "reset") resetDemoData();
          setConfirmMode(null);
        }}
        onCancel={() => setConfirmMode(null)}
      />
    </div>
  );
}

export default function PengaturanPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-12 w-40 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
        </div>
      }
    >
      <PengaturanContent />
    </Suspense>
  );
}

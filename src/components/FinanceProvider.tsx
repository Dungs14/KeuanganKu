"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Anggaran, Dompet, FinanceState, Kategori, SaldoDompet, Transaksi } from "@/types/finance";
import {
  clearLocalStateKeepCatalog,
  deleteAnggaranRow,
  deleteDompetRow,
  deleteKategoriRow,
  deleteTransaksiRow,
  fetchAllFromSupabase,
  getStorageMode,
  insertDompet,
  insertKategori,
  insertTransaksi,
  loadLocalState,
  resetLocalState,
  saveLocalState,
  updateDompetRow,
  updateKategoriRow,
  updateTransaksiRow,
  upsertAnggaranRow,
  type StorageMode,
} from "@/lib/repository";
import { hitungSaldoDompet, hitungTotalSaldo, urutkanTransaksi } from "@/lib/calculations";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  DEFAULT_PREFERENCES,
  applyPreferencesToDocument,
  loadPreferences,
  savePreferences,
  type AppPreferences,
} from "@/lib/preferences";
import { Toast, type ToastMessage } from "./Toast";

const HIDE_BALANCE_KEY = "keuangan-pribadi-hide-balance";

interface FinanceContextValue {
  mode: StorageMode;
  ready: boolean;
  error: string | null;
  userEmail: string | null;
  dompet: Dompet[];
  saldoDompet: SaldoDompet[];
  totalSaldo: number;
  kategori: Kategori[];
  transaksi: Transaksi[];
  anggaran: Anggaran[];
  hideBalance: boolean;
  toggleHideBalance: () => void;
  preferences: AppPreferences;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  setWalletIcon: (dompetId: string, ikon: string) => void;
  resetPreferences: () => void;
  showToast: (message: string, tone?: ToastMessage["tone"]) => void;
  refresh: () => Promise<void>;
  addTransaksi: (payload: Omit<Transaksi, "id" | "created_at" | "updated_at">) => Promise<Transaksi>;
  editTransaksi: (
    id: string,
    payload: Omit<Transaksi, "id" | "created_at" | "updated_at">
  ) => Promise<void>;
  removeTransaksi: (id: string) => Promise<void>;
  addDompet: (payload: Omit<Dompet, "id" | "created_at">) => Promise<Dompet>;
  editDompet: (id: string, payload: Partial<Omit<Dompet, "id" | "created_at">>) => Promise<void>;
  removeDompet: (id: string) => Promise<void>;
  addKategori: (payload: Omit<Kategori, "id" | "created_at">) => Promise<void>;
  editKategori: (id: string, payload: Partial<Omit<Kategori, "id" | "created_at">>) => Promise<void>;
  removeKategori: (id: string) => Promise<void>;
  saveAnggaran: (payload: Omit<Anggaran, "id" | "created_at">) => Promise<void>;
  removeAnggaran: (id: string) => Promise<void>;
  resetDemoData: () => void;
  clearTransactions: () => void;
  importJsonState: (state: FinanceState) => void;
  signOut: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

const EMPTY_STATE: FinanceState = {
  dompet: [],
  kategori: [],
  transaksi: [],
  anggaran: [],
};

export function FinanceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const mode = useMemo<StorageMode>(() => getStorageMode(), []);
  const [state, setState] = useState<FinanceState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hideBalance, setHideBalance] = useState(false);
  const [preferences, setPreferences] = useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const persistLocal = useCallback((updater: (prev: FinanceState) => FinanceState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    if (mode === "supabase") {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setUserEmail(user?.email ?? null);
        if (!user) {
          setState(EMPTY_STATE);
          setReady(true);
          return;
        }
        const data = await fetchAllFromSupabase();
        setState(data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal memuat data dari Supabase.";
        setError(msg);
      } finally {
        setReady(true);
      }
      return;
    }

    const local = loadLocalState();
    setState(local);
    setReady(true);
  }, [mode]);

  useEffect(() => {
    try {
      setHideBalance(window.localStorage.getItem(HIDE_BALANCE_KEY) === "1");
    } catch {
      // ignore
    }
    const loadedPrefs = loadPreferences();
    setPreferences(loadedPrefs);
    applyPreferencesToDocument(loadedPrefs);
    void refresh();
  }, [refresh]);

  const updatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    setPreferences((prev) => {
      const next: AppPreferences = {
        ...prev,
        ...patch,
      };
      if (typeof next.displayName === "string") {
        next.displayName = next.displayName.slice(0, 40);
      }
      savePreferences(next);
      applyPreferencesToDocument(next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    savePreferences(DEFAULT_PREFERENCES);
    applyPreferencesToDocument(DEFAULT_PREFERENCES);
    showToast("Tampilan dikembalikan ke default", "info");
  }, [showToast]);

  const setWalletIcon = useCallback((dompetId: string, ikon: string) => {
    setPreferences((prev) => {
      const next: AppPreferences = {
        ...prev,
        walletIcons: {
          ...prev.walletIcons,
          [dompetId]: ikon,
        },
      };
      savePreferences(next);
      return next;
    });
  }, []);

  const toggleHideBalance = useCallback(() => {
    setHideBalance((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(HIDE_BALANCE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const saldoDompet = useMemo(
    () => hitungSaldoDompet(state.dompet, state.transaksi),
    [state.dompet, state.transaksi]
  );

  const totalSaldo = useMemo(() => hitungTotalSaldo(saldoDompet), [saldoDompet]);

  const sortedTransaksi = useMemo(
    () => urutkanTransaksi(state.transaksi),
    [state.transaksi]
  );

  const addTransaksi = useCallback(
    async (payload: Omit<Transaksi, "id" | "created_at" | "updated_at">) => {
      const created = await insertTransaksi(payload);
      if (mode === "supabase") {
        setState((prev) => ({ ...prev, transaksi: [created, ...prev.transaksi] }));
      } else {
        persistLocal((prev) => ({ ...prev, transaksi: [created, ...prev.transaksi] }));
      }
      showToast("Transaksi berhasil dicatat");
      return created;
    },
    [mode, persistLocal, showToast]
  );

  const editTransaksi = useCallback(
    async (id: string, payload: Omit<Transaksi, "id" | "created_at" | "updated_at">) => {
      const updated = await updateTransaksiRow(id, payload);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        transaksi: prev.transaksi.map((t) =>
          t.id === id ? { ...t, ...updated, created_at: t.created_at ?? updated.created_at } : t
        ),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Perubahan transaksi disimpan");
    },
    [mode, persistLocal, showToast]
  );

  const removeTransaksi = useCallback(
    async (id: string) => {
      await deleteTransaksiRow(id);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        transaksi: prev.transaksi.filter((t) => t.id !== id),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Transaksi dihapus");
    },
    [mode, persistLocal, showToast]
  );

  const addDompet = useCallback(
    async (payload: Omit<Dompet, "id" | "created_at">) => {
      const created = await insertDompet(payload);
      if (mode === "supabase") {
        setState((prev) => ({ ...prev, dompet: [...prev.dompet, created] }));
      } else {
        persistLocal((prev) => ({ ...prev, dompet: [...prev.dompet, created] }));
      }
      showToast(`Dompet "${created.nama}" ditambahkan`);
      return created;
    },
    [mode, persistLocal, showToast]
  );

  const editDompet = useCallback(
    async (id: string, payload: Partial<Omit<Dompet, "id" | "created_at">>) => {
      const updated = await updateDompetRow(id, payload);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        dompet: prev.dompet.map((d) => (d.id === id ? { ...d, ...updated } : d)),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Dompet diperbarui");
    },
    [mode, persistLocal, showToast]
  );

  const removeDompet = useCallback(
    async (id: string) => {
      const used = state.transaksi.some(
        (t) => t.dompet_id === id || t.dompet_tujuan_id === id
      );
      if (used) {
        throw new Error(
          "Dompet ini sudah dipakai di riwayat transaksi. Gunakan fitur Arsipkan agar riwayat tetap aman."
        );
      }
      await deleteDompetRow(id);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        dompet: prev.dompet.filter((d) => d.id !== id),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Dompet dihapus");
    },
    [mode, persistLocal, showToast, state.transaksi]
  );

  const addKategori = useCallback(
    async (payload: Omit<Kategori, "id" | "created_at">) => {
      const created = await insertKategori(payload);
      if (mode === "supabase") {
        setState((prev) => ({ ...prev, kategori: [...prev.kategori, created] }));
      } else {
        persistLocal((prev) => ({ ...prev, kategori: [...prev.kategori, created] }));
      }
      showToast(`Kategori "${created.nama}" ditambahkan`);
    },
    [mode, persistLocal, showToast]
  );

  const editKategori = useCallback(
    async (id: string, payload: Partial<Omit<Kategori, "id" | "created_at">>) => {
      const updated = await updateKategoriRow(id, payload);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        kategori: prev.kategori.map((k) => (k.id === id ? { ...k, ...updated } : k)),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Kategori diperbarui");
    },
    [mode, persistLocal, showToast]
  );

  const removeKategori = useCallback(
    async (id: string) => {
      const used = state.transaksi.some((t) => t.kategori_id === id);
      if (used) {
        throw new Error(
          "Kategori ini sudah dipakai di riwayat transaksi. Gunakan fitur Arsipkan agar riwayat tetap utuh."
        );
      }
      await deleteKategoriRow(id);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        kategori: prev.kategori.filter((k) => k.id !== id),
        anggaran: prev.anggaran.filter((a) => a.kategori_id !== id),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Kategori dihapus");
    },
    [mode, persistLocal, showToast, state.transaksi]
  );

  const saveAnggaran = useCallback(
    async (payload: Omit<Anggaran, "id" | "created_at">) => {
      const saved = await upsertAnggaranRow(payload);
      const apply = (prev: FinanceState): FinanceState => {
        const idx = prev.anggaran.findIndex(
          (a) => a.kategori_id === payload.kategori_id && a.bulan === payload.bulan
        );
        if (idx >= 0) {
          const next = [...prev.anggaran];
          next[idx] = { ...next[idx], batas: saved.batas, id: saved.id };
          return { ...prev, anggaran: next };
        }
        return { ...prev, anggaran: [...prev.anggaran, saved] };
      };
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Anggaran bulanan disimpan");
    },
    [mode, persistLocal, showToast]
  );

  const removeAnggaran = useCallback(
    async (id: string) => {
      await deleteAnggaranRow(id);
      const apply = (prev: FinanceState): FinanceState => ({
        ...prev,
        anggaran: prev.anggaran.filter((a) => a.id !== id),
      });
      if (mode === "supabase") {
        setState(apply);
      } else {
        persistLocal(apply);
      }
      showToast("Anggaran dihapus");
    },
    [mode, persistLocal, showToast]
  );

  const resetDemoData = useCallback(() => {
    if (mode !== "local") return;
    const seed = resetLocalState();
    setState(seed);
    showToast("Data direset ke saldo awal Rp 0", "info");
  }, [mode, showToast]);

  const clearTransactions = useCallback(() => {
    if (mode !== "local") return;
    const next = clearLocalStateKeepCatalog();
    setState(next);
    showToast("Transaksi dikosongkan. Siap mencatat dari awal!", "info");
  }, [mode, showToast]);

  const importJsonState = useCallback(
    (incoming: FinanceState) => {
      if (mode !== "local") {
        showToast("Impor JSON saat ini hanya tersedia di Mode Lokal.", "info");
        return;
      }
      saveLocalState(incoming);
      setState(incoming);
      showToast("Cadangan data berhasil dipulihkan");
    },
    [mode, showToast]
  );

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setState(EMPTY_STATE);
    router.replace("/login");
  }, [router]);

  const value: FinanceContextValue = {
    mode,
    ready,
    error,
    userEmail,
    dompet: state.dompet,
    saldoDompet,
    totalSaldo,
    kategori: state.kategori,
    transaksi: sortedTransaksi,
    anggaran: state.anggaran,
    hideBalance,
    toggleHideBalance,
    preferences,
    updatePreferences,
    setWalletIcon,
    resetPreferences,
    showToast,
    refresh,
    addTransaksi,
    editTransaksi,
    removeTransaksi,
    addDompet,
    editDompet,
    removeDompet,
    addKategori,
    editKategori,
    removeKategori,
    saveAnggaran,
    removeAnggaran,
    resetDemoData,
    clearTransactions,
    importJsonState,
    signOut,
  };

  return (
    <FinanceContext.Provider value={value}>
      {children}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance harus dipakai di dalam FinanceProvider");
  }
  return ctx;
}

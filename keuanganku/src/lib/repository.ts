import type { Anggaran, Dompet, FinanceState, Kategori, Transaksi } from "@/types/finance";
import { createSeedData } from "./seed-data";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import { generateId } from "./utils";

const LEGACY_LOCAL_STORAGE_KEY = "keuangan-pribadi-state-v1";
const LOCAL_STORAGE_KEY = "keuangan-pribadi-state-v2";

export type StorageMode = "supabase" | "local";

export function getStorageMode(): StorageMode {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export function loadLocalState(): FinanceState {
  if (typeof window === "undefined") {
    return createSeedData();
  }
  try {
    // Hapus data contoh lama jika masih tersimpan di browser
    window.localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as FinanceState;
    if (
      !Array.isArray(parsed.dompet) ||
      !Array.isArray(parsed.kategori) ||
      !Array.isArray(parsed.transaksi) ||
      !Array.isArray(parsed.anggaran)
    ) {
      throw new Error("Format penyimpanan lokal tidak valid");
    }
    return parsed;
  } catch {
    const seed = createSeedData();
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // ignore quota error
    }
    return seed;
  }
}

export function saveLocalState(state: FinanceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

export function resetLocalState(): FinanceState {
  const seed = createSeedData();
  saveLocalState(seed);
  return seed;
}

export function clearLocalStateKeepCatalog(): FinanceState {
  const current = loadLocalState();
  const next: FinanceState = {
    dompet: current.dompet.map((d) => ({ ...d, saldo_awal: 0 })),
    kategori: current.kategori,
    transaksi: [],
    anggaran: [],
  };
  saveLocalState(next);
  return next;
}

export async function fetchAllFromSupabase(): Promise<FinanceState> {
  const supabase = createClient();

  const [dompetRes, kategoriRes, transaksiRes, anggaranRes] = await Promise.all([
    supabase.from("dompet").select("*").order("created_at", { ascending: true }),
    supabase.from("kategori").select("*").order("created_at", { ascending: true }),
    supabase
      .from("transaksi")
      .select("*")
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("anggaran").select("*").order("bulan", { ascending: false }),
  ]);

  if (dompetRes.error) throw dompetRes.error;
  if (kategoriRes.error) throw kategoriRes.error;
  if (transaksiRes.error) throw transaksiRes.error;
  if (anggaranRes.error) throw anggaranRes.error;

  return {
    dompet: (dompetRes.data ?? []).map((row) => ({
      ...row,
      saldo_awal: Number(row.saldo_awal),
    })) as Dompet[],
    kategori: (kategoriRes.data ?? []) as Kategori[],
    transaksi: (transaksiRes.data ?? []).map((row) => ({
      ...row,
      jumlah: Number(row.jumlah),
    })) as Transaksi[],
    anggaran: (anggaranRes.data ?? []).map((row) => ({
      ...row,
      batas: Number(row.batas),
    })) as Anggaran[],
  };
}

export async function insertTransaksi(
  payload: Omit<Transaksi, "id" | "created_at" | "updated_at">
): Promise<Transaksi> {
  const normalized = {
    tanggal: payload.tanggal,
    jumlah: Math.round(payload.jumlah),
    jenis: payload.jenis,
    dompet_id: payload.dompet_id,
    dompet_tujuan_id: payload.jenis === "transfer" ? payload.dompet_tujuan_id : null,
    kategori_id: payload.jenis === "transfer" ? null : payload.kategori_id,
    catatan: payload.catatan.trim(),
  };

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transaksi")
      .insert(normalized)
      .select()
      .single();
    if (error) throw error;
    return { ...data, jumlah: Number(data.jumlah) } as Transaksi;
  }

  return {
    ...normalized,
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function updateTransaksiRow(
  id: string,
  payload: Omit<Transaksi, "id" | "created_at" | "updated_at">
): Promise<Transaksi> {
  const normalized = {
    tanggal: payload.tanggal,
    jumlah: Math.round(payload.jumlah),
    jenis: payload.jenis,
    dompet_id: payload.dompet_id,
    dompet_tujuan_id: payload.jenis === "transfer" ? payload.dompet_tujuan_id : null,
    kategori_id: payload.jenis === "transfer" ? null : payload.kategori_id,
    catatan: payload.catatan.trim(),
  };

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transaksi")
      .update(normalized)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return { ...data, jumlah: Number(data.jumlah) } as Transaksi;
  }

  return {
    ...normalized,
    id,
    updated_at: new Date().toISOString(),
  };
}

export async function deleteTransaksiRow(id: string): Promise<void> {
  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { error } = await supabase.from("transaksi").delete().eq("id", id);
    if (error) throw error;
  }
}

export async function insertDompet(
  payload: Omit<Dompet, "id" | "created_at">
): Promise<Dompet> {
  const normalized = {
    nama: payload.nama.trim(),
    jenis: payload.jenis,
    saldo_awal: Math.round(payload.saldo_awal),
    is_archived: Boolean(payload.is_archived),
  };

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("dompet")
      .insert(normalized)
      .select()
      .single();
    if (error) throw error;
    return { ...data, saldo_awal: Number(data.saldo_awal) } as Dompet;
  }

  return {
    ...normalized,
    id: generateId(),
    created_at: new Date().toISOString(),
  };
}

export async function updateDompetRow(
  id: string,
  payload: Partial<Omit<Dompet, "id" | "created_at">>
): Promise<Partial<Dompet>> {
  const normalized: Partial<Dompet> = {};
  if (payload.nama !== undefined) normalized.nama = payload.nama.trim();
  if (payload.jenis !== undefined) normalized.jenis = payload.jenis;
  if (payload.saldo_awal !== undefined) normalized.saldo_awal = Math.round(payload.saldo_awal);
  if (payload.is_archived !== undefined) normalized.is_archived = payload.is_archived;

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("dompet")
      .update(normalized)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return { ...data, saldo_awal: Number(data.saldo_awal) } as Dompet;
  }

  return normalized;
}

export async function deleteDompetRow(id: string): Promise<void> {
  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { error } = await supabase.from("dompet").delete().eq("id", id);
    if (error) throw error;
  }
}

export async function insertKategori(
  payload: Omit<Kategori, "id" | "created_at">
): Promise<Kategori> {
  const normalized = {
    nama: payload.nama.trim(),
    jenis: payload.jenis,
    ikon: payload.ikon,
    warna: payload.warna,
    is_archived: Boolean(payload.is_archived),
  };

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("kategori")
      .insert(normalized)
      .select()
      .single();
    if (error) throw error;
    return data as Kategori;
  }

  return {
    ...normalized,
    id: generateId(),
    created_at: new Date().toISOString(),
  };
}

export async function updateKategoriRow(
  id: string,
  payload: Partial<Omit<Kategori, "id" | "created_at">>
): Promise<Partial<Kategori>> {
  const normalized: Partial<Kategori> = {};
  if (payload.nama !== undefined) normalized.nama = payload.nama.trim();
  if (payload.ikon !== undefined) normalized.ikon = payload.ikon;
  if (payload.warna !== undefined) normalized.warna = payload.warna;
  if (payload.is_archived !== undefined) normalized.is_archived = payload.is_archived;

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("kategori")
      .update(normalized)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as Kategori;
  }

  return normalized;
}

export async function deleteKategoriRow(id: string): Promise<void> {
  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { error } = await supabase.from("kategori").delete().eq("id", id);
    if (error) throw error;
  }
}

export async function upsertAnggaranRow(
  payload: Omit<Anggaran, "id" | "created_at">
): Promise<Anggaran> {
  const normalized = {
    kategori_id: payload.kategori_id,
    bulan: payload.bulan,
    batas: Math.round(payload.batas),
  };

  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("anggaran")
      .upsert(normalized, { onConflict: "user_id,kategori_id,bulan" })
      .select()
      .single();
    if (error) throw error;
    return { ...data, batas: Number(data.batas) } as Anggaran;
  }

  return {
    ...normalized,
    id: generateId(),
    created_at: new Date().toISOString(),
  };
}

export async function deleteAnggaranRow(id: string): Promise<void> {
  if (getStorageMode() === "supabase") {
    const supabase = createClient();
    const { error } = await supabase.from("anggaran").delete().eq("id", id);
    if (error) throw error;
  }
}

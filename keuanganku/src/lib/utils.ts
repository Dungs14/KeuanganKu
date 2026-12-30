import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format bilangan bulat Rupiah: 1250000 -> "Rp 1.250.000" */
export function formatRupiah(value: number, options?: { compact?: boolean; withSign?: boolean }): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? "-" : options?.withSign && rounded > 0 ? "+" : "";

  if (options?.compact) {
    if (abs >= 1_000_000_000) {
      return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} M`;
    }
    if (abs >= 1_000_000) {
      return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} jt`;
    }
    if (abs >= 1_000) {
      return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
    }
  }

  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(abs);

  return `${sign}Rp ${formatted}`;
}

/** Format angka input dengan titik ribuan: "50000" -> "50.000" */
export function formatRibuanInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(digits));
}

/** Ubah string input rupiah menjadi bilangan bulat >= 0 */
export function parseRupiahInput(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const num = Number(digits);
  return Number.isSafeInteger(num) ? num : 0;
}

/** Ubah string saldo awal (boleh negatif) menjadi bilangan bulat */
export function parseSignedRupiahInput(raw: string): number {
  const trimmed = raw.trim();
  const isNegative = trimmed.startsWith("-");
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return 0;
  const num = Number(digits);
  if (!Number.isSafeInteger(num)) return 0;
  return isNegative ? -num : num;
}

/** Format angka saja dengan pemisah ribuan untuk input */
export function formatSignedRibuanInput(raw: string): string {
  const trimmed = raw.trim();
  const isNegative = trimmed.startsWith("-");
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return isNegative ? "-" : "";
  const formatted = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(digits));
  return isNegative ? `-${formatted}` : formatted;
}

/** Tanggal hari ini dalam zona waktu WIB (Asia/Jakarta) format YYYY-MM-DD */
export function todayWIB(): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
}

/** Bulan ini dalam format YYYY-MM (WIB) */
export function currentMonthKey(): string {
  return todayWIB().slice(0, 7);
}

/** Geser bulan YYYY-MM sebanyak delta (contoh: -1 bulan lalu, +1 bulan depan) */
export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + delta, 1));
  const ny = date.getUTCFullYear();
  const nm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${ny}-${nm}`;
}

/** Buat string tanggal YYYY-MM-DD untuk bulan dan hari tertentu */
export function buildDateInMonth(monthKey: string, day: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const maxDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const safeDay = Math.max(1, Math.min(day, maxDay));
  return `${monthKey}-${String(safeDay).padStart(2, "0")}`;
}

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const NAMA_BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** "2026-12" -> "Desember 2026" */
export function formatMonthLabel(monthKey: string, short = false): string {
  const parts = monthKey.split("-");
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;
  return short ? `${NAMA_BULAN_PENDEK[monthIdx]} ${String(year).slice(2)}` : `${NAMA_BULAN[monthIdx]} ${year}`;
}

/** "2026-12-30" -> "30 Des 2026" atau "Hari ini" / "Kemarin" */
export function formatTanggalLabel(dateStr: string, relative = false): string {
  if (relative) {
    const today = todayWIB();
    if (dateStr === today) return "Hari ini";
    const [ty, tm, td] = today.split("-").map(Number);
    const yesterday = new Date(Date.UTC(ty, tm - 1, td - 1)).toISOString().slice(0, 10);
    if (dateStr === yesterday) return "Kemarin";
  }

  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts.map(Number);
  if (m < 1 || m > 12) return dateStr;
  return `${d} ${NAMA_BULAN_PENDEK[m - 1]} ${y}`;
}

/** "2026-12-30" -> "Rabu, 30 Desember 2026" */
export function formatTanggalPanjang(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts.map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const hari = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" }).format(dt);
  const today = todayWIB();
  const prefix = dateStr === today ? "Hari ini · " : "";
  return `${prefix}${hari}, ${d} ${NAMA_BULAN[m - 1]} ${y}`;
}

/** Buat ID unik kompatibel di semua browser */
export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Unduh file teks/CSV dengan BOM UTF-8 agar rapi di Excel */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Escape satu sel CSV */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

import type { FinanceState } from "@/types/finance";

/**
 * Data awal bersih: saldo semua dompet dimulai dari Rp 0 tanpa riwayat transaksi.
 * Kategori bawaan tetap tersedia agar siap langsung mencatat.
 */
export function createSeedData(): FinanceState {
  const now = new Date().toISOString();

  const dompet = [
    {
      id: "w-tunai",
      nama: "Tunai",
      jenis: "tunai" as const,
      saldo_awal: 0,
      is_archived: false,
      created_at: now,
    },
    {
      id: "w-bank",
      nama: "Rekening Bank",
      jenis: "bank" as const,
      saldo_awal: 0,
      is_archived: false,
      created_at: now,
    },
    {
      id: "w-ewallet",
      nama: "E-Wallet",
      jenis: "ewallet" as const,
      saldo_awal: 0,
      is_archived: false,
      created_at: now,
    },
  ];

  const kategori = [
    { id: "k-makan", nama: "Makan", jenis: "keluar" as const, ikon: "utensils", warna: "#f97316", is_archived: false },
    { id: "k-transport", nama: "Transport", jenis: "keluar" as const, ikon: "car", warna: "#0284c7", is_archived: false },
    { id: "k-tagihan", nama: "Tagihan", jenis: "keluar" as const, ikon: "receipt", warna: "#e11d48", is_archived: false },
    { id: "k-belanja", nama: "Belanja", jenis: "keluar" as const, ikon: "shopping-bag", warna: "#8b5cf6", is_archived: false },
    { id: "k-kesehatan", nama: "Kesehatan", jenis: "keluar" as const, ikon: "heart-pulse", warna: "#ec4899", is_archived: false },
    { id: "k-hiburan", nama: "Hiburan", jenis: "keluar" as const, ikon: "gamepad-2", warna: "#eab308", is_archived: false },
    { id: "k-lain-keluar", nama: "Lainnya", jenis: "keluar" as const, ikon: "more-horizontal", warna: "#64748b", is_archived: false },
    { id: "k-gaji", nama: "Gaji", jenis: "masuk" as const, ikon: "briefcase", warna: "#059669", is_archived: false },
    { id: "k-freelance", nama: "Freelance", jenis: "masuk" as const, ikon: "laptop", warna: "#0d9488", is_archived: false },
    { id: "k-bonus", nama: "Bonus", jenis: "masuk" as const, ikon: "gift", warna: "#16a34a", is_archived: false },
    { id: "k-lain-masuk", nama: "Lainnya", jenis: "masuk" as const, ikon: "plus-circle", warna: "#64748b", is_archived: false },
  ];

  return {
    dompet,
    kategori,
    transaksi: [],
    anggaran: [],
  };
}

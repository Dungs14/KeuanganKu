export type JenisDompet = "tunai" | "bank" | "ewallet";

export type JenisKategori = "masuk" | "keluar";

export type JenisTransaksi = "masuk" | "keluar" | "transfer";

export interface Dompet {
  id: string;
  nama: string;
  jenis: JenisDompet;
  /** Bilangan bulat Rupiah */
  saldo_awal: number;
  is_archived?: boolean;
  created_at?: string;
}

export interface SaldoDompet extends Dompet {
  /** Dihitung dinamis dari saldo_awal + semua transaksi */
  saldo_sekarang: number;
}

export interface Kategori {
  id: string;
  nama: string;
  jenis: JenisKategori;
  ikon: string;
  warna: string;
  is_archived?: boolean;
  created_at?: string;
}

export interface Transaksi {
  id: string;
  /** Format YYYY-MM-DD (tanggal lokal WIB) */
  tanggal: string;
  /** Bilangan bulat Rupiah (> 0) */
  jumlah: number;
  jenis: JenisTransaksi;
  dompet_id: string;
  dompet_tujuan_id: string | null;
  kategori_id: string | null;
  catatan: string;
  created_at?: string;
  updated_at?: string;
}

export interface Anggaran {
  id: string;
  kategori_id: string;
  /** Format YYYY-MM */
  bulan: string;
  /** Bilangan bulat Rupiah (> 0) */
  batas: number;
  created_at?: string;
}

export interface FinanceState {
  dompet: Dompet[];
  kategori: Kategori[];
  transaksi: Transaksi[];
  anggaran: Anggaran[];
}

export interface RingkasanBulan {
  bulan: string;
  totalMasuk: number;
  totalKeluar: number;
  selisih: number;
  rasioTabungan: number;
}

export interface KategoriBreakdown {
  kategori_id: string;
  nama: string;
  ikon: string;
  warna: string;
  total: number;
  persen: number;
  jumlahTransaksi: number;
}

export interface TrenBulan {
  bulan: string;
  label: string;
  masuk: number;
  keluar: number;
  selisih: number;
}

export interface ProgresAnggaran {
  anggaran: Anggaran;
  kategori: Kategori;
  terpakai: number;
  sisa: number;
  persen: number;
  status: "aman" | "hampir" | "melebihi";
}

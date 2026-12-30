import type {
  Anggaran,
  Dompet,
  Kategori,
  KategoriBreakdown,
  ProgresAnggaran,
  RingkasanBulan,
  SaldoDompet,
  Transaksi,
  TrenBulan,
} from "@/types/finance";
import { formatMonthLabel, shiftMonthKey } from "./utils";

/** Urutkan transaksi terbaru di atas (tanggal DESC, created_at DESC) */
export function urutkanTransaksi(list: Transaksi[]): Transaksi[] {
  return [...list].sort((a, b) => {
    if (a.tanggal !== b.tanggal) {
      return b.tanggal.localeCompare(a.tanggal);
    }
    const ca = a.created_at ?? "";
    const cb = b.created_at ?? "";
    return cb.localeCompare(ca);
  });
}

/**
 * Hitung saldo setiap dompet dari saldo_awal + semua transaksi.
 * Tidak menyimpan saldo akhir di tabel dompet supaya tidak pernah selisih.
 */
export function hitungSaldoDompet(dompetList: Dompet[], transaksiList: Transaksi[]): SaldoDompet[] {
  const saldoMap = new Map<string, number>();

  for (const d of dompetList) {
    saldoMap.set(d.id, Math.round(d.saldo_awal));
  }

  for (const t of transaksiList) {
    const jumlah = Math.round(t.jumlah);
    if (t.jenis === "masuk") {
      saldoMap.set(t.dompet_id, (saldoMap.get(t.dompet_id) ?? 0) + jumlah);
    } else if (t.jenis === "keluar") {
      saldoMap.set(t.dompet_id, (saldoMap.get(t.dompet_id) ?? 0) - jumlah);
    } else if (t.jenis === "transfer") {
      saldoMap.set(t.dompet_id, (saldoMap.get(t.dompet_id) ?? 0) - jumlah);
      if (t.dompet_tujuan_id) {
        saldoMap.set(t.dompet_tujuan_id, (saldoMap.get(t.dompet_tujuan_id) ?? 0) + jumlah);
      }
    }
  }

  return dompetList.map((d) => ({
    ...d,
    saldo_sekarang: saldoMap.get(d.id) ?? Math.round(d.saldo_awal),
  }));
}

export function hitungTotalSaldo(saldoDompetList: SaldoDompet[]): number {
  return saldoDompetList
    .filter((d) => !d.is_archived)
    .reduce((sum, d) => sum + d.saldo_sekarang, 0);
}

/**
 * Ringkasan arus kas satu bulan (YYYY-MM).
 * Transaksi 'transfer' DIKECUALIKAN agar masuk/keluar tidak terhitung ganda.
 */
export function hitungRingkasanBulan(transaksiList: Transaksi[], bulan: string): RingkasanBulan {
  let totalMasuk = 0;
  let totalKeluar = 0;

  for (const t of transaksiList) {
    if (!t.tanggal.startsWith(bulan)) continue;
    if (t.jenis === "masuk") totalMasuk += Math.round(t.jumlah);
    if (t.jenis === "keluar") totalKeluar += Math.round(t.jumlah);
  }

  const selisih = totalMasuk - totalKeluar;
  const rasioTabungan = totalMasuk > 0 ? Math.round((selisih / totalMasuk) * 100) : 0;

  return {
    bulan,
    totalMasuk,
    totalKeluar,
    selisih,
    rasioTabungan,
  };
}

/** Breakdown transaksi per kategori untuk bulan dan jenis tertentu */
export function hitungKategoriBreakdown(
  transaksiList: Transaksi[],
  kategoriList: Kategori[],
  bulan: string,
  jenis: "keluar" | "masuk" = "keluar"
): KategoriBreakdown[] {
  const katMap = new Map(kategoriList.map((k) => [k.id, k]));
  const totals = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const t of transaksiList) {
    if (!t.tanggal.startsWith(bulan) || t.jenis !== jenis || !t.kategori_id) continue;
    const prev = totals.get(t.kategori_id) ?? { total: 0, count: 0 };
    const jumlah = Math.round(t.jumlah);
    totals.set(t.kategori_id, { total: prev.total + jumlah, count: prev.count + 1 });
    grandTotal += jumlah;
  }

  const rows: KategoriBreakdown[] = [];
  totals.forEach(({ total, count }, kategoriId) => {
    const kat = katMap.get(kategoriId);
    rows.push({
      kategori_id: kategoriId,
      nama: kat?.nama ?? "Lainnya",
      ikon: kat?.ikon ?? "tag",
      warna: kat?.warna ?? "#64748b",
      total,
      persen: grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0,
      jumlahTransaksi: count,
    });
  });

  return rows.sort((a, b) => b.total - a.total);
}

/** Perbandingan arus kas beberapa bulan terakhir berakhir pada `bulanAkhir` */
export function hitungTrenBulanan(
  transaksiList: Transaksi[],
  bulanAkhir: string,
  jumlahBulan = 6
): TrenBulan[] {
  const hasil: TrenBulan[] = [];

  for (let i = jumlahBulan - 1; i >= 0; i--) {
    const key = shiftMonthKey(bulanAkhir, -i);
    const ringkasan = hitungRingkasanBulan(transaksiList, key);
    hasil.push({
      bulan: key,
      label: formatMonthLabel(key, true),
      masuk: ringkasan.totalMasuk,
      keluar: ringkasan.totalKeluar,
      selisih: ringkasan.selisih,
    });
  }

  return hasil;
}

/** Progres anggaran per kategori pada bulan tertentu */
export function hitungProgresAnggaran(
  anggaranList: Anggaran[],
  transaksiList: Transaksi[],
  kategoriList: Kategori[],
  bulan: string
): ProgresAnggaran[] {
  const katMap = new Map(kategoriList.map((k) => [k.id, k]));
  const keluarPerKat = new Map<string, number>();

  for (const t of transaksiList) {
    if (!t.tanggal.startsWith(bulan) || t.jenis !== "keluar" || !t.kategori_id) continue;
    keluarPerKat.set(
      t.kategori_id,
      (keluarPerKat.get(t.kategori_id) ?? 0) + Math.round(t.jumlah)
    );
  }

  return anggaranList
    .filter((a) => a.bulan === bulan)
    .map((anggaran) => {
      const kategori = katMap.get(anggaran.kategori_id);
      if (!kategori) return null;
      const terpakai = keluarPerKat.get(anggaran.kategori_id) ?? 0;
      const batas = Math.round(anggaran.batas);
      const sisa = batas - terpakai;
      const persen = batas > 0 ? Math.round((terpakai / batas) * 100) : 0;
      const status: ProgresAnggaran["status"] =
        terpakai > batas ? "melebihi" : persen >= 80 ? "hampir" : "aman";
      return {
        anggaran,
        kategori,
        terpakai,
        sisa,
        persen,
        status,
      };
    })
    .filter((item): item is ProgresAnggaran => item !== null)
    .sort((a, b) => b.persen - a.persen);
}

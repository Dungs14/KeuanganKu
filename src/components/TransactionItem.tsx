"use client";

import { ArrowLeftRight, Pencil, Trash2 } from "lucide-react";
import type { Dompet, Kategori, Transaksi } from "@/types/finance";
import { getKategoriIcon } from "@/lib/icons";
import { cn, formatRupiah, formatTanggalLabel } from "@/lib/utils";

interface TransactionItemProps {
  transaksi: Transaksi;
  dompetMap: Map<string, Dompet>;
  kategoriMap: Map<string, Kategori>;
  showDate?: boolean;
  hideAmount?: boolean;
  onEdit?: (transaksi: Transaksi) => void;
  onDelete?: (transaksi: Transaksi) => void;
}

export function TransactionItem({
  transaksi,
  dompetMap,
  kategoriMap,
  showDate = false,
  hideAmount = false,
  onEdit,
  onDelete,
}: TransactionItemProps) {
  const isTransfer = transaksi.jenis === "transfer";
  const isMasuk = transaksi.jenis === "masuk";
  const kategori = transaksi.kategori_id ? kategoriMap.get(transaksi.kategori_id) : undefined;
  const dompetAsal = dompetMap.get(transaksi.dompet_id);
  const dompetTujuan = transaksi.dompet_tujuan_id
    ? dompetMap.get(transaksi.dompet_tujuan_id)
    : undefined;

  const Icon = isTransfer ? ArrowLeftRight : getKategoriIcon(kategori?.ikon);
  const iconBg = isTransfer ? "#0284c7" : kategori?.warna ?? "#64748b";

  const title = isTransfer
    ? `Transfer ke ${dompetTujuan?.nama ?? "Dompet lain"}`
    : transaksi.catatan || kategori?.nama || (isMasuk ? "Pemasukan" : "Pengeluaran");

  const subtitleParts: string[] = [];
  if (isTransfer) {
    subtitleParts.push(`${dompetAsal?.nama ?? "?"} → ${dompetTujuan?.nama ?? "?"}`);
    if (transaksi.catatan) subtitleParts.push(transaksi.catatan);
  } else {
    if (kategori) subtitleParts.push(kategori.nama);
    if (dompetAsal) subtitleParts.push(dompetAsal.nama);
  }
  if (showDate) {
    subtitleParts.push(formatTanggalLabel(transaksi.tanggal, true));
  }

  return (
    <div className="group flex items-center gap-3.5 py-3 transition hover:bg-slate-50/70">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
        style={{ backgroundColor: iconBg }}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{subtitleParts.join(" · ")}</p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          className={cn(
            "tabular-nums text-sm font-bold whitespace-nowrap",
            isTransfer ? "text-sky-600" : isMasuk ? "text-emerald-600" : "text-slate-900"
          )}
        >
          {hideAmount
            ? "••••••"
            : isTransfer
              ? formatRupiah(transaksi.jumlah)
              : `${isMasuk ? "+" : "-"}${formatRupiah(transaksi.jumlah)}`}
        </span>

        {(onEdit || onDelete) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(transaksi)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-brand-700"
                aria-label="Ubah transaksi"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(transaksi)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                aria-label="Hapus transaksi"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

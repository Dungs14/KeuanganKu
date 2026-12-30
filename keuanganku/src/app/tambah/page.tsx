"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TransactionForm } from "@/components/TransactionForm";
import { useFinance } from "@/components/FinanceProvider";
import { EmptyState } from "@/components/EmptyState";
import { Wallet } from "lucide-react";
import type { JenisTransaksi } from "@/types/finance";

function TambahContent() {
  const searchParams = useSearchParams();
  const { ready, transaksi } = useFinance();

  const editId = searchParams.get("edit");
  const jenisParam = searchParams.get("jenis");

  const initialJenis: JenisTransaksi =
    jenisParam === "masuk" || jenisParam === "transfer" ? jenisParam : "keluar";

  if (!ready) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <div className="h-12 w-48 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="h-32 animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  if (editId) {
    const found = transaksi.find((t) => t.id === editId);
    if (!found) {
      return (
        <EmptyState
          icon={Wallet}
          title="Transaksi tidak ditemukan"
          description="Mungkin transaksi sudah dihapus atau tautan tidak valid."
          actionLabel="Kembali ke Riwayat"
          actionHref="/riwayat"
        />
      );
    }
    return <TransactionForm key={found.id} editTransaksi={found} />;
  }

  return <TransactionForm key={initialJenis} initialJenis={initialJenis} />;
}

export default function TambahPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl space-y-4">
          <div className="h-12 w-48 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-32 animate-pulse rounded-3xl bg-slate-200/70" />
        </div>
      }
    >
      <TambahContent />
    </Suspense>
  );
}

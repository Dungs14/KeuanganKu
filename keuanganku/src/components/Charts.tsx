"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { KategoriBreakdown, TrenBulan } from "@/types/finance";
import { formatRupiah } from "@/lib/utils";

interface CategoryDonutChartProps {
  data: KategoriBreakdown[];
  total: number;
  label?: string;
}

export function CategoryDonutChart({
  data,
  total,
  label = "Total Keluar",
}: CategoryDonutChartProps) {
  if (data.length === 0 || total === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-500">
        Belum ada data kategori pada bulan ini.
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="nama"
            cx="50%"
            cy="50%"
            innerRadius="62%"
            outerRadius="86%"
            paddingAngle={2.5}
            stroke="none"
          >
            {data.map((entry) => (
              <Cell key={entry.kategori_id} fill={entry.warna} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [
              formatRupiah(Number(Array.isArray(value) ? value[0] : value)),
              String(name ?? ""),
            ]}
            contentStyle={{
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
              fontSize: "12px",
              fontWeight: 600,
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </span>
        <span className="tabular-nums mt-0.5 text-lg font-extrabold text-slate-900">
          {formatRupiah(total, { compact: true })}
        </span>
      </div>
    </div>
  );
}

interface MonthlyTrendChartProps {
  data: TrenBulan[];
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const hasAny = data.some((d) => d.masuk > 0 || d.keluar > 0);

  if (!hasAny) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-500">
        Belum ada data perbandingan bulanan.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={58}
            tickFormatter={(v: number) =>
              v === 0 ? "0" : v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt` : `${Math.round(v / 1000)}rb`
            }
            tick={{ fill: "#64748b", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9", radius: 8 }}
            formatter={(value, name) => [
              formatRupiah(Number(Array.isArray(value) ? value[0] : value)),
              name === "masuk" ? "Pemasukan" : "Pengeluaran",
            ]}
            contentStyle={{
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
              fontSize: "12px",
              fontWeight: 600,
            }}
          />
          <Bar dataKey="masuk" name="masuk" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={24} />
          <Bar dataKey="keluar" name="keluar" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

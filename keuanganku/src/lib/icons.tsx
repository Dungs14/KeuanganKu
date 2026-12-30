import {
  Banknote,
  Briefcase,
  Car,
  Gamepad2,
  Gift,
  HeartPulse,
  Landmark,
  Laptop,
  MoreHorizontal,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Smartphone,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { JenisDompet } from "@/types/finance";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  receipt: Receipt,
  "shopping-bag": ShoppingBag,
  "heart-pulse": HeartPulse,
  "gamepad-2": Gamepad2,
  "more-horizontal": MoreHorizontal,
  briefcase: Briefcase,
  laptop: Laptop,
  gift: Gift,
  "plus-circle": PlusCircle,
  "trending-up": TrendingUp,
  tag: Tag,
  wallet: Wallet,
};

export const KATEGORI_ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "utensils", label: "Makan" },
  { value: "car", label: "Transport" },
  { value: "receipt", label: "Tagihan" },
  { value: "shopping-bag", label: "Belanja" },
  { value: "heart-pulse", label: "Kesehatan" },
  { value: "gamepad-2", label: "Hiburan" },
  { value: "briefcase", label: "Gaji" },
  { value: "laptop", label: "Kerja" },
  { value: "gift", label: "Bonus" },
  { value: "trending-up", label: "Investasi" },
  { value: "wallet", label: "Dompet" },
  { value: "more-horizontal", label: "Lainnya" },
];

export const KATEGORI_WARNA_OPTIONS: string[] = [
  "#059669",
  "#0d9488",
  "#0284c7",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#e11d48",
  "#f97316",
  "#eab308",
  "#64748b",
];

export function getKategoriIcon(ikon?: string): LucideIcon {
  if (!ikon) return Tag;
  return CATEGORY_ICONS[ikon] ?? Tag;
}

export function getDompetIcon(jenis: JenisDompet): LucideIcon {
  switch (jenis) {
    case "tunai":
      return Banknote;
    case "bank":
      return Landmark;
    case "ewallet":
      return Smartphone;
    default:
      return Wallet;
  }
}

export function getDompetLabel(jenis: JenisDompet): string {
  switch (jenis) {
    case "tunai":
      return "Tunai";
    case "bank":
      return "Rekening Bank";
    case "ewallet":
      return "E-Wallet";
  }
}

export function getDompetGradient(jenis: JenisDompet): string {
  switch (jenis) {
    case "tunai":
      return "from-amber-500 to-orange-600";
    case "bank":
      return "from-emerald-600 to-teal-700";
    case "ewallet":
      return "from-sky-500 to-indigo-600";
  }
}

import {
  Apple,
  Baby,
  BadgeDollarSign,
  Banknote,
  Bike,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Cake,
  Calculator,
  Camera,
  Car,
  Coffee,
  Coins,
  CreditCard,
  Crown,
  Droplets,
  Dumbbell,
  Film,
  Flame,
  Fuel,
  Gamepad2,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  MoreHorizontal,
  Music,
  Palmtree,
  PawPrint,
  Phone,
  PiggyBank,
  Pill,
  Pizza,
  Plane,
  PlusCircle,
  Receipt,
  Scissors,
  Shield,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Smile,
  Sparkles,
  Star,
  Sun,
  Tag,
  Ticket,
  Train,
  TrendingUp,
  Trophy,
  Users,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { JenisDompet } from "@/types/finance";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  // Makanan & Minuman
  utensils: Utensils,
  coffee: Coffee,
  pizza: Pizza,
  cake: Cake,
  apple: Apple,
  "shopping-cart": ShoppingCart,
  // Transportasi
  car: Car,
  bike: Bike,
  bus: Bus,
  train: Train,
  plane: Plane,
  fuel: Fuel,
  // Rumah & Tagihan
  home: Home,
  receipt: Receipt,
  zap: Zap,
  wifi: Wifi,
  droplets: Droplets,
  phone: Phone,
  wrench: Wrench,
  // Belanja & Gaya Hidup
  "shopping-bag": ShoppingBag,
  shirt: Shirt,
  scissors: Scissors,
  gem: Gem,
  sparkles: Sparkles,
  gift: Gift,
  // Kesehatan & Pendidikan
  "heart-pulse": HeartPulse,
  pill: Pill,
  dumbbell: Dumbbell,
  "graduation-cap": GraduationCap,
  "book-open": BookOpen,
  // Hiburan & Sosial
  "gamepad-2": Gamepad2,
  music: Music,
  film: Film,
  camera: Camera,
  ticket: Ticket,
  palmtree: Palmtree,
  users: Users,
  baby: Baby,
  "paw-print": PawPrint,
  heart: Heart,
  star: Star,
  sun: Sun,
  smile: Smile,
  crown: Crown,
  flame: Flame,
  trophy: Trophy,
  // Keuangan & Kerja
  briefcase: Briefcase,
  laptop: Laptop,
  "trending-up": TrendingUp,
  "piggy-bank": PiggyBank,
  coins: Coins,
  "credit-card": CreditCard,
  landmark: Landmark,
  wallet: Wallet,
  banknote: Banknote,
  "building-2": Building2,
  calculator: Calculator,
  "badge-dollar-sign": BadgeDollarSign,
  "plus-circle": PlusCircle,
  shield: Shield,
  tag: Tag,
  "more-horizontal": MoreHorizontal,
};

export const KATEGORI_ICON_OPTIONS: { value: string; label: string }[] = [
  // Makanan & Minuman
  { value: "utensils", label: "Makan" },
  { value: "coffee", label: "Kopi" },
  { value: "pizza", label: "Cemilan" },
  { value: "cake", label: "Kue" },
  { value: "apple", label: "Buah" },
  { value: "shopping-cart", label: "Belanja Harian" },
  // Transportasi
  { value: "car", label: "Mobil" },
  { value: "bike", label: "Motor/Sepeda" },
  { value: "bus", label: "Bus" },
  { value: "train", label: "Kereta" },
  { value: "plane", label: "Pesawat" },
  { value: "fuel", label: "Bensin" },
  // Rumah & Tagihan
  { value: "home", label: "Rumah" },
  { value: "receipt", label: "Tagihan" },
  { value: "zap", label: "Listrik" },
  { value: "wifi", label: "Internet" },
  { value: "droplets", label: "Air" },
  { value: "phone", label: "Pulsa" },
  { value: "wrench", label: "Servis" },
  // Belanja & Gaya Hidup
  { value: "shopping-bag", label: "Belanja" },
  { value: "shirt", label: "Pakaian" },
  { value: "scissors", label: "Perawatan" },
  { value: "gem", label: "Perhiasan" },
  { value: "sparkles", label: "Estetik" },
  { value: "gift", label: "Hadiah" },
  // Kesehatan & Pendidikan
  { value: "heart-pulse", label: "Kesehatan" },
  { value: "pill", label: "Obat" },
  { value: "dumbbell", label: "Olahraga" },
  { value: "graduation-cap", label: "Pendidikan" },
  { value: "book-open", label: "Buku" },
  // Hiburan & Sosial
  { value: "gamepad-2", label: "Game" },
  { value: "music", label: "Musik" },
  { value: "film", label: "Film" },
  { value: "camera", label: "Foto" },
  { value: "ticket", label: "Tiket" },
  { value: "palmtree", label: "Liburan" },
  { value: "users", label: "Keluarga" },
  { value: "baby", label: "Anak" },
  { value: "paw-print", label: "Hewan" },
  { value: "heart", label: "Donasi" },
  // Keuangan & Kerja
  { value: "briefcase", label: "Gaji" },
  { value: "laptop", label: "Kerja" },
  { value: "trending-up", label: "Investasi" },
  { value: "piggy-bank", label: "Tabungan" },
  { value: "coins", label: "Koin" },
  { value: "credit-card", label: "Kartu" },
  { value: "landmark", label: "Bank" },
  { value: "wallet", label: "Dompet" },
  { value: "banknote", label: "Tunai" },
  { value: "building-2", label: "Kantor" },
  { value: "calculator", label: "Pajak" },
  { value: "badge-dollar-sign", label: "Bonus" },
  { value: "shield", label: "Asuransi" },
  { value: "tag", label: "Label" },
  { value: "more-horizontal", label: "Lainnya" },
];

export const APP_ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "wallet", label: "Dompet" },
  { value: "piggy-bank", label: "Celengan" },
  { value: "coins", label: "Koin" },
  { value: "badge-dollar-sign", label: "Rupiah" },
  { value: "sparkles", label: "Kilau" },
  { value: "crown", label: "Mahkota" },
  { value: "star", label: "Bintang" },
  { value: "heart", label: "Hati" },
  { value: "smile", label: "Senyum" },
  { value: "sun", label: "Matahari" },
  { value: "flame", label: "Api" },
  { value: "trophy", label: "Piala" },
  { value: "gem", label: "Permata" },
  { value: "palmtree", label: "Santai" },
  { value: "home", label: "Rumah" },
  { value: "briefcase", label: "Kerja" },
  { value: "laptop", label: "Laptop" },
  { value: "coffee", label: "Kopi" },
];

export const WALLET_ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "banknote", label: "Tunai" },
  { value: "landmark", label: "Bank" },
  { value: "smartphone", label: "E-Wallet" },
  { value: "wallet", label: "Dompet" },
  { value: "credit-card", label: "Kartu" },
  { value: "piggy-bank", label: "Celengan" },
  { value: "coins", label: "Koin" },
  { value: "badge-dollar-sign", label: "Uang" },
  { value: "building-2", label: "Kantor" },
  { value: "briefcase", label: "Kerja" },
  { value: "home", label: "Rumah" },
  { value: "shopping-bag", label: "Belanja" },
  { value: "car", label: "Transport" },
  { value: "gift", label: "Hadiah" },
  { value: "shield", label: "Dana Darurat" },
  { value: "star", label: "Favorit" },
  { value: "heart", label: "Hati" },
  { value: "crown", label: "VIP" },
];

export const KATEGORI_WARNA_OPTIONS: string[] = [
  "#059669",
  "#0d9488",
  "#0284c7",
  "#2563eb",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
  "#e11d48",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#64748b",
  "#1e293b",
];

export function getKategoriIcon(ikon?: string): LucideIcon {
  if (!ikon) return Tag;
  return CATEGORY_ICONS[ikon] ?? Tag;
}

export function getAppIcon(ikon?: string): LucideIcon {
  if (!ikon) return Wallet;
  return CATEGORY_ICONS[ikon] ?? Wallet;
}

export function getDompetIcon(jenis: JenisDompet, customIkon?: string): LucideIcon {
  if (customIkon && CATEGORY_ICONS[customIkon]) {
    return CATEGORY_ICONS[customIkon];
  }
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

export function getDefaultDompetIconKey(jenis: JenisDompet): string {
  switch (jenis) {
    case "tunai":
      return "banknote";
    case "bank":
      return "landmark";
    case "ewallet":
      return "smartphone";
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

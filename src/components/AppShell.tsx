"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import {
  Database,
  Home,
  ListOrdered,
  LogOut,
  PieChart,
  Plus,
  Settings,
} from "lucide-react";
import { getAppIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useFinance } from "./FinanceProvider";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/riwayat", label: "Riwayat", icon: ListOrdered },
  { href: "/laporan", label: "Laporan", icon: PieChart },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, ready, userEmail, signOut, preferences } = useFinance();
  const isLoginPage = pathname.startsWith("/login");
  const BrandIcon = getAppIcon(preferences.appIcon);
  const brandName = preferences.displayName.trim() || "KeuanganKu";

  useEffect(() => {
    if (mode === "supabase" && ready && !userEmail && !isLoginPage) {
      router.replace("/login");
    }
  }, [mode, ready, userEmail, isLoginPage, router]);

  if (isLoginPage) {
    return <main className="min-h-screen">{children}</main>;
  }

  if (mode === "supabase" && ready && !userEmail) {
    return (
      <main className="app-bg flex min-h-screen items-center justify-center px-4">
        <p className="text-sm font-medium text-slate-500">Mengarahkan ke halaman masuk...</p>
      </main>
    );
  }

  return (
    <div className="app-bg min-h-screen md:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r md:border-slate-200/80 md:bg-white/95 md:backdrop-blur-md">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm">
            <BrandIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold tracking-tight text-slate-900">
              {brandName}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Keuangan Pribadi · Rp</p>
          </div>
        </div>

        <div className="px-4 pb-4">
          <Link
            href="/tambah"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Tambah Transaksi
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Navigasi utama">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("h-5 w-5", active ? "text-brand-600" : "text-slate-400")} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                mode === "supabase"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              )}
            >
              <Database className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-800">
                {mode === "supabase" ? "Supabase Aktif" : "Mode Lokal"}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {mode === "supabase" ? userEmail ?? "Akun terhubung" : "Data tersimpan di perangkat"}
              </p>
            </div>
          </div>
          {mode === "supabase" && userEmail && (
            <button
              type="button"
              onClick={signOut}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen flex-1 flex-col md:pl-64">
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 sm:px-6 md:max-w-4xl md:py-8 md:pb-12">
          {children}
        </main>
      </div>

      {/* Bottom Navigation Bar Mobile */}
      <nav
        aria-label="Navigasi bawah"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pt-1.5">
          {/* Beranda */}
          <MobileNavItem href="/" label="Beranda" icon={Home} active={pathname === "/"} />
          {/* Riwayat */}
          <MobileNavItem
            href="/riwayat"
            label="Riwayat"
            icon={ListOrdered}
            active={pathname.startsWith("/riwayat")}
          />

          {/* Center FAB Tambah */}
          <div className="flex flex-col items-center justify-end pb-1">
            <Link
              href="/tambah"
              aria-label="Tambah transaksi"
              className={cn(
                "brand-gradient -mt-7 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-fab ring-4 ring-white transition active:scale-95",
                pathname.startsWith("/tambah") && "brightness-95"
              )}
            >
              <Plus className="h-7 w-7 stroke-[2.5]" />
            </Link>
            <span className="mt-1 text-[10px] font-semibold text-brand-700">Tambah</span>
          </div>

          {/* Laporan */}
          <MobileNavItem
            href="/laporan"
            label="Laporan"
            icon={PieChart}
            active={pathname.startsWith("/laporan")}
          />
          {/* Pengaturan */}
          <MobileNavItem
            href="/pengaturan"
            label="Atur"
            icon={Settings}
            active={pathname.startsWith("/pengaturan")}
          />
        </div>
      </nav>
    </div>
  );
}

function MobileNavItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 py-1.5 transition",
        active ? "text-brand-700" : "text-slate-400 hover:text-slate-600"
      )}
    >
      <Icon className={cn("h-5 w-5", active && "stroke-[2.5]")} />
      <span className={cn("text-[10px]", active ? "font-bold" : "font-medium")}>{label}</span>
    </Link>
  );
}

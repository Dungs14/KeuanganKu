"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useFinance } from "@/components/FinanceProvider";
import { getAppIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { refresh, preferences } = useFinance();
  const BrandIcon = getAppIcon(preferences.appIcon);
  const brandName = preferences.displayName.trim() || "KeuanganKu";
  const configured = isSupabaseConfigured();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "error" | "success" } | null>(null);

  useEffect(() => {
    if (!configured) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const supabase = createClient();

    if (code) {
      setLoading(true);
      supabase.auth
        .exchangeCodeForSession(code)
        .then(async ({ error }) => {
          if (error) {
            setMessage({
              text: "Tautan verifikasi email tidak valid atau sudah kedaluwarsa. Silakan coba masuk atau daftar ulang.",
              tone: "error",
            });
            return;
          }
          await refresh();
          router.replace("/");
        })
        .catch(() => {
          setMessage({
            text: "Gagal memverifikasi tautan login. Silakan coba masuk kembali.",
            tone: "error",
          });
        })
        .finally(() => setLoading(false));
      return;
    }

    if (params.get("error") === "verifikasi_gagal") {
      setMessage({
        text: "Tautan verifikasi email tidak valid atau sudah kedaluwarsa. Silakan coba masuk atau daftar ulang.",
        tone: "error",
      });
    }

    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        router.replace("/");
      }
    });
  }, [configured, refresh, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!configured) return;

    setMessage(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await refresh();
        router.replace("/");
      } else {
        const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${basePath}/login/`,
          },
        });
        if (error) throw error;
        setMessage({
          text: "Akun berhasil dibuat! Cek email Anda untuk verifikasi (atau langsung masuk jika konfirmasi email dinonaktifkan di Supabase).",
          tone: "success",
        });
      }
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : "Terjadi kesalahan autentikasi.",
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-bg flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-soft ring-1 ring-slate-200/80">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="brand-gradient mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm">
            <BrandIcon className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{brandName}</h1>
          <p className="mt-1 text-xs text-slate-500">
            Catatan keuangan pribadi yang cepat, privat, dan rapi.
          </p>
        </div>

        {!configured ? (
          <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <p className="font-bold">Supabase belum dikonfigurasi</p>
            <p className="leading-relaxed">
              Isi <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code> dengan{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
              untuk mengaktifkan login dan sinkronisasi antar perangkat.
            </p>
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              Lanjut dengan Mode Lokal
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setMessage(null);
                }}
                className={cn(
                  "rounded-xl py-2 text-xs font-bold transition",
                  authMode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setMessage(null);
                }}
                className={cn(
                  "rounded-xl py-2 text-xs font-bold transition",
                  authMode === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Daftar Akun
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm font-medium focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              {message && (
                <div
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 text-xs font-medium",
                    message.tone === "error"
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  )}
                >
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                {loading
                  ? "Memproses..."
                  : authMode === "login"
                    ? "Masuk"
                    : "Buat Akun Baru"}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Dilindungi Supabase Auth & Row Level Security
            </div>
          </>
        )}
      </div>
    </div>
  );
}

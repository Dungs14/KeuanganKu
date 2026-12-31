"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastMessage {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
}

export function Toast({
  toast,
  onClose,
}: {
  toast: ToastMessage | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const Icon =
    toast.tone === "error"
      ? AlertCircle
      : toast.tone === "info"
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 md:top-6"
    >
      <div
        className={cn(
          "pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ring-1 backdrop-blur transition-all",
          toast.tone === "success" && "bg-slate-900/95 text-white ring-slate-800",
          toast.tone === "error" && "bg-rose-600/95 text-white ring-rose-500",
          toast.tone === "info" && "bg-sky-700/95 text-white ring-sky-600"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-1 rounded-full p-0.5 opacity-75 hover:opacity-100"
          aria-label="Tutup notifikasi"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

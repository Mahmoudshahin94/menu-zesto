"use client";

import { useLanguage } from "@/context/LanguageContext";

/** Green "Open now" / red "Closed" pill. */
export default function StoreStatusBadge({ open, className = "" }: { open: boolean; className?: string }) {
  const { t } = useLanguage();

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold ${
        open
          ? "border-green-500/40 bg-white text-green-700"
          : "border-red-500/40 bg-white text-red-600"
      } ${className}`}
    >
      <span className={`w-2.5 h-2.5 rounded-full ${open ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
      {open ? t("store_open") : t("store_closed")}
    </span>
  );
}

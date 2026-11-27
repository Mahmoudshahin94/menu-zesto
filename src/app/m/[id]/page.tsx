"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useMenuData } from "@/lib/useMenuData";
import { useLanguage } from "@/context/LanguageContext";
import { ItemImages, ItemInfo, ShareButton } from "@/components/menu/ItemDetails";
import type { MenuItem, Category, ItemImage } from "@/types";

/* Stand-alone item page, kept for old/direct links. The menu itself opens items in a popup (ItemModal). */

function SkeletonDetail() {
  return (
    <div className="min-h-screen bg-bg" style={{ height: "100dvh" }}>
      {/* Nav skeleton */}
      <div className="h-14 glass-header flex items-center px-4 gap-3 flex-shrink-0">
        <div className="skeleton w-6 h-6 rounded-full" />
        <div className="skeleton w-16 h-3 rounded" />
        <div className="flex-1" />
        <div className="skeleton w-8 h-8 rounded-full" />
        <div className="skeleton w-8 h-8 rounded-full" />
      </div>
      {/* Mobile: stacked */}
      <div className="md:hidden">
        <div className="skeleton w-full" style={{ height: "55vw", minHeight: 220 }} />
        <div className="p-5 space-y-4">
          <div className="skeleton w-20 h-5 rounded-full" />
          <div className="skeleton h-8 w-3/4 rounded-xl" />
          <div className="skeleton h-4 w-1/2 rounded" />
          <div className="skeleton h-10 w-32 rounded-xl" />
          <div className="skeleton h-px w-full" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-5/6 rounded" />
            <div className="skeleton h-3 w-4/6 rounded" />
          </div>
        </div>
      </div>
      {/* Desktop: two-column */}
      <div className="hidden md:flex max-w-4xl mx-auto my-8 gap-8 px-6">
        <div className="skeleton flex-1 rounded-3xl" style={{ minHeight: 400 }} />
        <div className="flex-1 space-y-4 py-4">
          <div className="skeleton w-24 h-6 rounded-full" />
          <div className="skeleton h-10 w-full rounded-xl" />
          <div className="skeleton h-5 w-1/2 rounded" />
          <div className="skeleton h-12 w-40 rounded-xl" />
          <div className="flex gap-3">
            <div className="skeleton flex-1 h-20 rounded-2xl" />
            <div className="skeleton flex-1 h-20 rounded-2xl" />
          </div>
          <div className="skeleton h-px w-full" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-5/6 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ItemDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { lang, t, isRTL } = useLanguage();
  const { data, isLoading } = useMenuData();

  if (isLoading) {
    return (
      <div dir={isRTL ? "rtl" : "ltr"}>
        <SkeletonDetail />
      </div>
    );
  }

  const item = (data?.items as MenuItem[] | undefined)?.find((i) => i.id === id);

  if (!item) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-6" dir={isRTL ? "rtl" : "ltr"}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4 text-center">
          <span className="block text-7xl">🍽️</span>
          <p className="text-lg font-medium text-ink-2">{t("no_items")}</p>
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">
            {isRTL ? "← العودة للقائمة" : "← Back to menu"}
          </Link>
        </motion.div>
      </div>
    );
  }

  const category = (data?.categories as Category[] | undefined)?.find((c) => c.id === item.category_id);
  const images = ((data?.item_images as ItemImage[] | undefined) ?? []).filter((img) => img.item_id === id);
  const name = lang === "ar" ? item.name_ar || item.name_en : item.name_en || item.name_ar;
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/?item=${item.id}` : "";

  return (
    <div className="min-h-screen bg-bg" dir={isRTL ? "rtl" : "ltr"}>
      <nav className="glass-header sticky top-0 z-50 flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-ink-2 transition-colors hover:text-ink" aria-label={isRTL ? "رجوع" : "Back to menu"}>
          <svg className={`h-5 w-5 ${isRTL ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          <span className="hidden text-sm font-semibold sm:inline">{isRTL ? "القائمة" : "Menu"}</span>
        </Link>
        <ShareButton
          title={name}
          url={shareUrl}
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-all hover:bg-surface-2 hover:text-ink"
        />
      </nav>

      <div className="mx-auto max-w-5xl md:px-6 md:py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="overflow-hidden bg-surface md:flex md:rounded-3xl md:border md:border-border md:shadow-2xl"
        >
          <div className="relative h-[56vw] max-h-[360px] min-h-[220px] md:h-auto md:max-h-none md:min-h-[520px] md:flex-[5]">
            <ItemImages item={item} images={images} className="h-full w-full" thumbnails />
          </div>
          <div className="px-5 pb-10 pt-5 md:flex-[4] md:border-s md:border-border md:p-8">
            <ItemInfo item={item} category={category} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

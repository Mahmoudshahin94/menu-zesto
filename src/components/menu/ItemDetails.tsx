"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import ImageCarousel from "@/components/menu/ImageCarousel";
import type { MenuItem, Category, ItemImage } from "@/types";

/* Shared by the item popup (ItemModal) and the stand-alone /m/[id] page. */

const PLACEHOLDERS = [
  { from: "#F4F0FD", to: "#D4C6F7", emoji: "☕" },
  { from: "#FFF8DB", to: "#FFE680", emoji: "🧋" },
  { from: "#EFE9FB", to: "#C5B3F3", emoji: "🍰" },
  { from: "#F7F3FF", to: "#E0D4FA", emoji: "🥤" },
];

/** Image URLs for an item: primary first, then by order; falls back to item.image. */
export function itemImageUrls(item: MenuItem, images: ItemImage[] = []): string[] {
  const sorted = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });
  const urls = sorted.map((img) => img.image).filter(Boolean);
  return urls.length ? urls : item.image ? [item.image] : [];
}

export function ItemImages({
  item,
  images,
  className = "",
  thumbnails = false,
}: {
  item: MenuItem;
  images?: ItemImage[];
  className?: string;
  thumbnails?: boolean;
}) {
  const { lang } = useLanguage();
  const urls = itemImageUrls(item, images);
  const ph = PLACEHOLDERS[item.id.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0) % PLACEHOLDERS.length];
  const name = lang === "ar" ? item.name_ar || item.name_en : item.name_en || item.name_ar;
  return (
    <ImageCarousel
      images={urls}
      alt={name}
      className={className}
      placeholderFrom={ph.from}
      placeholderTo={ph.to}
      placeholderEmoji={ph.emoji}
      objectFit="contain"
      showCounter={urls.length > 1}
      showThumbnails={thumbnails && urls.length > 1}
    />
  );
}

/** Category chip, names, price, availability, S/L size picker and description. */
export function ItemInfo({ item, category }: { item: MenuItem; category?: Category }) {
  const { lang, t, isRTL } = useLanguage();
  const [selectedSize, setSelectedSize] = useState<"small" | "large" | null>(null);

  const name = lang === "ar" ? item.name_ar || item.name_en : item.name_en || item.name_ar;
  const nameSub = lang === "ar" ? item.name_en : item.name_ar;
  const description = lang === "ar" ? item.description_ar : item.description_en;
  const categoryName = category ? (lang === "ar" ? category.name_ar : category.name_en) : null;

  const hasSmall = (item.price_small ?? 0) > 0;
  const hasLarge = (item.price_large ?? 0) > 0;
  const hasBothSizes = hasSmall && hasLarge;
  const size = selectedSize ?? (hasBothSizes ? "large" : hasSmall ? "small" : hasLarge ? "large" : null);
  const price = size === "small" ? item.price_small : size === "large" ? item.price_large : 0;

  const sizeButton = (which: "small" | "large", value: number) => {
    const active = size === which;
    return (
      <button
        onClick={() => setSelectedSize(which)}
        className={`flex-1 rounded-2xl border-2 px-4 py-3 text-start transition-all duration-200 ${
          active ? "item-size-active border-primary shadow-sm" : "border-border bg-surface hover:border-ink-3"
        }`}
      >
        <p className={`mb-0.5 text-[10px] font-bold uppercase tracking-wide ${active ? "text-primary" : "text-ink-3"}`}>
          {t(which)}
        </p>
        <p className={`text-base font-extrabold ${active ? "text-primary" : "text-ink"}`}>
          {value}
          <span className="ms-1 text-[11px] font-normal opacity-70">{t("egp")}</span>
        </p>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {categoryName && (
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink-3">
          {category?.icon && <span>{category.icon}</span>}
          {categoryName}
        </span>
      )}

      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-ink md:text-3xl">{name}</h2>
        {nameSub && nameSub !== name && <p className="text-sm font-medium text-ink-3">{nameSub}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {price > 0 && (
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tabular-nums text-primary">{price}</span>
            <span className="text-base font-semibold text-ink-3">{t("egp")}</span>
          </div>
        )}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
            item.available ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${item.available ? "animate-pulse bg-green-500" : "bg-red-500"}`} />
          {item.available ? t("available") : t("unavailable")}
        </span>
      </div>

      {hasBothSizes && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-ink-3">{isRTL ? "الحجم" : "Choose Size"}</p>
          <div className="flex gap-3">
            {sizeButton("small", item.price_small)}
            {sizeButton("large", item.price_large)}
          </div>
        </div>
      )}

      {description && (
        <>
          <div className="border-t border-border" />
          <p className="text-sm leading-relaxed text-ink-2">{description}</p>
        </>
      )}
    </div>
  );
}

function ShareIcon() {
  return (
    <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

/** Native share sheet where available, otherwise copies the link (shows a tick for 2s). */
export function ShareButton({ title, url, className = "" }: { title: string; url: string; className?: string }) {
  const { isRTL } = useLanguage();
  const [copied, setCopied] = useState(false);
  const share = useCallback(async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled
    }
  }, [title, url]);

  return (
    <button onClick={share} aria-label={isRTL ? "مشاركة" : "Share"} className={className}>
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-green-500">
            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </motion.span>
        ) : (
          <motion.span key="share">
            <ShareIcon />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

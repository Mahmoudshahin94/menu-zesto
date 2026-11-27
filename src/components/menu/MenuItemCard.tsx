"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import type { MenuItem, ItemImage } from "@/types";

interface MenuItemCardProps {
  item: MenuItem;
  index: number;
  itemImages?: ItemImage[];
  /** Opens the item popup; the card stays a real link for new-tab / no-JS use. */
  onOpen?: (item: MenuItem) => void;
}

/** Primary image: primary item_image > first item_image > legacy item.image. */
export function primaryImage(item: MenuItem, itemImages?: ItemImage[]): string {
  const sorted = itemImages
    ? [...itemImages].sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return (a.order ?? 0) - (b.order ?? 0);
      })
    : [];
  return sorted[0]?.image || item.image || "";
}

/** Transparent cut-outs (PNG/WebP/SVG) float freely; photos are shown as a round crop. */
export function isCutout(url: string): boolean {
  return /\.(png|webp|svg)(\?|$)/i.test(url);
}

/** "S 15₪ · L 18₪", "22₪" or "" */
export function formatPrice(item: MenuItem, currency: string): { text: string; multi: boolean } {
  const s = item.price_small ?? 0;
  const l = item.price_large ?? 0;
  if (s > 0 && l > 0) return { text: `S ${s}${currency} · L ${l}${currency}`, multi: true };
  const single = l > 0 ? l : s;
  return { text: single > 0 ? `${single}${currency}` : "", multi: false };
}

function ChevronIcon({ flip }: { flip: boolean }) {
  return (
    <svg
      className={`w-4 h-4 ${flip ? "" : "rotate-180"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

/** Zesto cup used when an item has no image. */
function CupPlaceholder() {
  return (
    <svg viewBox="0 0 80 100" className="h-full w-auto drop-shadow-md" aria-hidden>
      <path d="M14 22h52l-6 70a6 6 0 0 1-6 5H26a6 6 0 0 1-6-5z" fill="#4F1BC2" />
      <rect x="10" y="12" width="60" height="12" rx="4" fill="#3D129A" />
      <rect x="18" y="4" width="44" height="10" rx="4" fill="#2A0D6B" />
      <circle cx="40" cy="56" r="15" fill="#fff" />
      <path d="M34 50h12l-12 12h12" stroke="#4F1BC2" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 44l3-5" stroke="#FFC800" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function MenuItemCard({ item, index, itemImages, onOpen }: MenuItemCardProps) {
  const { lang, t, isRTL } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const name = lang === "ar" ? item.name_ar || item.name_en : item.name_en || item.name_ar;
  const subtitle = lang === "ar" ? item.description_ar : item.description_en;
  const { text: priceText, multi } = formatPrice(item, t("egp"));

  const imageUrl = primaryImage(item, itemImages);
  const hasImage = !!imageUrl && !imgError;
  const cutout = hasImage && isCutout(imageUrl);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.35, delay: Math.min((index % 5) * 0.05, 0.25) }}
      className="pt-20 h-full"
    >
      <Link
        href={`/m/${item.id}`}
        onClick={(e) => {
          // Plain click/tap opens the popup; ctrl/cmd/middle-click still opens the page in a new tab
          if (!onOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onOpen(item);
        }}
        className={`menu-card group relative flex h-full flex-col rounded-2xl border border-border bg-surface px-4 pb-4 shadow-[0_2px_10px_rgba(26,21,35,0.04)] ${
          !item.available ? "opacity-60" : ""
        }`}
        dir={isRTL ? "rtl" : "ltr"}
      >
        {/* Image floating above the card */}
        <div className="-mt-20 flex h-36 items-end justify-center">
          {hasImage ? (
            cutout ? (
              <div className="menu-card-img relative h-36 w-36">
                <Image
                  src={imageUrl}
                  alt={name}
                  fill
                  sizes="144px"
                  className="object-contain"
                  onError={() => setImgError(true)}
                  unoptimized={imageUrl.startsWith("data:")}
                />
              </div>
            ) : (
              <div className="menu-card-img relative h-28 w-28 overflow-hidden rounded-full bg-surface-2 shadow-[0_10px_20px_rgba(26,21,35,0.16)] ring-4 ring-surface">
                <Image
                  src={imageUrl}
                  alt={name}
                  fill
                  sizes="112px"
                  className="object-cover"
                  onError={() => setImgError(true)}
                  unoptimized={imageUrl.startsWith("data:")}
                />
              </div>
            )
          ) : (
            <div className="menu-card-img h-28">
              <CupPlaceholder />
            </div>
          )}
        </div>

        {/* Name + subtitle */}
        <div className="mt-3 flex-1">
          <h3 className="text-[15px] font-bold leading-snug text-ink line-clamp-2">{name}</h3>
          {subtitle && <p className="mt-1 text-xs text-ink-3 line-clamp-1">{subtitle}</p>}
          {!item.available && (
            <span className="mt-2 inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-semibold text-red-600">
              {t("unavailable")}
            </span>
          )}
        </div>

        {/* Price row */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-[13px] font-extrabold text-ink tabular-nums whitespace-nowrap" dir="ltr">
            {priceText || "—"}
          </span>
          {multi && (
            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors group-hover:bg-primary group-hover:text-white">
              <ChevronIcon flip={isRTL} />
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

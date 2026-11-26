"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuData } from "@/lib/useMenuData";
import { useLanguage } from "@/context/LanguageContext";
import SearchBar from "./SearchBar";
import MenuItemCard from "./MenuItemCard";
import LanguageToggle from "./LanguageToggle";
import SocialLinks from "./SocialLinks";
import StoreStatusBadge from "./StoreStatusBadge";
import { isStoreOpen } from "@/lib/store";
import HeroBannerCarousel from "@/components/carousel/HeroBannerCarousel";
import type { Category, MenuItem, Banner, ItemImage } from "@/types";

/* ── Arabic-tolerant search normalization ── */
function normalizeSearch(text: string): string {
  return (text ?? "")
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[​-‏‪-‮﻿]/g, "")
    .toLowerCase()
    .trim();
}

const GRID = "grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5";
const DEFAULT_BRAND_LOGO = "/logo.png";
/** Sticky header + category bar height, used as scroll offset. */
const FALLBACK_OFFSET = 120;

function SearchIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function SkeletonCard() {
  return (
    <div className="pt-16">
      <div className="rounded-2xl border border-border bg-surface px-4 pb-4">
        <div className="skeleton -mt-14 mx-auto h-28 w-28 rounded-full" />
        <div className="skeleton mt-4 h-4 w-3/4 rounded-lg" />
        <div className="skeleton mt-5 h-4 w-1/2 rounded-lg" />
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-4">
      <h2 className="text-xl font-extrabold text-ink sm:text-2xl whitespace-nowrap">{children}</h2>
      <span className="section-rule" />
    </div>
  );
}

export default function MenuPage() {
  const { t, lang, isRTL } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const scrollingTo = useRef<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const { data, isLoading, error } = useMenuData();

  const setting = useCallback(
    (key: string) => data?.settings?.find((s: { key: string; value: string }) => s.key === key)?.value?.trim() || "",
    [data?.settings]
  );

  const shopName = setting("shop_name") || t("site_name");
  const brandLogoSrc = setting("logo") || DEFAULT_BRAND_LOGO;
  const brandLogoRemote = /^https?:\/\//.test(brandLogoSrc);
  const carouselInterval = parseInt(setting("carousel_interval"), 10) || 5000;
  const storeOpen = useMemo(() => isStoreOpen(data?.settings), [data?.settings]);

  const banners: Banner[] = useMemo(() => (data?.banners as Banner[]) ?? [], [data?.banners]);
  const hasActiveBanners = banners.some((b) => b.active);

  const categories: Category[] = useMemo(
    () => ((data?.categories as Category[]) ?? []).filter((c) => c.active).sort((a, b) => a.order - b.order),
    [data?.categories]
  );
  const allItems: MenuItem[] = useMemo(() => (data?.items as MenuItem[]) ?? [], [data?.items]);
  const imagesByItem = useMemo(() => {
    const map = new Map<string, ItemImage[]>();
    for (const img of (data?.item_images as ItemImage[]) ?? []) {
      const list = map.get(img.item_id) ?? [];
      list.push(img);
      map.set(img.item_id, list);
    }
    return map;
  }, [data?.item_images]);

  const groups = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        items: allItems
          .filter((i) => i.category_id === category.id)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, allItems]);

  const searchResults = useMemo(() => {
    const q = normalizeSearch(search);
    if (!q) return null;
    return allItems
      .filter((item) =>
        [item.name_en, item.name_ar, item.description_en, item.description_ar].some((v) =>
          normalizeSearch(v ?? "").includes(q)
        )
      )
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [allItems, search]);

  /* Scroll-spy: highlight the category whose section is under the sticky bar */
  useEffect(() => {
    if (searchResults) return;
    const onScroll = () => {
      if (scrollingTo.current) return;
      const offset = headerRef.current?.offsetHeight ?? FALLBACK_OFFSET;
      let current: string | null = groups[0]?.category.id ?? null;
      for (const { category } of groups) {
        const el = sectionRefs.current.get(category.id);
        if (el && el.getBoundingClientRect().top - offset - 24 <= 0) current = category.id;
      }
      setActiveCategory(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [groups, searchResults]);

  /* Keep the active tab visible in the horizontal bar */
  useEffect(() => {
    if (!activeCategory) return;
    const tab = tabRefs.current.get(activeCategory);
    const bar = navRef.current;
    if (!tab || !bar) return;
    // Scroll only the horizontal bar (scrollIntoView would also move the page)
    const target = tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2;
    bar.scrollTo({ left: target, behavior: "smooth" });
  }, [activeCategory]);

  const goToCategory = (id: string) => {
    setSearch("");
    setShowSearch(false);
    setActiveCategory(id);
    const el = sectionRefs.current.get(id);
    if (!el) return;
    scrollingTo.current = id;
    const offset = (headerRef.current?.offsetHeight ?? FALLBACK_OFFSET) + 8;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: "smooth" });
    window.setTimeout(() => (scrollingTo.current = null), 700);
  };

  const catName = (c: Category) => (lang === "ar" ? c.name_ar || c.name_en : c.name_en || c.name_ar);

  if (error) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <div className="text-center bg-surface rounded-3xl p-8 shadow-card max-w-sm w-full border border-border">
          <div className="text-5xl mb-4">⚠️</div>
          <p className="text-primary font-semibold text-lg mb-1">{t("error")}</p>
          <p className="text-ink-3 text-xs font-mono break-all">{String(error)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg" dir={isRTL ? "rtl" : "ltr"}>
      {/* ─── Header ─── */}
      <header ref={headerRef} className="glass-header sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-10 w-10 flex-shrink-0">
              <Image src={brandLogoSrc} alt={shopName} fill sizes="40px" className="object-contain" priority unoptimized={brandLogoRemote} />
            </div>
            <span className="truncate text-lg font-extrabold text-primary">{shopName}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => {
                setShowSearch((v) => !v);
                if (showSearch) setSearch("");
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                showSearch ? "bg-primary text-white" : "bg-surface-2 text-ink-2 hover:text-primary border border-border"
              }`}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
            <LanguageToggle />
          </div>
        </div>

        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mx-auto max-w-6xl px-4 pb-3">
                <SearchBar value={search} onChange={setSearch} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category bar */}
        {!searchResults && groups.length > 0 && (
          <nav className="border-t border-border/70">
            <div ref={navRef} className="relative mx-auto max-w-6xl overflow-x-auto scrollbar-hide">
              <div className="flex gap-2 px-4 py-2.5 w-max">
                {groups.map(({ category }) => {
                  const active = category.id === activeCategory;
                  return (
                    <button
                      key={category.id}
                      ref={(el) => {
                        if (el) tabRefs.current.set(category.id, el);
                      }}
                      onClick={() => goToCategory(category.id)}
                      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                        active ? "bg-primary text-white shadow-sm" : "bg-surface-2 text-ink-2 hover:text-primary"
                      }`}
                    >
                      {category.icon && <span className="me-1.5">{category.icon}</span>}
                      {catName(category)}
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* ─── Hero ─── */}
      {hasActiveBanners ? (
        <section className="mx-auto max-w-6xl px-4 pt-4">
          <HeroBannerCarousel banners={banners} interval={carouselInterval} lang={lang} isRTL={isRTL} />
          <div className="flex flex-col items-center gap-3 pt-4">
            <SocialLinks />
            <StoreStatusBadge open={storeOpen} />
          </div>
        </section>
      ) : (
        <section className="hero-band">
          <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 pb-20 pt-10 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              className="relative h-28 w-28 rounded-full ring-4 ring-white/25 shadow-2xl sm:h-32 sm:w-32"
            >
              <Image src={brandLogoSrc} alt={shopName} fill sizes="128px" className="object-contain" priority unoptimized={brandLogoRemote} />
            </motion.div>
            <h1 className="mt-4 text-3xl font-black tracking-tight">{t("our_menu")}</h1>
            <p className="mt-1 text-sm font-semibold text-white/80">{t("tagline")}</p>
            <span className="mt-3 h-1 w-12 rounded-full bg-brand-latte" />
            <div className="mt-4 flex flex-col items-center gap-3">
              <SocialLinks />
              <StoreStatusBadge open={storeOpen} />
            </div>
          </div>
        </section>
      )}

      {/* ─── Menu ─── */}
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">
        {isLoading ? (
          <div className={GRID}>
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : searchResults ? (
          <section>
            <SectionTitle>
              {lang === "ar" ? `نتائج البحث (${searchResults.length})` : `Search results (${searchResults.length})`}
            </SectionTitle>
            {searchResults.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-ink-2 font-semibold">{t("no_items")}</p>
                <button
                  onClick={() => setSearch("")}
                  className="mt-4 rounded-full bg-primary/10 px-5 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
                >
                  {lang === "ar" ? "مسح البحث" : "Clear search"}
                </button>
              </div>
            ) : (
              <div className={GRID}>
                {searchResults.map((item, i) => (
                  <MenuItemCard key={item.id} item={item} index={i} itemImages={imagesByItem.get(item.id)} />
                ))}
              </div>
            )}
          </section>
        ) : groups.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-ink-2 font-semibold">{t("no_items")}</p>
            <p className="mt-1.5 text-sm text-ink-3">
              {lang === "ar" ? "أضف عناصر من لوحة الإدارة" : "Add items from the admin panel"}
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {groups.map(({ category, items }) => (
              <section
                key={category.id}
                ref={(el) => {
                  if (el) sectionRefs.current.set(category.id, el);
                }}
              >
                <SectionTitle>{catName(category)}</SectionTitle>
                <div className={GRID}>
                  {items.map((item, i) => (
                    <MenuItemCard key={item.id} item={item} index={i} itemImages={imagesByItem.get(item.id)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* ─── Footer ─── */}
      <footer className="bg-brand-espresso py-8 text-center text-white">
        <div className="relative mx-auto h-14 w-14">
          <Image src={brandLogoSrc} alt={shopName} fill sizes="56px" className="object-contain" unoptimized={brandLogoRemote} />
        </div>
        <p className="mt-3 text-sm font-bold">{shopName}</p>
        <p className="mt-1 text-xs text-white/60">
          {t("tagline")} · © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

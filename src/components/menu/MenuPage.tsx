"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuData } from "@/lib/useMenuData";
import { useLanguage } from "@/context/LanguageContext";
import SearchBar from "./SearchBar";
import MenuItemCard, { primaryImage } from "./MenuItemCard";
import ItemModal from "./ItemModal";
import LanguageToggle from "./LanguageToggle";
import SocialLinks from "./SocialLinks";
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
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const { data, isLoading, error } = useMenuData();

  const setting = useCallback(
    (key: string) => data?.settings?.find((s: { key: string; value: string }) => s.key === key)?.value?.trim() || "",
    [data?.settings]
  );

  const shopName = setting("shop_name") || t("site_name");
  const brandLogoSrc = setting("logo") || DEFAULT_BRAND_LOGO;
  const brandLogoRemote = /^https?:\/\//.test(brandLogoSrc);
  const carouselInterval = parseInt(setting("carousel_interval"), 10) || 5000;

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
    // Scroll only the horizontal bar (scrollIntoView would also move the page).
    // Measuring on-screen positions works the same in RTL and LTR.
    const t = tab.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    bar.scrollBy({ left: t.left + t.width / 2 - (b.left + b.width / 2), behavior: "smooth" });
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

  /* ── Item popup, mirrored in the URL (?item=<id>) so Back closes it and links can be shared ── */
  const openItem = useCallback((item: MenuItem) => {
    setOpenItemId(item.id);
    window.history.pushState({ item: item.id }, "", `?item=${encodeURIComponent(item.id)}`);
  }, []);

  const closeItem = useCallback(() => {
    if (window.history.state?.item) {
      window.history.back(); // popstate below clears the state
    } else {
      // Opened from a shared link: there is no menu entry to go back to, so just drop the param
      setOpenItemId(null);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const sync = () => setOpenItemId(new URLSearchParams(window.location.search).get("item"));
    sync(); // shared link: /?item=<id>
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openItemData = useMemo(() => allItems.find((i) => i.id === openItemId) ?? null, [allItems, openItemId]);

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
      {/* ─── Header: logo in the middle + category strip (purple, curved bottom) ─── */}
      <header ref={headerRef} className="zesto-header sticky top-0 z-50 text-white">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4">
          <div className="flex justify-start">
            <button
              onClick={() => {
                setShowSearch((v) => !v);
                if (showSearch) setSearch("");
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                showSearch ? "bg-white text-primary" : "bg-white/15 text-white hover:bg-white/25"
              }`}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
          </div>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="relative h-12 w-12 rounded-full ring-2 ring-white/80 shadow-lg"
            aria-label={shopName}
          >
            <Image src={brandLogoSrc} alt={shopName} fill sizes="48px" className="object-contain" priority unoptimized={brandLogoRemote} />
          </button>
          <div className="flex justify-end">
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
              className="overflow-hidden text-ink"
            >
              <div className="mx-auto max-w-6xl px-4 pb-3">
                <SearchBar value={search} onChange={setSearch} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category strip: thumbnail + name, active one bold with a yellow bar */}
        {!searchResults && groups.length > 0 && (
          <nav ref={navRef} className="mx-auto max-w-6xl overflow-x-auto scrollbar-hide">
            <div className="mx-auto flex w-max gap-1 px-3 pb-7 pt-1 sm:gap-3">
              {groups.map(({ category, items }) => {
                const active = category.id === activeCategory;
                const thumb = primaryImage(items[0], imagesByItem.get(items[0].id));
                return (
                  <button
                    key={category.id}
                    ref={(el) => {
                      if (el) tabRefs.current.set(category.id, el);
                    }}
                    onClick={() => goToCategory(category.id)}
                    className="group flex w-[76px] flex-shrink-0 flex-col items-center gap-1 sm:w-[88px]"
                  >
                    <span className="relative h-12 w-12 transition-transform group-hover:-translate-y-0.5 sm:h-14 sm:w-14">
                      {thumb ? (
                        <Image src={thumb} alt="" fill sizes="56px" className="object-contain drop-shadow-md" unoptimized={thumb.startsWith("data:")} />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-2xl">{category.icon}</span>
                      )}
                    </span>
                    <span
                      className={`line-clamp-2 text-center text-[11px] leading-tight sm:text-xs ${
                        active ? "font-extrabold text-white" : "font-semibold text-white/70 group-hover:text-white"
                      }`}
                    >
                      {catName(category)}
                    </span>
                    <span
                      className={`h-1 rounded-full bg-brand-latte transition-all duration-300 ${active ? "w-6 opacity-100" : "w-0 opacity-0"}`}
                    />
                  </button>
                );
              })}
            </div>
          </nav>
        )}
        <span className="header-curve" aria-hidden />
      </header>

      {/* ─── Page title ─── */}
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">{t("our_menu")}</h1>
        {hasActiveBanners && (
          <div className="pt-5">
            <HeroBannerCarousel banners={banners} interval={carouselInterval} lang={lang} isRTL={isRTL} />
          </div>
        )}
        <SocialLinks className="pt-4 !justify-start" />
      </div>

      {/* ─── Menu ─── */}
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-4">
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
                  <MenuItemCard key={item.id} item={item} index={i} itemImages={imagesByItem.get(item.id)} onOpen={openItem} />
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
                    <MenuItemCard key={item.id} item={item} index={i} itemImages={imagesByItem.get(item.id)} onOpen={openItem} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <ItemModal
        item={openItemData}
        category={categories.find((c) => c.id === openItemData?.category_id)}
        images={openItemData ? imagesByItem.get(openItemData.id) : undefined}
        onClose={closeItem}
      />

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

"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { ItemImages, ItemInfo, ShareButton } from "./ItemDetails";
import type { MenuItem, Category, ItemImage } from "@/types";

interface ItemModalProps {
  item: MenuItem | null;
  category?: Category;
  images?: ItemImage[];
  onClose: () => void;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

/**
 * Item details as a popup over the menu: a bottom sheet on phones (drag the handle down to close),
 * a centred dialog on larger screens. Closes on backdrop tap, the X button or Escape.
 */
export default function ItemModal({ item, category, images, onClose }: ItemModalProps) {
  const { lang, isRTL } = useLanguage();
  const desktop = useIsDesktop();
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const open = !!item;

  // Lock page scroll, close on Escape, move focus into the dialog
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose();
  };

  const name = item ? (lang === "ar" ? item.name_ar || item.name_en : item.name_en || item.name_ar) : "";
  const shareUrl = item && typeof window !== "undefined" ? `${window.location.origin}/?item=${item.id}` : "";
  const iconBtn =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-2 shadow-md backdrop-blur transition-colors hover:text-ink";

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="item-modal"
          className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-[#1A1523]/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={name}
            tabIndex={-1}
            dir={isRTL ? "rtl" : "ltr"}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-surface shadow-2xl outline-none md:max-h-[85vh] md:max-w-3xl md:flex-row md:rounded-3xl"
            initial={desktop ? { opacity: 0, scale: 0.94, y: 16 } : { y: "100%" }}
            animate={desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={desktop ? { opacity: 0, scale: 0.96, y: 8 } : { y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            drag={desktop ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            {/* Grab handle (phones) */}
            <div
              className="absolute inset-x-0 top-0 z-20 flex h-7 cursor-grab touch-none justify-center pt-2.5 md:hidden"
              onPointerDown={(e) => drag.start(e)}
            >
              <span className="h-1.5 w-12 rounded-full bg-[#1A1523]/25" />
            </div>

            {/* Share + close */}
            <div className="absolute end-3 top-3 z-20 flex gap-2 md:end-4 md:top-4">
              <ShareButton title={name} url={shareUrl} className={iconBtn} />
              <button onClick={onClose} aria-label={isRTL ? "إغلاق" : "Close"} className={iconBtn}>
                <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Image */}
            <div className="relative h-[40dvh] min-h-[240px] w-full flex-shrink-0 md:h-auto md:min-h-[460px] md:w-1/2">
              <ItemImages key={item.id} item={item} images={images} className="h-full w-full" thumbnails={desktop} />
            </div>

            {/* Details */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8 pt-6 md:p-8">
              <ItemInfo key={item.id} item={item} category={category} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

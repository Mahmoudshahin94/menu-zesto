"use client";

import { useLanguage } from "@/context/LanguageContext";

/** Text switch shown on the purple header: "English" while in Arabic, "عربي" while in English. */
export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  const next = lang === "ar" ? "en" : "ar";

  return (
    <button
      onClick={() => setLang(next)}
      className="rounded-full px-3 py-1.5 text-sm font-bold text-white transition-colors hover:bg-white/15"
      lang={next}
    >
      {next === "en" ? "English" : "عربي"}
    </button>
  );
}

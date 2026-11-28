"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useT } from "@/i18n/client";
import type { Locale } from "@/i18n/config";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "pt", label: "PT" },
  { value: "en", label: "EN" },
];

export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useT();
  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={`flex items-center gap-1 rounded-xl border border-dark-border bg-dark-surface p-0.5 text-[11px] font-semibold ${className}`}
    >
      <Globe className="w-3.5 h-3.5 ml-1.5 text-dark-muted" aria-hidden="true" />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setLocale(o.value)}
          aria-pressed={locale === o.value}
          className={`px-2 py-1 rounded-lg transition-colors ${
            locale === o.value ? "bg-brand-emerald text-dark-bg" : "text-dark-muted hover:text-dark-text"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

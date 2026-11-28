import React from "react";
import { ShieldCheck, Zap, Lock, Globe2 } from "lucide-react";
import { useT } from "@/i18n/client";

interface Props {
  onOpenFeedback?: () => void;
}

export default function Footer({ onOpenFeedback }: Props) {
  const { t } = useT();
  const formats = ["PNG", "JPG", "WEBP", "GIF", "AVIF", "SVG", "BMP", "ICO"];

  return (
    <footer className="border-t border-dark-border/60 bg-dark-surface/40 mt-auto py-12 text-xs text-dark-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* Value pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-dark-border/40">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-dark-card border border-dark-border text-brand-emerald">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-dark-text text-sm">{t("footer.cdnTitle")}</h4>
              <p className="text-dark-muted/80 mt-1">
                {t("footer.cdnText")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-dark-card border border-dark-border text-brand-cyan">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-dark-text text-sm">{t("footer.privacyTitle")}</h4>
              <p className="text-dark-muted/80 mt-1">
                {t("footer.privacyText")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-dark-card border border-dark-border text-brand-violet">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-dark-text text-sm">{t("footer.expiryTitle")}</h4>
              <p className="text-dark-muted/80 mt-1">
                {t("footer.expiryText")}
              </p>
            </div>
          </div>
        </div>

        {/* Formats banner and Links */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-dark-dimmed text-[11px] font-medium uppercase tracking-wider">
              {t("footer.formats")}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {formats.map((fmt) => (
                <span
                  key={fmt}
                  className="px-2 py-0.5 rounded bg-dark-card border border-dark-border text-[10px] font-mono text-dark-muted"
                >
                  {fmt}
                </span>
              ))}
            </div>
          </div>

          <div className="text-dark-dimmed text-[11px] flex flex-wrap items-center gap-4">
            <a
              href="/api/health"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-emerald flex items-center gap-1 transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
              <span>{t("footer.status")}</span>
            </a>

            {onOpenFeedback && (
              <button
                type="button"
                onClick={onOpenFeedback}
                className="hover:text-brand-emerald transition-colors underline"
              >
                {t("footer.feedback")}
              </button>
            )}

            <span>{t("footer.copyright", { year: new Date().getFullYear() })}</span>
            <span className="text-brand-emerald font-medium">{t("footer.adFree")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

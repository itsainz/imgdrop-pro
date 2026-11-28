"use client";

import React from "react";
import { UploadOptions, ExpirationOption, OutputFormat } from "@/types";
import { Clock, Shield, SlidersHorizontal, Image as ImageIcon } from "lucide-react";
import { useT } from "@/i18n/client";

interface Props {
  options: UploadOptions;
  onChange: (options: UploadOptions) => void;
}

export default function UploadOptionsBar({ options, onChange }: Props) {
  const { t } = useT();
  return (
    <div className="w-full bg-dark-surface/70 border border-dark-border/70 rounded-2xl p-4 sm:p-5 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-dark-muted">
        <SlidersHorizontal className="w-3.5 h-3.5 text-brand-emerald" />
        <span>{t("upload.optionsTitle")}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Expiration selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-dark-text font-medium flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-amber" />
            {t("upload.expiration")}
          </label>
          <select
            value={options.expiration}
            onChange={(e) =>
              onChange({ ...options, expiration: e.target.value as ExpirationOption })
            }
            className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-xs text-dark-text focus:outline-none focus:border-brand-emerald"
          >
            <option value="never">{t("upload.expNever")}</option>
            <option value="1h">{t("upload.exp1h")}</option>
            <option value="24h">{t("upload.exp24h")}</option>
            <option value="7d">{t("upload.exp7d")}</option>
            <option value="30d">{t("upload.exp30d")}</option>
          </select>
        </div>

        {/* Output format */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-dark-text font-medium flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-brand-cyan" />
            {t("upload.outputLabel")}
          </label>
          <select
            value={options.outputFormat}
            onChange={(e) =>
              onChange({ ...options, outputFormat: e.target.value as OutputFormat })
            }
            className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-xs text-dark-text focus:outline-none focus:border-brand-emerald"
          >
            <option value="original">{t("upload.fmtOriginal")}</option>
            <option value="webp">{t("upload.fmtWebp")}</option>
            <option value="avif">{t("upload.fmtAvif")}</option>
            <option value="png">{t("upload.fmtPng")}</option>
            <option value="jpeg">{t("upload.fmtJpeg")}</option>
          </select>
        </div>

        {/* Max dimension resize */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-dark-text font-medium flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-violet" />
            {t("upload.resize")}
          </label>
          <select
            value={options.maxDimension ? String(options.maxDimension) : "original"}
            onChange={(e) => {
              const val = e.target.value;
              onChange({
                ...options,
                maxDimension: val === "original" ? undefined : parseInt(val, 10),
              });
            }}
            className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-xs text-dark-text focus:outline-none focus:border-brand-emerald"
          >
            <option value="original">{t("upload.resOriginal")}</option>
            <option value="1920">{t("upload.res1920")}</option>
            <option value="1280">{t("upload.res1280")}</option>
            <option value="800">{t("upload.res800")}</option>
          </select>
        </div>

        {/* Strip EXIF Toggle */}
        <div className="flex flex-col justify-end">
          <label
            className="flex items-center gap-3 p-2 rounded-xl bg-dark-card border border-dark-border cursor-pointer hover:border-dark-borderSubtle transition-all select-none"
            title={t("upload.stripTitle")}
          >
            <input
              type="checkbox"
              checked={options.stripExif}
              onChange={(e) => onChange({ ...options, stripExif: e.target.checked })}
              className="w-4 h-4 rounded text-brand-emerald bg-dark-surface border-dark-border focus:ring-brand-emerald accent-brand-emerald cursor-pointer"
            />
            <div className="flex flex-col">
              <span className="text-xs text-dark-text font-medium flex items-center gap-1">
                <Shield className="w-3 h-3 text-brand-emerald" />
                {t("upload.stripLabel")}
              </span>
              <span className="text-[10px] text-dark-muted">{t("upload.stripHint")}</span>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}

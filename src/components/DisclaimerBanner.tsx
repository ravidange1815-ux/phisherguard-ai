"use client";

import { Info } from "lucide-react";
import { SupportedLanguage, getStrings } from "@/lib/i18n";

interface DisclaimerBannerProps {
  compact?: boolean;
  language?: SupportedLanguage;
}

export function DisclaimerBanner({ compact = false, language = "en" }: DisclaimerBannerProps) {
  const t = getStrings(language);
  if (compact) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-[11px] leading-relaxed text-amber-200/90">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
        <span>{t.disclaimerCompact}</span>
      </div>
    );
  }

  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-100/85"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
      <p>{t.disclaimerFull}</p>
    </div>
  );
}

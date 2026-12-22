"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageSquareWarning, PhoneCall, ShieldAlert } from "lucide-react";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { ScanResult } from "@/lib/types";

interface SafetyActionToolsProps {
  result: ScanResult;
  language: SupportedLanguage;
}

export function SafetyActionTools({ result, language }: SafetyActionToolsProps) {
  const t = getStrings(language).safetyTools;
  const [copied, setCopied] = useState(false);

  const handleCopyWhatsapp = async () => {
    const topFlags = result.findings
      .slice(0, 3)
      .map((f) => `• ${f.title}`)
      .join("\n");

    const text = [
      t.whatsappHeader,
      `${t.whatsappScoreLabel}: ${result.riskScore}/100 (${result.verdictTitle})`,
      topFlags ? `\n${t.whatsappFlagsLabel}:\n${topFlags}` : "",
      `\n${t.whatsappFooter}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4 border-t border-[#1d2c47] pt-4">
      {/* 1. Prominent Red Emergency Action Box when riskScore >= 70 */}
      {result.riskScore >= 70 && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/50 bg-red-950/35 p-4 shadow-[0_0_24px_rgba(239,68,68,0.14)]"
        >
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-200">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-400" aria-hidden="true" />
            <span>{t.emergencyTitle}</span>
          </div>
          <p className="mb-3 text-xs text-red-100/85">{t.emergencySub}</p>

          <div className="mb-3 flex flex-wrap gap-2">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-400"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              {t.helplineLabel}
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors hover:bg-red-500/25"
            >
              {t.reportPortalLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://sancharsaathi.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors hover:bg-red-500/25"
            >
              {t.sancharLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-lg border border-red-500/30 bg-[#0b070a]/70 p-3">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-red-300">
              {t.checklistTitle}
            </div>
            <ul className="space-y-1.5 text-xs text-red-100/90">
              {t.checklist.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 2. How to Respond (Safe Boundary Scripts) */}
      <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
          <span>{t.howToRespondTitle}</span>
        </div>
        <p className="mb-2.5 text-xs text-slate-400">{t.howToRespondSub}</p>
        <div className="space-y-2">
          {t.scripts.map((script, i) => (
            <div
              key={i}
              className="rounded-lg border border-[#152238] bg-[#060a13] px-3 py-2 text-xs leading-relaxed text-slate-200"
            >
              {script}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Copy Alert for WhatsApp */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCopyWhatsapp}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              {t.copiedWhatsapp}
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {t.copyWhatsapp}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

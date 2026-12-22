"use client";

import { ShieldCheck } from "lucide-react";
import { SupportedLanguage, getStrings } from "@/lib/i18n";

interface PrivacyBarProps {
  saveEnabled: boolean;
  onToggle: (next: boolean) => void;
  safetyToolsEnabled: boolean;
  onToggleSafetyTools: (next: boolean) => void;
  historyCount: number;
  aiConnected?: boolean;
  language: SupportedLanguage;
}

export function PrivacyBar({
  saveEnabled,
  onToggle,
  safetyToolsEnabled,
  onToggleSafetyTools,
  historyCount,
  aiConnected = false,
  language,
}: PrivacyBarProps) {
  const t = getStrings(language);
  return (
    <section
      aria-label="Privacy notice and scan history preference"
      className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/90 p-4 shadow-lg shadow-black/20"
    >
      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-100">{t.privacyTitle}</h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-300">
                {aiConnected ? t.noAutoStorage : t.processedLocally}
              </span>
            </div>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-400">
              {aiConnected ? t.privacyBodyAi : t.privacyBodyLocal}{" "}
              <span className="font-medium text-slate-200">{t.privacyNotSaved}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 md:pl-4">
          <label
            htmlFor="opt-in-save-history"
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors select-none ${
              saveEnabled
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-[#253656] bg-[#10192c] text-slate-200 hover:border-cyan-500/40"
            }`}
          >
            <input
              id="opt-in-save-history"
              type="checkbox"
              checked={saveEnabled}
              onChange={(e) => onToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-500 bg-slate-900 accent-cyan-500 focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
            />
            <span className="leading-tight">
              {t.privacyCheckboxLabel}
              <span className="mt-0.5 block text-[10px] font-normal text-slate-400">
                {saveEnabled
                  ? `${t.privacyEnabledSub} (${historyCount})`
                  : t.privacyDisabledSub}
              </span>
            </span>
          </label>

          <label
            htmlFor="opt-in-safety-tools"
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors select-none ${
              safetyToolsEnabled
                ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-200"
                : "border-[#253656] bg-[#10192c] text-slate-200 hover:border-cyan-500/40"
            }`}
          >
            <input
              id="opt-in-safety-tools"
              type="checkbox"
              role="switch"
              aria-checked={safetyToolsEnabled}
              checked={safetyToolsEnabled}
              onChange={(e) => onToggleSafetyTools(e.target.checked)}
              className="h-4 w-4 rounded border-slate-500 bg-slate-900 accent-cyan-500 focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
            />
            <span className="leading-tight">
              {t.safetyTools.toggleLabel}
              <span className="mt-0.5 block text-[10px] font-normal text-slate-400">
                {safetyToolsEnabled ? t.safetyTools.toggleOnSub : t.safetyTools.toggleOffSub}
              </span>
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}

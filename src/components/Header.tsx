"use client";

import { Cpu, Languages, Lock, LockOpen, ShieldCheck, Sparkles } from "lucide-react";
import { LANGUAGE_OPTIONS, SupportedLanguage, getStrings } from "@/lib/i18n";

interface HeaderProps {
  saveEnabled: boolean;
  aiStatus: "checking" | "connected" | "offline";
  aiModel?: string | null;
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onJumpToHistory: () => void;
}

export function Header({
  saveEnabled,
  aiStatus,
  aiModel,
  language,
  onChangeLanguage,
  onJumpToHistory,
}: HeaderProps) {
  const t = getStrings(language);
  return (
    <header className="sticky top-0 z-30 border-b border-[#1d2c47]/80 bg-[#060a13]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 shadow-[0_0_24px_rgba(6,182,212,0.22)]">
            <ShieldCheck className="h-5 w-5 text-cyan-300" aria-hidden="true" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#060a13] bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-semibold tracking-tight text-white">
                PhishGuard <span className="text-cyan-400">AI</span>
              </h1>
              <span className="hidden rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-300 sm:inline-block">
                SOC Preview
              </span>
            </div>
            <p className="truncate text-xs text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs md:flex ${
              aiStatus === "connected"
                ? "border-cyan-500/35 bg-cyan-500/10 text-cyan-200"
                : "border-[#1d2c47] bg-[#0d1627] text-slate-300"
            }`}
            title={
              aiStatus === "connected"
                ? `Server-side Gemini API active (${aiModel || "gemini"})`
                : "Using offline client-side heuristic analyzer"
            }
          >
            {aiStatus === "connected" ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>{t.geminiLive}</span>
              </>
            ) : (
              <>
                <Cpu className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>{aiStatus === "checking" ? t.checkingAi : t.heuristicsOffline}</span>
              </>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1d2c47] bg-[#0d1627] px-2.5 py-1 text-xs text-slate-200">
            <Languages className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#0b1220] text-slate-100">
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onJumpToHistory}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              saveEnabled
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-700/80 bg-slate-800/70 text-slate-300 hover:border-slate-600 hover:text-white"
            }`}
            title="View Scan History privacy settings"
          >
            {saveEnabled ? (
              <LockOpen className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{t.localHistory}</span>
            <span className="font-mono font-semibold">{saveEnabled ? t.on : t.off}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

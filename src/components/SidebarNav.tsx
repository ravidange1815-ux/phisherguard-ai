"use client";

import { History, Link2, MailWarning, PhoneCall, ScanEye, ShieldAlert } from "lucide-react";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { TabId } from "@/lib/types";

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  description: string;
  icon: typeof Link2;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "url",
    label: "URL Scanner",
    shortLabel: "URL",
    description: "Inspect links & typosquats",
    icon: Link2,
  },
  {
    id: "email-sms",
    label: "Email & SMS Check",
    shortLabel: "Email/SMS",
    description: "Detect phishing messages",
    icon: MailWarning,
  },
  {
    id: "call",
    label: "Call Audio/Transcript",
    shortLabel: "Call",
    description: "Analyze vishing tactics",
    icon: PhoneCall,
  },
  {
    id: "media",
    label: "Image & Video Check",
    shortLabel: "Media",
    description: "Inspect screenshots & QR",
    icon: ScanEye,
  },
  {
    id: "history",
    label: "Scan History",
    shortLabel: "History",
    description: "Opt-in local records",
    icon: History,
  },
];

interface SidebarNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  historyCount: number;
  saveEnabled: boolean;
  language: SupportedLanguage;
}

export function SidebarNav({
  activeTab,
  onChangeTab,
  historyCount,
  saveEnabled,
  language,
}: SidebarNavProps) {
  const t = getStrings(language);
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:gap-4">
        <div className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/90 p-3 shadow-xl shadow-black/25">
          <div className="px-2.5 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {t.analysisModules}
          </div>
          <nav role="tablist" aria-label="PhishGuard AI scanner tabs" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onChangeTab(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                    isActive
                      ? "border border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-white shadow-[0_0_20px_rgba(6,182,212,0.12)]"
                      : "border border-transparent text-slate-400 hover:bg-[#121d33] hover:text-slate-100"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isActive
                        ? "border-cyan-500/40 bg-cyan-500/20 text-cyan-300"
                        : "border-[#1d2c47] bg-[#0f1829] text-slate-400 group-hover:text-cyan-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{t.tabs[item.id].label}</span>
                      {item.id === "history" && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            historyCount > 0
                              ? "bg-cyan-500/20 text-cyan-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {historyCount}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">{t.tabs[item.id].description}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Security Tip Card */}
        <div className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/75 p-4 text-xs text-slate-400">
          <div className="mb-2 flex items-center gap-2 font-medium text-slate-200">
            <ShieldAlert className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>{t.zeroTrustTitle}</span>
          </div>
          <p className="leading-relaxed">
            {t.zeroTrustBody}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-[#1d2c47] pt-3 text-[11px]">
            <span className="text-slate-400">{t.deviceStorage}</span>
            <span className={saveEnabled ? "font-mono text-emerald-400" : "font-mono text-slate-400"}>
              {saveEnabled ? t.optedIn : t.disabled}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Horizontal Pill Bar */}
      <nav
        role="tablist"
        aria-label="PhishGuard AI scanner tabs"
        className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onChangeTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.16)]"
                  : "border-[#1d2c47] bg-[#0b1220] text-slate-300 hover:border-slate-600"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.tabs[item.id].label}</span>
              {item.id === "history" && historyCount > 0 && (
                <span className="rounded-full bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  Download,
  History,
  Link2,
  Lock,
  LockOpen,
  MailWarning,
  PhoneCall,
  ScanEye,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { RISK_STYLES } from "@/lib/analyzers/scoring";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { RiskLevel, ScanResult, ScanType } from "@/lib/types";
import { HighlightedText } from "@/components/HighlightedText";
import { ResultPanel } from "@/components/ResultPanel";

interface ScanHistoryTabProps {
  history: ScanResult[];
  saveEnabled: boolean;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
  onToggleSave: (next: boolean) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onExportJson: () => void;
}

const TYPE_META: Record<ScanType, { label: string; icon: typeof Link2 }> = {
  url: { label: "URL", icon: Link2 },
  email: { label: "Email", icon: MailWarning },
  sms: { label: "SMS", icon: MailWarning },
  call: { label: "Call", icon: PhoneCall },
  media: { label: "Media", icon: ScanEye },
};

export function ScanHistoryTab({
  history,
  saveEnabled,
  language = "en",
  safetyToolsEnabled = false,
  onToggleSave,
  onDelete,
  onClearAll,
  onExportJson,
}: ScanHistoryTabProps) {
  const t = getStrings(language);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ScanType>("all");
  const [riskFilter, setRiskFilter] = useState<"all" | RiskLevel>("all");
  const [selected, setSelected] = useState<ScanResult | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (riskFilter !== "all" && item.riskLevel !== riskFilter) return false;
      if (!q) return true;
      return (
        item.targetPreview.toLowerCase().includes(q) ||
        item.verdictTitle.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    });
  }, [history, query, typeFilter, riskFilter]);

  const stats = useMemo(() => {
    const total = history.length;
    const highRisk = history.filter((h) => h.riskLevel === "high").length;
    const avgScore =
      total > 0 ? Math.round(history.reduce((sum, h) => sum + h.riskScore, 0) / total) : 0;
    const counts = new Map<string, number>();
    for (const h of history) {
      counts.set(h.type, (counts.get(h.type) ?? 0) + 1);
    }
    let topType = "—";
    let max = 0;
    counts.forEach((v, k) => {
      if (v > max) {
        max = v;
        topType = TYPE_META[k as ScanType]?.label ?? k.toUpperCase();
      }
    });
    return { total, highRisk, avgScore, topType };
  }, [history]);

  return (
    <div className="space-y-5">
      {/* Header & Storage Controls */}
      <div className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/90 p-5 shadow-xl shadow-black/25 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <History className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{t.historyTab.title}</h2>
              <p className="text-xs text-slate-400">
                {t.historyTab.desc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(!saveEnabled)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                saveEnabled
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  : "border-[#2a3f66] bg-[#10192c] text-slate-200 hover:border-cyan-500/40"
              }`}
            >
              {saveEnabled ? (
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {saveEnabled ? t.historyTab.savingOn : t.historyTab.enableSaving}
            </button>

            <button
              type="button"
              disabled={history.length === 0}
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#243554] bg-[#10192c] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {t.historyTab.exportJson}
            </button>

            {history.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.historyTab.clearAll}
              </button>
            )}

            {confirmClear && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/45 bg-red-950/60 px-2.5 py-1.5 text-xs">
                <span className="text-red-200">Delete all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setSelected(null);
                    setConfirmClear(false);
                  }}
                  className="rounded-lg bg-red-500 px-2 py-0.5 font-semibold text-white hover:bg-red-400 cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg px-2 py-0.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: t.historyTab.savedScans, value: `${stats.total}`, accent: "text-cyan-300" },
            { label: t.historyTab.highRiskFound, value: `${stats.highRisk}`, accent: stats.highRisk > 0 ? "text-red-400" : "text-slate-200" },
            { label: t.historyTab.avgScore, value: stats.total > 0 ? `${stats.avgScore}/100` : "—", accent: "text-slate-100" },
            { label: t.historyTab.topCategory, value: stats.topType, accent: "text-slate-100" },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-[#1d2c47] bg-[#080f1d] px-4 py-3">
              <div className="text-[11px] text-slate-400">{kpi.label}</div>
              <div className={`mt-1 font-mono text-xl font-bold ${kpi.accent}`}>{kpi.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters + List */}
      <div className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/90 p-5 shadow-xl shadow-black/25 sm:p-6">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#243554] bg-[#060a13]/70 px-6 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#1d2c47] bg-[#0f1829] text-slate-400">
              {saveEnabled ? <History className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <h3 className="text-sm font-semibold text-slate-200">
              {saveEnabled ? t.historyTab.emptyTitleOn : t.historyTab.emptyTitleOff}
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              {saveEnabled
                ? t.historyTab.emptyDescOn
                : t.historyTab.emptyDescOff}
            </p>
            {!saveEnabled && (
              <button
                type="button"
                onClick={() => onToggleSave(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
              >
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {t.historyTab.optInBtn}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Search & Filter Row */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 md:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.historyTab.searchPlaceholder}
                  className="w-full rounded-xl border border-[#243554] bg-[#060a13] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by scan type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as "all" | ScanType)}
                  className="rounded-xl border border-[#243554] bg-[#060a13] px-3 py-2 text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
                >
                  <option value="all">All Types</option>
                  <option value="url">URL</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="call">Call</option>
                  <option value="media">Image &amp; Video</option>
                </select>

                <select
                  aria-label="Filter by risk level"
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value as "all" | RiskLevel)}
                  className="rounded-xl border border-[#243554] bg-[#060a13] px-3 py-2 text-xs text-slate-200 focus:border-cyan-500/60 focus:outline-none"
                >
                  <option value="all">All Risk Levels</option>
                  <option value="high">High Risk</option>
                  <option value="suspicious">Suspicious</option>
                  <option value="low">Low Risk</option>
                  <option value="safe">Safe</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[#1d2c47] bg-[#060a13] py-8 text-center text-xs text-slate-400">
                No saved scans match the active search or filters.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filtered.map((item) => {
                  const meta = TYPE_META[item.type];
                  const Icon = meta.icon;
                  const st = RISK_STYLES[item.riskLevel];
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className="group flex cursor-pointer flex-col gap-3 rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4 transition-all hover:border-cyan-500/40 hover:bg-[#0d172b] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1d2c47] bg-[#0f1a2e] text-cyan-300">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-[#10192c] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                              {meta.label}
                            </span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}>
                              {st.label} ({item.riskScore})
                            </span>
                            {item.isSample && (
                              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[9px] uppercase text-cyan-300">
                                Sample
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate font-mono text-xs text-slate-200">
                            {item.targetPreview}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {item.verdictTitle} • <span className="text-slate-500">{item.id} • {new Date(item.timestamp).toLocaleString()}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 shrink-0">
                        <span className="text-[11px] font-medium text-cyan-400 opacity-80 group-hover:opacity-100">
                          View details
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(item.id);
                            if (selected?.id === item.id) setSelected(null);
                          }}
                          className="rounded-lg border border-transparent p-1.5 text-slate-500 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                          aria-label={`Delete scan ${item.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Saved scan report details"
        >
          <div
            className="relative w-full max-w-4xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between rounded-xl border border-[#1d2c47] bg-[#0b1220] px-4 py-2.5">
              <span className="font-mono text-xs text-slate-300">
                Saved Scan Report — {selected.id}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <ResultPanel result={selected} wasSaved={true} language={language} safetyToolsEnabled={safetyToolsEnabled}>
              {selected.highlightedSegments && (
                <HighlightedText
                  segments={selected.highlightedSegments}
                  title="Saved Highlighted Excerpt"
                />
              )}
            </ResultPanel>
          </div>
        </div>
      )}
    </div>
  );
}

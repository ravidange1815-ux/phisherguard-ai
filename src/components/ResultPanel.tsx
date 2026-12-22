"use client";

import { ReactNode } from "react";
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from "lucide-react";
import { RISK_STYLES, SEVERITY_STYLES } from "@/lib/analyzers/scoring";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { ScanResult } from "@/lib/types";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { RiskGauge } from "./RiskGauge";
import { SafetyActionTools } from "./SafetyActionTools";

interface ResultPanelProps {
  result: ScanResult;
  wasSaved: boolean | null;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
  children?: ReactNode;
}

export function ResultPanel({
  result,
  wasSaved,
  language = "en",
  safetyToolsEnabled = false,
  children,
}: ResultPanelProps) {
  const t = getStrings(language);
  const style = RISK_STYLES[result.riskLevel];
  const VerdictIcon =
    result.riskLevel === "high"
      ? ShieldX
      : result.riskLevel === "suspicious"
        ? ShieldAlert
        : result.riskLevel === "low"
          ? AlertTriangle
          : ShieldCheck;

  return (
    <div className="animate-fade-in space-y-5 rounded-2xl border border-[#1d2c47] bg-[#0b1220]/95 p-5 shadow-2xl shadow-black/35 sm:p-6">
      {/* Top Verdict Summary */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
        <RiskGauge
          score={result.riskScore}
          level={result.riskLevel}
          confidence={result.confidence}
        />

        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style.badge}`}>
                <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {result.verdictTitle}
              </span>
              {result.analysisSource === "gemini-ai" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-medium text-indigo-200">
                  <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
                  Gemini AI{result.modelName ? ` · ${result.modelName}` : ""}
                </span>
              ) : (
                <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                  Local Heuristics
                </span>
              )}
              {result.isSample && (
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-300">
                  Sample Scam Demo
                </span>
              )}
              <span className="font-mono text-[11px] text-slate-400">{result.id}</span>
            </div>

            <p className="text-sm leading-relaxed text-slate-200">{result.summary}</p>

            {result.metadata && result.metadata.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1 xl:grid-cols-4">
                {result.metadata.map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border px-2.5 py-2 ${
                      item.alert
                        ? "border-red-500/30 bg-red-500/10"
                        : "border-[#1d2c47] bg-[#080f1d]"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {item.label}
                    </div>
                    <div
                      className={`mt-0.5 truncate font-mono text-xs font-medium ${
                        item.alert ? "text-red-300" : "text-slate-200"
                      }`}
                      title={item.value}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1d2c47] pt-3 text-[11px]">
            <span className="font-mono text-slate-400">
              Scanned {new Date(result.timestamp).toLocaleString()}
            </span>
            {wasSaved === true ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t.result.savedLocally}
              </span>
            ) : wasSaved === false ? (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                {t.result.notSaved}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Custom Tab-Specific Visualizations */}
      {children}

      {/* Findings Breakdown */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {t.result.indicators} ({result.findings.length})
        </h3>
        <div className="grid gap-2.5 md:grid-cols-2">
          {result.findings.map((finding) => (
            <div
              key={finding.id}
              className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-3.5"
            >
              <div className="mb-1.5 flex items-start justify-between gap-2">
                <div className="text-sm font-medium text-slate-100">{finding.title}</div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    SEVERITY_STYLES[finding.severity]
                  }`}
                >
                  {finding.severity}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{finding.detail}</p>
              {finding.matchedText && (
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">
                    Match:
                  </span>
                  <code className="truncate rounded border border-[#1d2c47] bg-[#060a13] px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
                    {finding.matchedText}
                  </code>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
          {t.result.recommendations}
        </h3>
        <ul className="space-y-2">
          {result.recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {safetyToolsEnabled && (
        <SafetyActionTools result={result} language={language} />
      )}

      <DisclaimerBanner compact language={language} />
    </div>
  );
}

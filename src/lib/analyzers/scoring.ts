import { FindingSeverity, RiskLevel } from "../types";

export function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 75) return "high";
  if (score >= 50) return "suspicious";
  if (score >= 25) return "low";
  return "safe";
}

export function getVerdictLabel(level: RiskLevel): string {
  switch (level) {
    case "high":
      return "High Risk — Likely Scam";
    case "suspicious":
      return "Suspicious — Proceed With Caution";
    case "low":
      return "Low Risk — Minor Signals";
    case "safe":
      return "No Major Threats Detected";
  }
}

export function estimateConfidence(findingCount: number, inputLength: number): number {
  const signalBoost = Math.min(28, findingCount * 5);
  const lengthBoost = Math.min(14, Math.floor(inputLength / 45));
  return Math.max(58, Math.min(96, 56 + signalBoost + lengthBoost));
}

export function createScanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `PG-${prefix.toUpperCase()}-${stamp}${rand}`;
}

export const RISK_STYLES: Record<
  RiskLevel,
  {
    text: string;
    bg: string;
    border: string;
    stroke: string;
    badge: string;
    bar: string;
    label: string;
  }
> = {
  safe: {
    text: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    stroke: "#10b981",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    bar: "bg-emerald-500",
    label: "Safe",
  },
  low: {
    text: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    stroke: "#eab308",
    badge: "bg-amber-500/15 text-amber-200 border-amber-500/30",
    bar: "bg-amber-400",
    label: "Low Risk",
  },
  suspicious: {
    text: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    stroke: "#f97316",
    badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    bar: "bg-orange-500",
    label: "Suspicious",
  },
  high: {
    text: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/35",
    stroke: "#ef4444",
    badge: "bg-red-500/15 text-red-300 border-red-500/35",
    bar: "bg-red-500",
    label: "High Risk",
  },
};

export const SEVERITY_STYLES: Record<FindingSeverity, string> = {
  info: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  low: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  medium: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  high: "bg-red-500/15 text-red-300 border-red-500/35",
  critical: "bg-rose-600/20 text-rose-200 border-rose-500/50",
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

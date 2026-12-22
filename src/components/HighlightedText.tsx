"use client";

import { HighlightSegment } from "@/lib/types";

interface HighlightedTextProps {
  segments: HighlightSegment[];
  title?: string;
}

function getHighlightClasses(severity?: HighlightSegment["severity"]) {
  switch (severity) {
    case "critical":
      return "bg-rose-500/25 text-rose-200 border-b border-rose-400";
    case "high":
      return "bg-red-500/20 text-red-200 border-b border-red-400/80";
    case "medium":
      return "bg-orange-500/20 text-orange-200 border-b border-orange-400/80";
    default:
      return "bg-amber-500/20 text-amber-100 border-b border-amber-400/70";
  }
}

export function HighlightedText({ segments, title = "Flagged Phrase Highlights" }: HighlightedTextProps) {
  const flaggedCount = segments.filter((s) => s.flagged).length;

  return (
    <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {title}
        </h4>
        <span className="rounded-full border border-[#1d2c47] bg-[#10192c] px-2 py-0.5 font-mono text-[10px] text-slate-400">
          {flaggedCount} {flaggedCount === 1 ? "phrase" : "phrases"} flagged
        </span>
      </div>
      <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#152238] bg-[#060a13] p-3.5 font-mono text-xs leading-relaxed text-slate-300">
        {segments.map((seg, idx) =>
          seg.flagged ? (
            <mark
              key={idx}
              title={seg.label || "Flagged risk phrase"}
              className={`rounded px-1 py-0.5 font-medium ${getHighlightClasses(seg.severity)}`}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          )
        )}
      </div>
    </div>
  );
}

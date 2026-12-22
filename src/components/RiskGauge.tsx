"use client";

import { RISK_STYLES } from "@/lib/analyzers/scoring";
import { RiskLevel } from "@/lib/types";

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  confidence: number;
}

export function RiskGauge({ score, level, confidence }: RiskGaugeProps) {
  const style = RISK_STYLES[level];
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1d2c47] bg-[#080f1d] p-4 min-w-[168px]">
      <div className="relative h-32 w-32">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#1a2740"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={style.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
            style={{
              filter: `drop-shadow(0 0 8px ${style.stroke}66)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-3xl font-bold tracking-tight ${style.text}`}>
            {clamped}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Risk / 100
          </span>
        </div>
      </div>

      <span className={`mt-2 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
        {style.label}
      </span>
      <span className="mt-1.5 font-mono text-[10px] text-slate-400">
        Est. confidence: {confidence}%
      </span>
    </div>
  );
}

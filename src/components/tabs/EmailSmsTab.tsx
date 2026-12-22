"use client";

import { useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  FlaskConical,
  Loader2,
  Mail,
  MailWarning,
  MessageSquareWarning,
  RotateCcw,
  SearchCheck,
} from "lucide-react";
import { analyzeMessage } from "@/lib/analyzers/messageAnalyzer";
import { enrichWithGemini } from "@/lib/api/analyzeClient";
import { RISK_STYLES } from "@/lib/analyzers/scoring";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { SAMPLE_EMAIL, SAMPLE_SMS } from "@/lib/samples";
import { ScanResult } from "@/lib/types";
import { HighlightedText } from "@/components/HighlightedText";
import { ResultPanel } from "@/components/ResultPanel";

interface EmailSmsTabProps {
  onScanComplete: (result: ScanResult) => boolean;
  onNotify: (msg: string) => void;
  onInspectUrl: (url: string) => void;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
}

export function EmailSmsTab({
  onScanComplete,
  onNotify,
  onInspectUrl,
  language = "en",
  safetyToolsEnabled = false,
}: EmailSmsTabProps) {
  const t = getStrings(language);
  const [mode, setMode] = useState<"email" | "sms">("email");
  const [sender, setSender] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [wasSaved, setWasSaved] = useState<boolean | null>(null);

  const handleLoadSample = () => {
    const sample = mode === "email" ? SAMPLE_EMAIL : SAMPLE_SMS;
    setSender(sample.sender);
    setSubject(sample.subject);
    setBody(sample.body);
    setIsSample(true);
    setError("");
    onNotify(`Sample ${mode === "email" ? "phishing email" : "smishing SMS"} loaded.`);
  };

  const handleModeSwitch = (nextMode: "email" | "sms") => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSender("");
    setSubject("");
    setBody("");
    setIsSample(false);
    setError("");
    setResult(null);
    setWasSaved(null);
  };

  const handleClear = () => {
    setSender("");
    setSubject("");
    setBody("");
    setIsSample(false);
    setError("");
    setResult(null);
    setWasSaved(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() && !subject.trim()) {
      setError(`Paste an ${mode === "email" ? "email" : "SMS"} message to analyze, or click 'Load Sample Scam'.`);
      return;
    }
    setError("");
    setIsScanning(true);

    const baseResult = analyzeMessage({ mode, sender, subject, body, isSample });
    const prompt = [
      `Analyze this ${mode.toUpperCase()} message for phishing, smishing, brand spoofing, urgency, credential/OTP harvesting, and malicious links:`,
      sender ? `Sender: ${sender}` : "",
      subject ? `Subject: ${subject}` : "",
      `Body:\n${body}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const { result: finalResult } = await enrichWithGemini({
      type: mode,
      language,
      prompt,
      baseResult,
    });

    setResult(finalResult);
    setWasSaved(onScanComplete(finalResult));
    setIsScanning(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#1d2c47] bg-[#0b1220]/90 p-5 shadow-xl shadow-black/25 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <MailWarning className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{t.emailSmsTab.title}</h2>
              <p className="text-xs text-slate-400">
                {t.emailSmsTab.desc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20 cursor-pointer"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {t.loadSampleScam}
          </button>
        </div>

        {/* Mode toggle */}
        <div className="mb-4 inline-flex rounded-xl border border-[#1d2c47] bg-[#060a13] p-1">
          <button
            type="button"
            onClick={() => handleModeSwitch("email")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              mode === "email"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/35"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {t.emailSmsTab.emailMode}
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("sms")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              mode === "sms"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/35"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
            {t.emailSmsTab.smsMode}
          </button>
        </div>

        <form onSubmit={handleScan} className="space-y-3.5">
          <div className={`grid gap-3 ${mode === "email" ? "sm:grid-cols-2" : "grid-cols-1"}`}>
            <div>
              <label htmlFor="msg-sender" className="mb-1.5 block text-xs font-medium text-slate-300">
                {mode === "email" ? t.emailSmsTab.senderEmailLabel : t.emailSmsTab.senderSmsLabel}
              </label>
              <input
                id="msg-sender"
                type="text"
                value={sender}
                onChange={(e) => {
                  setSender(e.target.value);
                  setIsSample(false);
                }}
                placeholder={
                  mode === "email" ? "security@example.com" : "USPS-ALERT or +1-555-0199"
                }
                className="w-full rounded-xl border border-[#243554] bg-[#060a13] px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
              />
            </div>

            {mode === "email" && (
              <div>
                <label htmlFor="msg-subject" className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.emailSmsTab.subjectLabel}
                </label>
                <input
                  id="msg-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setIsSample(false);
                  }}
                  placeholder={t.emailSmsTab.subjectPlaceholder}
                  className="w-full rounded-xl border border-[#243554] bg-[#060a13] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="msg-body" className="mb-1.5 block text-xs font-medium text-slate-300">
              {mode === "email" ? t.emailSmsTab.bodyEmailLabel : t.emailSmsTab.bodySmsLabel}
            </label>
            <textarea
              id="msg-body"
              rows={6}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setIsSample(false);
                if (error) setError("");
              }}
              placeholder={
                mode === "email"
                  ? t.emailSmsTab.bodyEmailPlaceholder
                  : t.emailSmsTab.bodySmsPlaceholder
              }
              className="w-full rounded-xl border border-[#243554] bg-[#060a13] p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
            />
            {error && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-red-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={isScanning}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {t.emailSmsTab.analyzingBtn}
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  {mode === "email" ? t.emailSmsTab.analyzeEmailBtn : t.emailSmsTab.analyzeSmsBtn}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#243554] bg-[#10192c] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.clear}
            </button>
          </div>

          {isScanning && (
            <div className="overflow-hidden rounded-full bg-[#132038] h-1.5">
              <div className="animate-scan-bar h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            </div>
          )}
        </form>
      </div>

      {result && (
        <ResultPanel result={result} wasSaved={wasSaved} language={language} safetyToolsEnabled={safetyToolsEnabled}>
          <div className="grid gap-4 lg:grid-cols-2">
            {result.highlightedSegments && (
              <HighlightedText
                segments={result.highlightedSegments}
                title="Highlighted Message Body"
              />
            )}

            <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Extracted Embedded URLs
                </h4>
                <span className="rounded-full border border-[#1d2c47] bg-[#10192c] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                  {result.extractedUrls?.length ?? 0} found
                </span>
              </div>

              {result.extractedUrls && result.extractedUrls.length > 0 ? (
                <div className="space-y-2.5">
                  {result.extractedUrls.map((u) => {
                    const st = RISK_STYLES[u.riskLevel];
                    return (
                      <div
                        key={u.url}
                        className="rounded-lg border border-[#152238] bg-[#060a13] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <code className="break-all font-mono text-[11px] text-slate-200">
                            {u.url}
                          </code>
                          <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${st.badge}`}>
                            {u.riskScore}/100
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-400">{u.reason}</span>
                          <button
                            type="button"
                            onClick={() => onInspectUrl(u.url)}
                            className="inline-flex shrink-0 items-center gap-1 text-cyan-400 hover:text-cyan-300 cursor-pointer"
                          >
                            Scan URL
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[#1d2c47] bg-[#060a13]/70 px-4 py-8 text-center text-xs text-slate-500">
                  No HTTP/HTTPS links were detected inside this message.
                </div>
              )}
            </div>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}

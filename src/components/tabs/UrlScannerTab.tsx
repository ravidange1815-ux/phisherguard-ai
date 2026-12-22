"use client";

import { useState } from "react";
import { AlertCircle, FlaskConical, Globe, Link2, Loader2, RotateCcw, SearchCheck } from "lucide-react";
import { analyzeUrl, isValidUrlInput } from "@/lib/analyzers/urlAnalyzer";
import { enrichWithGemini } from "@/lib/api/analyzeClient";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { SAMPLE_URL } from "@/lib/samples";
import { ScanResult } from "@/lib/types";
import { ResultPanel } from "@/components/ResultPanel";

interface UrlScannerTabProps {
  onScanComplete: (result: ScanResult) => boolean;
  onNotify: (msg: string) => void;
  initialUrl?: string;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
}

export function UrlScannerTab({
  onScanComplete,
  onNotify,
  initialUrl = "",
  language = "en",
  safetyToolsEnabled = false,
}: UrlScannerTabProps) {
  const t = getStrings(language);
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [wasSaved, setWasSaved] = useState<boolean | null>(null);

  const handleLoadSample = () => {
    setUrlInput(SAMPLE_URL);
    setIsSample(true);
    setError("");
    onNotify("Sample phishing URL loaded. Click 'Scan URL' to inspect it.");
  };

  const handleClear = () => {
    setUrlInput("");
    setIsSample(false);
    setError("");
    setResult(null);
    setWasSaved(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setError("Please enter a URL to scan, or click 'Load Sample Scam'.");
      return;
    }
    if (!isValidUrlInput(urlInput)) {
      setError("Enter a valid domain or URL (e.g., https://example.com/login).");
      return;
    }
    setError("");
    setIsScanning(true);

    const target = urlInput.trim();
    const sampleFlag = isSample && target === SAMPLE_URL;
    const baseResult = analyzeUrl(target, { isSample: sampleFlag });

    const { result: finalResult } = await enrichWithGemini({
      type: "url",
      language,
      prompt: `Analyze this URL for phishing, typosquatting, homoglyphs, redirects, and malicious indicators:\nURL: ${target}\n\nLocal structural signals:\n${baseResult.findings.map((f) => `- [${f.severity}] ${f.title}: ${f.detail}`).join("\n")}`,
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
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{t.urlTab.title}</h2>
              <p className="text-xs text-slate-400">
                {t.urlTab.desc}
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

        <form onSubmit={handleScan} className="space-y-3">
          <div>
            <label htmlFor="url-scanner-input" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.urlTab.label}
            </label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="url-scanner-input"
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setIsSample(false);
                  if (error) setError("");
                }}
                placeholder={t.urlTab.placeholder}
                className="w-full rounded-xl border border-[#243554] bg-[#060a13] py-3 pl-10 pr-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
                spellCheck={false}
              />
            </div>
            {error && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-red-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={isScanning}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {t.urlTab.scanningBtn}
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  {t.urlTab.scanBtn}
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
            <div className="mt-2 overflow-hidden rounded-full bg-[#132038] h-1.5">
              <div className="animate-scan-bar h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            </div>
          )}
        </form>
      </div>

      {result && (
        <ResultPanel result={result} wasSaved={wasSaved} language={language} safetyToolsEnabled={safetyToolsEnabled}>
          {result.urlAnatomy && (
            <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
                URL Anatomy Breakdown
              </h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: "Protocol", value: result.urlAnatomy.protocol, warn: !result.urlAnatomy.isHttps },
                  { label: "Subdomain(s)", value: result.urlAnatomy.subdomains, warn: result.urlAnatomy.subdomains.includes(".") },
                  { label: "Registered Name", value: result.urlAnatomy.domain, warn: result.riskScore >= 50 },
                  { label: "Top-Level Domain", value: result.urlAnatomy.tld, warn: result.findings.some((f) => f.id === "url-tld") },
                  { label: "Path", value: result.urlAnatomy.path, warn: false },
                  { label: "Query String", value: result.urlAnatomy.query, warn: result.findings.some((f) => f.id === "url-redirect") },
                ].map((part) => (
                  <div
                    key={part.label}
                    className={`rounded-lg border px-3 py-2 ${
                      part.warn
                        ? "border-orange-500/35 bg-orange-500/10"
                        : "border-[#152238] bg-[#060a13]"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">
                      {part.label}
                    </div>
                    <div
                      className={`mt-0.5 truncate font-mono text-xs ${
                        part.warn ? "text-orange-200" : "text-slate-200"
                      }`}
                      title={part.value}
                    >
                      {part.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ResultPanel>
      )}
    </div>
  );
}

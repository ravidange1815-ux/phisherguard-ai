"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Shield } from "lucide-react";
import { useScanHistory } from "@/hooks/useScanHistory";
import { SupportedLanguage } from "@/lib/i18n";
import { ScanResult, TabId } from "@/lib/types";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { Header } from "./Header";
import { PrivacyBar } from "./PrivacyBar";
import { SidebarNav } from "./SidebarNav";
import { CallAudioTab } from "./tabs/CallAudioTab";
import { EmailSmsTab } from "./tabs/EmailSmsTab";
import { ImageVideoTab } from "./tabs/ImageVideoTab";
import { ScanHistoryTab } from "./tabs/ScanHistoryTab";
import { UrlScannerTab } from "./tabs/UrlScannerTab";

export function PhishGuardDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("url");
  const [prefilledUrl, setPrefilledUrl] = useState<string>("");
  const [urlTabKey, setUrlTabKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<"checking" | "connected" | "offline">("checking");
  const [aiModel, setAiModel] = useState<string | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [safetyToolsEnabled, setSafetyToolsEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/analyze")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.aiConfigured) {
          setAiStatus("connected");
          setAiModel(data.model || null);
        } else {
          setAiStatus("offline");
        }
      })
      .catch(() => {
        if (active) setAiStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const {
    saveEnabled,
    history,
    toggleSaveEnabled,
    addScan,
    deleteScan,
    clearHistory,
    exportHistoryJson,
  } = useScanHistory();

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  }, []);

  const handleScanComplete = useCallback(
    (result: ScanResult): boolean => {
      const saved = addScan(result);
      const engineLabel = result.analysisSource === "gemini-ai" ? "Gemini AI" : "Local heuristics";
      notify(
        saved
          ? `${engineLabel}: ${result.riskScore}/100 — saved locally.`
          : `${engineLabel}: ${result.riskScore}/100 — not saved (history OFF).`
      );
      return saved;
    },
    [addScan, notify]
  );

  const handleInspectExtractedUrl = useCallback(
    (url: string) => {
      setPrefilledUrl(url);
      setUrlTabKey((k) => k + 1);
      setActiveTab("url");
      notify("Loaded extracted link into URL Scanner.");
    },
    [notify]
  );

  const handleToggleSave = useCallback(
    (next: boolean) => {
      toggleSaveEnabled(next);
      notify(
        next
          ? "Local scan history saving enabled on this device."
          : "Local scan history saving turned OFF."
      );
    },
    [toggleSaveEnabled, notify]
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        saveEnabled={saveEnabled}
        aiStatus={aiStatus}
        aiModel={aiModel}
        language={language}
        onChangeLanguage={setLanguage}
        onJumpToHistory={() => setActiveTab("history")}
      />

      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        {/* Privacy Notice + Opt-in Checkbox (OFF by default) */}
        <PrivacyBar
          saveEnabled={saveEnabled}
          onToggle={handleToggleSave}
          safetyToolsEnabled={safetyToolsEnabled}
          onToggleSafetyTools={setSafetyToolsEnabled}
          historyCount={history.length}
          aiConnected={aiStatus === "connected"}
          language={language}
        />

        {/* Workspace Grid */}
        <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start">
          <SidebarNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            historyCount={history.length}
            saveEnabled={saveEnabled}
            language={language}
          />

          <section
            role="tabpanel"
            aria-live="polite"
            className="min-w-0 flex-1 space-y-5"
          >
            {activeTab === "url" && (
              <UrlScannerTab
                key={urlTabKey}
                initialUrl={prefilledUrl}
                language={language}
                safetyToolsEnabled={safetyToolsEnabled}
                onScanComplete={handleScanComplete}
                onNotify={notify}
              />
            )}
            {activeTab === "email-sms" && (
              <EmailSmsTab
                language={language}
                safetyToolsEnabled={safetyToolsEnabled}
                onScanComplete={handleScanComplete}
                onNotify={notify}
                onInspectUrl={handleInspectExtractedUrl}
              />
            )}
            {activeTab === "call" && (
              <CallAudioTab
                language={language}
                safetyToolsEnabled={safetyToolsEnabled}
                onScanComplete={handleScanComplete}
                onNotify={notify}
              />
            )}
            {activeTab === "media" && (
              <ImageVideoTab
                language={language}
                safetyToolsEnabled={safetyToolsEnabled}
                onScanComplete={handleScanComplete}
                onNotify={notify}
              />
            )}
            {activeTab === "history" && (
              <ScanHistoryTab
                history={history}
                saveEnabled={saveEnabled}
                language={language}
                safetyToolsEnabled={safetyToolsEnabled}
                onToggleSave={handleToggleSave}
                onDelete={deleteScan}
                onClearAll={clearHistory}
                onExportJson={exportHistoryJson}
              />
            )}

            <DisclaimerBanner language={language} />
          </section>
        </div>
      </main>

      <footer className="mt-8 border-t border-[#1d2c47]/70 bg-[#050810]/80">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11px] text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-cyan-500/70" aria-hidden="true" />
            <span>PhishGuard AI — Privacy-First Cybersecurity Preview</span>
          </div>
          <span>All results are AI-assisted heuristic estimates, not guaranteed security verdicts.</span>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="animate-fade-in fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-[#0b1528]/95 px-4 py-2.5 text-xs font-medium text-cyan-100 shadow-2xl shadow-black/50 backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

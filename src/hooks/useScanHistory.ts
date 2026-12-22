"use client";

import { useCallback, useEffect, useState } from "react";
import { ScanResult } from "@/lib/types";

const OPT_IN_KEY = "phishguard_history_opt_in";
const HISTORY_KEY = "phishguard_scan_history_v1";
const MAX_HISTORY_ITEMS = 10;

function readStoredHistory(): ScanResult[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useScanHistory() {
  // Privacy-first: OFF by default until the user explicitly checks the box
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const optedIn = window.localStorage.getItem(OPT_IN_KEY) === "true";
      if (optedIn) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSaveEnabled(true);
        setHistory(readStoredHistory());
      } else {
        setSaveEnabled(false);
        setHistory([]);
      }
    } catch {
      setSaveEnabled(false);
      setHistory([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  const toggleSaveEnabled = useCallback((next: boolean) => {
    setSaveEnabled(next);
    try {
      if (next) {
        window.localStorage.setItem(OPT_IN_KEY, "true");
        const existing = readStoredHistory();
        setHistory(existing);
      } else {
        // Remove the opt-in preference when OFF; keep any previously saved records
        // until the user explicitly chooses "Clear All History" (or stop adding new ones).
        window.localStorage.removeItem(OPT_IN_KEY);
      }
    } catch {
      // ignore storage errors (e.g. private browsing restrictions)
    }
  }, []);

  const addScan = useCallback(
    (result: ScanResult): boolean => {
      if (!saveEnabled) return false;
      setHistory((prev) => {
        const updated = [result, ...prev].slice(0, MAX_HISTORY_ITEMS);
        try {
          window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        } catch {
          // ignore quota errors
        }
        return updated;
      });
      return true;
    },
    [saveEnabled]
  );

  const deleteScan = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  }, []);

  const exportHistoryJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `phishguard-ai-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [history]);

  return {
    saveEnabled,
    hydrated,
    history,
    toggleSaveEnabled,
    addScan,
    deleteScan,
    clearHistory,
    exportHistoryJson,
  };
}

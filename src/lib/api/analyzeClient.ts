import { RiskFinding, RiskLevel, ScanResult, ScanType } from "@/lib/types";
import { SupportedLanguage } from "@/lib/i18n";

interface InlineMediaPayload {
  mimeType: string;
  dataBase64: string;
}

interface GeminiAnalysisPayload {
  ok: true;
  model: string;
  analysis: {
    riskScore: number;
    riskLevel: RiskLevel;
    confidence: number;
    verdictTitle: string;
    summary: string;
    findings: RiskFinding[];
    recommendations: string[];
  };
}

const DEFAULT_MAX_CLIENT_INLINE_BYTES = 15 * 1024 * 1024; // 15 MB max inline upload

export async function fileToInlineMedia(
  file: File | null,
  maxBytes: number = DEFAULT_MAX_CLIENT_INLINE_BYTES
): Promise<InlineMediaPayload | null> {
  if (!file) return null;
  if (file.size === 0 || file.size > maxBytes) return null;
  const mime = file.type || "";
  // Skip SVG inline data because Gemini expects raster images or supported audio/video
  if (!mime || mime === "image/svg+xml") return null;
  if (!mime.startsWith("image/") && !mime.startsWith("audio/") && !mime.startsWith("video/")) {
    return null;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      if (commaIdx === -1) {
        resolve(null);
        return;
      }
      resolve({
        mimeType: mime,
        dataBase64: result.slice(commaIdx + 1),
      });
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export async function enrichWithGemini(params: {
  type: ScanType;
  prompt: string;
  baseResult: ScanResult;
  language?: SupportedLanguage;
  inlineMedia?: InlineMediaPayload | null;
}): Promise<{ result: ScanResult; usedAi: boolean; fallbackReason?: string }> {
  const { type, prompt, baseResult, language = "en", inlineMedia } = params;

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        prompt,
        language,
        inlineMedia: inlineMedia ?? null,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      return {
        result: { ...baseResult, analysisSource: "local-heuristic" },
        usedAi: false,
        fallbackReason: errData?.error || `HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as GeminiAnalysisPayload;
    if (!data?.ok || !data.analysis) {
      return {
        result: { ...baseResult, analysisSource: "local-heuristic" },
        usedAi: false,
        fallbackReason: "Unexpected API response",
      };
    }

    const { analysis, model } = data;
    const mergedResult: ScanResult = {
      ...baseResult,
      riskScore: analysis.riskScore,
      riskLevel: analysis.riskLevel,
      confidence: analysis.confidence,
      verdictTitle: analysis.verdictTitle,
      summary: analysis.summary,
      findings: analysis.findings.length > 0 ? analysis.findings : baseResult.findings,
      recommendations:
        analysis.recommendations.length > 0 ? analysis.recommendations : baseResult.recommendations,
      analysisSource: "gemini-ai",
      modelName: model,
      mediaNotice:
        inlineMedia && (type === "call" || type === "media")
          ? `Attached ${type === "call" ? "audio" : "media"} was analyzed securely via server-side Gemini AI (${model}). Raw files are not persisted by PhishGuard AI.`
          : baseResult.mediaNotice,
    };

    return { result: mergedResult, usedAi: true };
  } catch (err) {
    return {
      result: { ...baseResult, analysisSource: "local-heuristic" },
      usedAi: false,
      fallbackReason: err instanceof Error ? err.message : "Network unavailable",
    };
  }
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  FlaskConical,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  ScanEye,
  SearchCheck,
  Upload,
  Video,
  X,
} from "lucide-react";
import { MediaFileMeta, analyzeMedia } from "@/lib/analyzers/mediaAnalyzer";
import { enrichWithGemini, fileToInlineMedia } from "@/lib/api/analyzeClient";
import { formatBytes, formatDuration } from "@/lib/analyzers/scoring";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { SAMPLE_MEDIA, createSampleScamImageDataUrl } from "@/lib/samples";
import { ScanResult } from "@/lib/types";
import { HighlightedText } from "@/components/HighlightedText";
import { ResultPanel } from "@/components/ResultPanel";

interface ImageVideoTabProps {
  onScanComplete: (result: ScanResult) => boolean;
  onNotify: (msg: string) => void;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
}

export function ImageVideoTab({ onScanComplete, onNotify, language = "en", safetyToolsEnabled = false }: ImageVideoTabProps) {
  const t = getStrings(language);
  const [mediaMeta, setMediaMeta] = useState<MediaFileMeta | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isObjectUrl, setIsObjectUrl] = useState(false);
  const [contextText, setContextText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [wasSaved, setWasSaved] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl, isObjectUrl]);

  const clearMedia = () => {
    if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setIsObjectUrl(false);
    setMediaMeta(null);
    setMediaFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const loadMediaFile = (file: File) => {
    const lowerType = file.type.toLowerCase();
    const isImg =
      ["image/jpeg", "image/png", "image/webp"].includes(lowerType) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);
    const isVid =
      ["video/mp4", "video/quicktime"].includes(lowerType) ||
      /\.(mp4|mov)$/i.test(file.name);
    if (!isImg && !isVid) {
      setError("Unsupported format. Upload .jpg, .png, .webp (max 5 MB) or .mp4, .mov (max 15 MB).");
      return;
    }
    if (isImg && file.size > 5 * 1024 * 1024) {
      setError("Image file exceeds the 5 MB maximum size.");
      return;
    }
    if (isVid && file.size > 15 * 1024 * 1024) {
      setError("Video file exceeds the 15 MB maximum size.");
      return;
    }

    if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);
    setIsObjectUrl(true);
    setIsSample(false);
    setError("");

    const base: MediaFileMeta = {
      name: file.name,
      size: file.size,
      type: file.type || (isImg ? "image/*" : "video/*"),
      kind: isImg ? "image" : "video",
    };
    setMediaMeta(base);
    setMediaFile(file);

    if (isImg) {
      const img = new window.Image();
      img.src = nextUrl;
      img.onload = () => {
        setMediaMeta((prev) =>
          prev && prev.name === file.name
            ? { ...prev, width: img.naturalWidth, height: img.naturalHeight }
            : prev
        );
      };
    } else {
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.src = nextUrl;
      vid.onloadedmetadata = () => {
        setMediaMeta((prev) =>
          prev && prev.name === file.name
            ? {
                ...prev,
                width: vid.videoWidth,
                height: vid.videoHeight,
                durationSec: vid.duration,
              }
            : prev
        );
      };
    }
  };

  const handleLoadSample = () => {
    if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(createSampleScamImageDataUrl());
    setIsObjectUrl(false);
    setMediaMeta({
      name: SAMPLE_MEDIA.name,
      size: SAMPLE_MEDIA.size,
      type: SAMPLE_MEDIA.type,
      kind: "image",
      width: SAMPLE_MEDIA.width,
      height: SAMPLE_MEDIA.height,
    });
    setContextText(SAMPLE_MEDIA.caption);
    setIsSample(true);
    setMediaFile(null);
    setError("");
    onNotify("Sample QR phishing screenshot loaded.");
  };

  const handleClear = () => {
    clearMedia();
    setContextText("");
    setIsSample(false);
    setError("");
    setResult(null);
    setWasSaved(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaMeta) {
      setError("Upload an image or video to inspect, or click 'Load Sample Scam'.");
      return;
    }
    setError("");
    setIsScanning(true);

    const baseResult = analyzeMedia({ media: mediaMeta, contextText, isSample });
    const maxBytes = mediaMeta.kind === "video" ? 15 * 1024 * 1024 : 5 * 1024 * 1024;
    const inlineMedia = await fileToInlineMedia(mediaFile, maxBytes);
    const prompt = [
      `Analyze this ${mediaMeta.kind} submission for edited UPI/bank payment screenshots, forged government or legal notices, scam QR codes ("quishing"), brand impersonation, crypto giveaway scams, and deepfake artifacts such as unnatural facial movements or lip-sync mismatches.`,
      `Filename: ${mediaMeta.name}`,
      `MIME/Format: ${mediaMeta.type}`,
      mediaMeta.width && mediaMeta.height ? `Dimensions: ${mediaMeta.width}x${mediaMeta.height}px` : "",
      contextText.trim() ? `Visible text / caption / context:\n${contextText}` : "No caption text provided.",
    ]
      .filter(Boolean)
      .join("\n");

    const { result: finalResult } = await enrichWithGemini({
      type: "media",
      language,
      prompt,
      baseResult,
      inlineMedia,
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
              <ScanEye className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{t.mediaTab.title}</h2>
              <p className="text-xs text-slate-400">
                {t.mediaTab.desc}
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

        <form onSubmit={handleScan} className="space-y-4">
          {!mediaMeta ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) loadMediaFile(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center transition-colors ${
                isDragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-[#2a3f66] bg-[#060a13] hover:border-cyan-500/50 hover:bg-[#091224]"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1d2c47] bg-[#0f1829] text-cyan-300">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="text-sm text-slate-200">
                {t.mediaTab.dropHint}
              </div>
              <div className="text-[11px] text-slate-500">
                {t.mediaTab.dropSub}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadMediaFile(file);
                }}
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-cyan-500/30 bg-[#060a13]">
              <div className="flex items-center justify-between border-b border-[#1d2c47] bg-[#081224] px-3.5 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  {mediaMeta.kind === "image" ? (
                    <ImageIcon className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                  ) : (
                    <Video className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                  )}
                  <span className="truncate font-mono text-xs text-slate-100">{mediaMeta.name}</span>
                  <span className="hidden rounded bg-[#10192c] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                    {formatBytes(mediaMeta.size)}
                    {mediaMeta.width && mediaMeta.height ? ` • ${mediaMeta.width}×${mediaMeta.height}` : ""}
                    {mediaMeta.durationSec ? ` • ${formatDuration(mediaMeta.durationSec)}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={clearMedia}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Remove media file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex max-h-80 items-center justify-center bg-[#04070e] p-4">
                {previewUrl && mediaMeta.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt={mediaMeta.name}
                    className="max-h-72 rounded-lg border border-[#1d2c47] object-contain shadow-lg"
                  />
                ) : previewUrl ? (
                  <video
                    controls
                    src={previewUrl}
                    className="max-h-72 rounded-lg border border-[#1d2c47]"
                  />
                ) : null}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="media-context" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.mediaTab.contextLabel}
            </label>
            <textarea
              id="media-context"
              rows={3}
              value={contextText}
              onChange={(e) => {
                setContextText(e.target.value);
                setIsSample(false);
              }}
              placeholder={t.mediaTab.contextPlaceholder}
              className="w-full rounded-xl border border-[#243554] bg-[#060a13] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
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
                  {t.mediaTab.analyzingBtn}
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  {t.mediaTab.analyzeBtn}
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
          {result.mediaNotice && (
            <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 px-3.5 py-2.5 text-xs text-sky-200/90">
              {result.mediaNotice}
            </div>
          )}
          {result.highlightedSegments && (
            <HighlightedText
              segments={result.highlightedSegments}
              title="Caption / Visible Text Highlights"
            />
          )}
        </ResultPanel>
      )}
    </div>
  );
}

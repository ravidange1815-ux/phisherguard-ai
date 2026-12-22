"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AudioLines,
  FlaskConical,
  Loader2,
  PhoneCall,
  RotateCcw,
  SearchCheck,
  Upload,
  X,
} from "lucide-react";
import { AudioFileMeta, analyzeCall } from "@/lib/analyzers/callAnalyzer";
import { enrichWithGemini, fileToInlineMedia } from "@/lib/api/analyzeClient";
import { formatBytes, formatDuration } from "@/lib/analyzers/scoring";
import { SupportedLanguage, getStrings } from "@/lib/i18n";
import { SAMPLE_CALL } from "@/lib/samples";
import { ScanResult, TacticMetric } from "@/lib/types";
import { HighlightedText } from "@/components/HighlightedText";
import { ResultPanel } from "@/components/ResultPanel";

interface CallAudioTabProps {
  onScanComplete: (result: ScanResult) => boolean;
  onNotify: (msg: string) => void;
  language?: SupportedLanguage;
  safetyToolsEnabled?: boolean;
}

const TACTIC_BAR_COLORS: Record<TacticMetric["color"], string> = {
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-400",
  cyan: "bg-cyan-400",
  purple: "bg-purple-500",
};

export function CallAudioTab({ onScanComplete, onNotify, language = "en", safetyToolsEnabled = false }: CallAudioTabProps) {
  const t = getStrings(language);
  const [callerId, setCallerId] = useState("");
  const [transcript, setTranscript] = useState("");
  const [audioMeta, setAudioMeta] = useState<AudioFileMeta | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [wasSaved, setWasSaved] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const loadAudioFile = (file: File) => {
    const isMp3OrWav =
      ["audio/mpeg", "audio/mp3", "audio/wav", "audio/wave", "audio/x-wav"].includes(
        file.type.toLowerCase()
      ) || /\.(mp3|wav)$/i.test(file.name);
    if (!isMp3OrWav) {
      setError("Unsupported audio format. Please upload an .mp3 or .wav file (max 10 MB).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Audio file exceeds the 10 MB maximum size.");
      return;
    }
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const nextUrl = URL.createObjectURL(file);
    setAudioUrl(nextUrl);
    setError("");

    const baseMeta: AudioFileMeta = {
      name: file.name,
      size: file.size,
      type: file.type || "audio/*",
    };
    setAudioMeta(baseMeta);
    setAudioFile(file);

    const probe = document.createElement("audio");
    probe.preload = "metadata";
    probe.src = nextUrl;
    probe.onloadedmetadata = () => {
      setAudioMeta((prev) =>
        prev && prev.name === file.name ? { ...prev, durationSec: probe.duration } : prev
      );
    };
  };

  const removeAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioMeta(null);
    setAudioFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleLoadSample = () => {
    setCallerId(SAMPLE_CALL.callerId);
    setTranscript(SAMPLE_CALL.transcript);
    setIsSample(true);
    setError("");
    onNotify("Sample vishing call transcript loaded.");
  };

  const handleClear = () => {
    setCallerId("");
    setTranscript("");
    removeAudio();
    setIsSample(false);
    setError("");
    setResult(null);
    setWasSaved(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim() && !audioMeta) {
      setError("Upload an audio clip or paste a call transcript (or click 'Load Sample Scam').");
      return;
    }
    setError("");
    setIsScanning(true);

    const baseResult = analyzeCall({ callerId, transcript, audioMeta, isSample });
    const inlineMedia = await fileToInlineMedia(audioFile, 10 * 1024 * 1024);
    const prompt = [
      "Analyze this phone call for voice-phishing (vishing) scripts such as fake police, customs, cyber-crime, or court ('digital arrest') calls, authority impersonation, secrecy/isolation pressure, remote-access tool demands, OTP theft, and high-risk payment demands.",
      callerId ? `Caller ID: ${callerId}` : "",
      audioMeta ? `Attached audio metadata: ${audioMeta.name} (${audioMeta.type})` : "",
      transcript.trim()
        ? `Transcript:\n${transcript}`
        : "No transcript was provided. Listen to the attached audio recording carefully and evaluate it for voice-phishing / digital arrest / scam tactics.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const { result: finalResult } = await enrichWithGemini({
      type: "call",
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
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{t.callTab.title}</h2>
              <p className="text-xs text-slate-400">
                {t.callTab.desc}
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
          {/* Audio Dropzone */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.callTab.audioLabel}
            </span>
            {!audioMeta ? (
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
                  if (file) loadAudioFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
                  isDragging
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-[#2a3f66] bg-[#060a13] hover:border-cyan-500/50 hover:bg-[#091224]"
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1d2c47] bg-[#0f1829] text-cyan-300">
                  <Upload className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div className="text-xs text-slate-300">
                  {t.callTab.dropHint}
                </div>
                <div className="text-[11px] text-slate-500">
                  {t.callTab.dropSub}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav,audio/mpeg,audio/wav"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) loadAudioFile(file);
                  }}
                />
              </div>
            ) : (
              <div className="space-y-2.5 rounded-xl border border-cyan-500/30 bg-[#081224] p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AudioLines className="h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium text-slate-100">
                        {audioMeta.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {formatBytes(audioMeta.size)}
                        {audioMeta.durationSec ? ` • ${formatDuration(audioMeta.durationSec)}` : ""}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeAudio}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                    aria-label="Remove audio file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {audioUrl && <audio controls src={audioUrl} className="h-9 w-full" />}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="call-caller-id" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.callTab.callerIdLabel}
            </label>
            <input
              id="call-caller-id"
              type="text"
              value={callerId}
              onChange={(e) => {
                setCallerId(e.target.value);
                setIsSample(false);
              }}
              placeholder={t.callTab.callerIdPlaceholder}
              className="w-full rounded-xl border border-[#243554] bg-[#060a13] px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/25"
            />
          </div>

          <div>
            <label htmlFor="call-transcript" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.callTab.transcriptLabel}
            </label>
            <textarea
              id="call-transcript"
              rows={6}
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                setIsSample(false);
                if (error) setError("");
              }}
              placeholder={t.callTab.transcriptPlaceholder}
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
                  {t.callTab.analyzingBtn}
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  {t.callTab.analyzeBtn}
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
            {result.tacticBreakdown && (
              <div className="rounded-xl border border-[#1d2c47] bg-[#080f1d] p-4">
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Social-Engineering Tactic Profile
                </h4>
                <div className="space-y-3">
                  {result.tacticBreakdown.map((tactic) => (
                    <div key={tactic.label}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-300">{tactic.label}</span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {tactic.hits} {tactic.hits === 1 ? "cue" : "cues"} ({tactic.score}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#132038]">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${TACTIC_BAR_COLORS[tactic.color]}`}
                          style={{ width: `${Math.max(tactic.score, 2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.highlightedSegments && (
              <HighlightedText
                segments={result.highlightedSegments}
                title="Transcript Risk Highlights"
              />
            )}
          </div>
        </ResultPanel>
      )}
    </div>
  );
}

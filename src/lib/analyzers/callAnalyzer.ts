import { FindingSeverity, RiskFinding, ScanResult, TacticMetric } from "../types";
import { buildHighlightedSegments } from "./messageAnalyzer";
import { clampScore, createScanId, estimateConfidence, formatBytes, formatDuration, getRiskLevel, getVerdictLabel } from "./scoring";

interface CallRule {
  id: string;
  title: string;
  detail: string;
  category: string;
  severity: FindingSeverity;
  weight: number;
  regex: RegExp;
  label: string;
  tactic: "impersonation" | "urgency" | "secrecy" | "payment" | "remote";
}

const CALL_RULES: CallRule[] = [
  {
    id: "call-impersonation",
    title: "Authority or Institution Impersonation",
    detail: "Callers claiming to represent banks, government agencies, or tech support commonly use spoofed caller IDs to establish trust.",
    category: "Impersonation",
    severity: "high",
    weight: 22,
    regex: /\b(irs|fbi|social security|fraud department|federal|bank security|tech support|microsoft support|apple support|police department|sheriff|warrant officer|amazon security)\b/gi,
    label: "Impersonation",
    tactic: "impersonation",
  },
  {
    id: "call-secrecy",
    title: "Secrecy & Isolation Pressure",
    detail: "Telling you not to hang up, stay on the line, or keep the call secret from family or bank staff is a classic vishing tactic.",
    category: "Secrecy / Isolation",
    severity: "critical",
    weight: 28,
    regex: /\b(do(n'?t| not) (hang up|tell anyone|speak to (the )?teller|call anyone)|stay on the line|keep this (confidential|between us)|secret investigation|gag order|do not disconnect)\b/gi,
    label: "Secrecy Tactic",
    tactic: "secrecy",
  },
  {
    id: "call-payment",
    title: "High-Risk Payment Demand",
    detail: "Government agencies and legitimate bank fraud teams never instruct you to move money to gift cards, crypto ATMs, or safe accounts.",
    category: "Payment Demand",
    severity: "critical",
    weight: 30,
    regex: /\b(gift cards?|bitcoin atm|crypto atm|wire transfer|safe account|zelle|apple pay cards?|google play cards?|gold bars|cash courier|move your (money|funds))\b/gi,
    label: "Payment Demand",
    tactic: "payment",
  },
  {
    id: "call-remote",
    title: "Remote-Access Tool or OTP Solicitation",
    detail: "Installing remote-control software or reading aloud a 2FA/OTP code gives attackers direct access to your banking or devices.",
    category: "Access / OTP Theft",
    severity: "critical",
    weight: 28,
    regex: /\b(anydesk|teamviewer|ultraviewer|quicksupport|remote access|screen share|read (me )?the (code|otp|6[- ]digit)|six[- ]digit code|verification code|social security number|ssn)\b/gi,
    label: "Remote/OTP Theft",
    tactic: "remote",
  },
  {
    id: "call-urgency",
    title: "Legal Threat or Countdown Urgency",
    detail: "Threatening arrest, frozen accounts, or immediate penalties tries to force impulsive compliance.",
    category: "Urgency",
    severity: "high",
    weight: 18,
    regex: /\b(arrest|warrant|immediately|right now|within \d+ minutes|account (is )?(compromised|frozen|blocked)|law enforcement|prosecuted|fine)\b/gi,
    label: "Urgency / Threat",
    tactic: "urgency",
  },
];

export interface AudioFileMeta {
  name: string;
  size: number;
  type: string;
  durationSec?: number;
}

export function analyzeCall(input: {
  callerId: string;
  transcript: string;
  audioMeta?: AudioFileMeta | null;
  isSample?: boolean;
}): ScanResult {
  const { callerId, transcript, audioMeta, isSample } = input;
  const trimmedTranscript = transcript.trim();
  const findings: RiskFinding[] = [];
  let score = 0;

  const tacticCounts = {
    impersonation: 0,
    urgency: 0,
    secrecy: 0,
    payment: 0,
    remote: 0,
  };

  if (trimmedTranscript) {
    for (const rule of CALL_RULES) {
      const matches = trimmedTranscript.match(rule.regex);
      if (matches && matches.length > 0) {
        const unique = Array.from(new Set(matches.map((m) => m.trim())));
        tacticCounts[rule.tactic] += unique.length;
        score += rule.weight + Math.min(8, (unique.length - 1) * 4);
        findings.push({
          id: rule.id,
          title: rule.title,
          detail: rule.detail,
          severity: rule.severity,
          category: rule.category,
          matchedText: unique.slice(0, 3).join(" • "),
        });
      }
    }
  }

  // Caller ID heuristic
  const trimmedCaller = callerId.trim();
  if (trimmedCaller) {
    if (/(toll[- ]free|unknown|private|restricted|no caller id)/i.test(trimmedCaller)) {
      score += 8;
      findings.push({
        id: "call-caller-hidden",
        title: "Hidden or Restricted Caller ID",
        detail: "Callers concealing their number are harder to verify. Treat urgent demands from hidden IDs with heightened skepticism.",
        severity: "low",
        category: "Caller Identity",
        matchedText: trimmedCaller,
      });
    } else if (/(1-?800|1-?888|1-?877|1-?866)/.test(trimmedCaller) && score >= 25) {
      findings.push({
        id: "call-caller-spoof",
        title: "Toll-Free Caller ID Can Be Spoofed",
        detail: "Scammers frequently spoof official 1-800/888 support numbers. Hang up and dial the number on your official card or statement.",
        severity: "medium",
        category: "Caller Identity",
        matchedText: trimmedCaller,
      });
    }
  }

  // Audio metadata note
  if (audioMeta) {
    const suspiciousFileName = /(urgent|irs|bank|scam|fraud|recorded|voicemail_alert)/i.test(audioMeta.name);
    if (suspiciousFileName && !trimmedTranscript) {
      score += 12;
    }
    findings.push({
      id: "call-audio-meta",
      title: "Local Audio File Inspected (Metadata Only)",
      detail: `File "${audioMeta.name}" (${formatBytes(audioMeta.size)}${
        audioMeta.durationSec ? `, ${formatDuration(audioMeta.durationSec)}` : ""
      }) was inspected locally in your browser. Speech-to-text transcription requires connecting a server-side ASR API (e.g., Whisper).`,
      severity: "info",
      category: "Audio Analysis",
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: "call-clean",
      title: "No Major Vishing Tactics Detected",
      detail: "The transcript did not match common impersonation, secrecy, remote-access, or gift-card payment patterns.",
      severity: "info",
      category: "Transcript Review",
    });
  }

  const finalScore = clampScore(score);
  const riskLevel = getRiskLevel(finalScore);
  const confidence = trimmedTranscript
    ? estimateConfidence(findings.length, trimmedTranscript.length)
    : 58;

  const tacticBreakdown: TacticMetric[] = [
    { label: "Impersonation", score: Math.min(100, tacticCounts.impersonation * 40), hits: tacticCounts.impersonation, color: "purple" },
    { label: "Urgency / Fear", score: Math.min(100, tacticCounts.urgency * 35), hits: tacticCounts.urgency, color: "orange" },
    { label: "Secrecy / Isolation", score: Math.min(100, tacticCounts.secrecy * 50), hits: tacticCounts.secrecy, color: "red" },
    { label: "Payment Pressure", score: Math.min(100, tacticCounts.payment * 50), hits: tacticCounts.payment, color: "amber" },
    { label: "Remote / OTP Theft", score: Math.min(100, tacticCounts.remote * 50), hits: tacticCounts.remote, color: "cyan" },
  ];

  const recommendations =
    riskLevel === "high" || riskLevel === "suspicious"
      ? [
          "Hang up immediately—even if the caller sounds polite, authoritative, or gives a badge number.",
          "Wait 10 minutes or call from a different phone using the official number on your card/bill.",
          "Never read out a 2FA/OTP code, install AnyDesk/TeamViewer, or transfer funds to a 'safe account'.",
          "If you shared banking info or installed software, disconnect from Wi-Fi and call your bank's fraud line.",
        ]
      : [
          "Treat unexpected calls asking for sensitive actions with healthy skepticism.",
          "Remember that voice cloning AI can imitate family members or executives in short calls—use a family code word.",
        ];

  return {
    id: createScanId("CAL"),
    type: "call",
    timestamp: new Date().toISOString(),
    riskScore: finalScore,
    riskLevel,
    confidence,
    verdictTitle: getVerdictLabel(riskLevel),
    summary: !trimmedTranscript && audioMeta
      ? "Audio metadata inspected locally. Paste a transcript for full phrase-level vishing heuristic analysis."
      : riskLevel === "high"
        ? "Multiple high-severity voice-scam (vishing) tactics detected in the transcript."
        : riskLevel === "suspicious"
          ? "Notable coercion or impersonation cues warrant independent callback verification."
          : "No strong vishing signatures detected in the provided call details.",
    targetPreview: trimmedTranscript
      ? `${trimmedTranscript.slice(0, 88)}${trimmedTranscript.length > 88 ? "…" : ""}`
      : audioMeta?.name || trimmedCaller || "Call submission",
    isSample,
    findings,
    recommendations,
    tacticBreakdown,
    mediaKind: audioMeta ? "audio" : undefined,
    mediaNotice: audioMeta && !trimmedTranscript
      ? "Client-side preview inspects audio metadata locally without uploading audio. Add a transcript for deep social-engineering analysis."
      : undefined,
    highlightedSegments: trimmedTranscript
      ? buildHighlightedSegments(trimmedTranscript, CALL_RULES)
      : undefined,
    metadata: [
      { label: "Caller ID", value: trimmedCaller || "(not provided)" },
      { label: "Audio File", value: audioMeta ? audioMeta.name : "None attached" },
      ...(audioMeta?.durationSec ? [{ label: "Duration", value: formatDuration(audioMeta.durationSec) }] : []),
      { label: "Transcript Words", value: `${trimmedTranscript ? trimmedTranscript.split(/\s+/).length : 0}` },
    ],
  };
}

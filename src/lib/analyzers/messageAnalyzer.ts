import { ExtractedUrlSummary, FindingSeverity, HighlightSegment, RiskFinding, ScanResult } from "../types";
import { analyzeUrl } from "./urlAnalyzer";
import { clampScore, createScanId, estimateConfidence, getRiskLevel, getVerdictLabel } from "./scoring";

interface PatternRule {
  id: string;
  title: string;
  detail: string;
  category: string;
  severity: FindingSeverity;
  weight: number;
  regex: RegExp;
  label: string;
}

export const MESSAGE_RULES: PatternRule[] = [
  {
    id: "msg-urgency",
    title: "Urgency & Account Threat Language",
    detail: "Scammers create artificial time pressure to prevent victims from pausing to verify the claim.",
    category: "Urgency",
    severity: "high",
    weight: 22,
    regex: /\b(within\s+\d+\s*(hours?|hrs?|minutes?)|final notice|immediately|act now|account (will be |has been )?(suspended|locked|frozen|closed)|permanent(ly)? (suspended|locked|deleted)|urgent action required|last warning)\b/gi,
    label: "Urgency",
  },
  {
    id: "msg-credentials",
    title: "Credential / OTP / Personal Data Request",
    detail: "Legitimate banks and platforms never ask for passwords, one-time codes (OTP), or full SSNs over email or text.",
    category: "Credential Theft",
    severity: "critical",
    weight: 28,
    regex: /\b(verify your (identity|account|login|details)|confirm your (password|pin|ssn|social security|billing)|one[- ]time (code|passcode|password)|otp|2fa code|security code|sign in below|click here to verify)\b/gi,
    label: "Credential Request",
  },
  {
    id: "msg-payment",
    title: "Unusual Payment / Fee / Gift Card Lure",
    detail: "Requests for small redelivery fees, wire transfers, crypto, or gift cards are strong scam indicators.",
    category: "Financial Lure",
    severity: "high",
    weight: 24,
    regex: /\b(gift cards?|wire transfer|bitcoin|crypto|zelle|venmo|redelivery fee|customs fee|processing fee|unpaid invoice|overdue balance|claim your refund|prize winner)\b/gi,
    label: "Payment Lure",
  },
  {
    id: "msg-generic",
    title: "Impersonal / Generic Greeting",
    detail: "Phishing blasts often address recipients generically rather than by their registered name.",
    category: "Social Engineering",
    severity: "low",
    weight: 8,
    regex: /\b(dear (valued )?(customer|user|member|client|account holder)|hello user)\b/gi,
    label: "Generic Greeting",
  },
  {
    id: "msg-penalty",
    title: "Legal, Tax, or Security Scare Tactic",
    detail: "Threats of arrest, unauthorized sign-ins, or frozen funds exploit fear to override skepticism.",
    category: "Fear Tactic",
    severity: "high",
    weight: 18,
    regex: /\b(unauthorized (login|access|transaction|activity)|fraudulent charge|legal action|arrest warrant|irs notice|court summons|unusual sign-?in attempt)\b/gi,
    label: "Scare Tactic",
  },
];

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s"'<>)\]]+/gi) || [];
  return Array.from(new Set(matches.map((u) => u.replace(/[.,;!?]+$/, ""))));
}

export function buildHighlightedSegments(text: string, rules: PatternRule[]): HighlightSegment[] {
  const ranges: Array<{ start: number; end: number; severity: FindingSeverity; label: string }> = [];

  for (const rule of rules) {
    const cloned = new RegExp(rule.regex.source, rule.regex.flags.includes("g") ? rule.regex.flags : `${rule.regex.flags}g`);
    let match: RegExpExecArray | null;
    while ((match = cloned.exec(text)) !== null) {
      if (match[0].length === 0) break;
      ranges.push({
        start: match.index,
        end: match.index + match[0].length,
        severity: rule.severity,
        label: rule.label,
      });
    }
  }

  if (ranges.length === 0) return [{ text, flagged: false }];

  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: typeof ranges = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (!prev || r.start >= prev.end) {
      merged.push(r);
    } else if (r.end > prev.end) {
      // keep earlier severity if higher, extend end
      prev.end = r.end;
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const r of merged) {
    if (r.start > cursor) {
      segments.push({ text: text.slice(cursor, r.start), flagged: false });
    }
    segments.push({
      text: text.slice(r.start, r.end),
      flagged: true,
      severity: r.severity,
      label: r.label,
    });
    cursor = r.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), flagged: false });
  }
  return segments;
}

export function analyzeMessage(input: {
  mode: "email" | "sms";
  sender: string;
  subject: string;
  body: string;
  isSample?: boolean;
}): ScanResult {
  const { mode, sender, subject, body, isSample } = input;
  const combinedText = [subject, body].filter(Boolean).join("\n\n");
  const findings: RiskFinding[] = [];
  let score = 0;

  // Sender analysis
  const trimmedSender = sender.trim();
  if (trimmedSender) {
    const senderLower = trimmedSender.toLowerCase();
    if (/\.(xyz|top|click|ru|tk|buzz|work|support|icu)(\b|>|$)/.test(senderLower)) {
      score += 24;
      findings.push({
        id: "msg-sender-tld",
        title: "Suspicious Sender Domain Extension",
        detail: `The sender address "${trimmedSender}" uses a high-abuse domain extension atypical for major banks, carriers, or enterprises.`,
        severity: "high",
        category: "Sender Spoofing",
        matchedText: trimmedSender,
      });
    }
    if (/(paypa1|rnicrosoft|g00gle|amaz0n|usps-alert|irs-help|bank-secure|security-alert)/i.test(senderLower)) {
      score += 22;
      findings.push({
        id: "msg-sender-spoof",
        title: "Potential Brand Spoofing in Sender",
        detail: `The sender string resembles a trusted organization name combined with look-alike characters or alert prefixes.`,
        severity: "critical",
        category: "Sender Spoofing",
        matchedText: trimmedSender,
      });
    }
    if (mode === "sms" && /^[a-z0-9-]{4,14}$/i.test(trimmedSender) && !/^\+?\d+$/.test(trimmedSender)) {
      score += 8;
      findings.push({
        id: "msg-sms-alpha",
        title: "Alphanumeric SMS Sender ID",
        detail: "Alphanumeric sender labels can be spoofed more easily than verified short codes. Confirm independently.",
        severity: "low",
        category: "Sender Trust",
        matchedText: trimmedSender,
      });
    }
  }

  // Pattern rules
  for (const rule of MESSAGE_RULES) {
    const matches = combinedText.match(rule.regex);
    if (matches && matches.length > 0) {
      const uniqueMatches = Array.from(new Set(matches.map((m) => m.trim())));
      score += rule.weight + Math.min(8, (uniqueMatches.length - 1) * 4);
      findings.push({
        id: rule.id,
        title: rule.title,
        detail: rule.detail,
        severity: rule.severity,
        category: rule.category,
        matchedText: uniqueMatches.slice(0, 3).join(" • "),
      });
    }
  }

  // Embedded URL extraction & cross-scan
  const rawUrls = extractUrlsFromText(body);
  const extractedUrls: ExtractedUrlSummary[] = [];
  if (rawUrls.length > 0) {
    let maxUrlScore = 0;
    for (const u of rawUrls.slice(0, 5)) {
      const urlResult = analyzeUrl(u);
      maxUrlScore = Math.max(maxUrlScore, urlResult.riskScore);
      extractedUrls.push({
        url: u,
        riskScore: urlResult.riskScore,
        riskLevel: urlResult.riskLevel,
        reason: urlResult.findings[0]?.title || "Extracted embedded link",
      });
    }
    if (maxUrlScore >= 50) {
      score += Math.round(maxUrlScore * 0.45);
      findings.push({
        id: "msg-embedded-url",
        title: "Risky Embedded Link Detected",
        detail: `Found ${rawUrls.length} URL(s) in the message; the highest-risk link scored ${maxUrlScore}/100 in URL heuristic checks.`,
        severity: maxUrlScore >= 75 ? "critical" : "high",
        category: "Embedded Links",
        matchedText: extractedUrls.sort((a, b) => b.riskScore - a.riskScore)[0].url.slice(0, 56),
      });
    }
  }

  // Excessive uppercase / exclamation pressure
  const exclamations = (combinedText.match(/!/g) || []).length;
  const allCapsWords = (combinedText.match(/\b[A-Z]{4,}\b/g) || []).filter(
    (w) => !["USPS", "HTTP", "HTTPS", "HTML", "CODE", "ACCOUNT", "LINK"].includes(w)
  );
  if (exclamations >= 3 || allCapsWords.length >= 4) {
    score += 8;
    findings.push({
      id: "msg-tone",
      title: "High-Pressure Formatting Signals",
      detail: "Multiple exclamation marks or all-caps words are commonly used to induce panic and rushed clicking.",
      severity: "low",
      category: "Tone Analysis",
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: "msg-clean",
      title: "No Obvious Phishing Patterns Found",
      detail: "Heuristic checks did not spot urgency traps, credential requests, suspicious sender domains, or risky embedded links.",
      severity: "info",
      category: "Message Integrity",
    });
  }

  const finalScore = clampScore(score);
  const riskLevel = getRiskLevel(finalScore);
  const confidence = estimateConfidence(findings.length, combinedText.length);
  const highlightedSegments = buildHighlightedSegments(body || subject, MESSAGE_RULES);

  const previewSource = subject || body || trimmedSender || "(empty message)";
  const recommendations =
    riskLevel === "high" || riskLevel === "suspicious"
      ? [
          "Do not click any embedded links or call phone numbers listed inside this message.",
          "Contact the organization directly using a number from the back of your card or their official website.",
          mode === "sms"
            ? "Forward suspicious US texts to 7726 (SPAM) or report them using your carrier's spam tool."
            : "Mark the email as phishing/spam in your inbox and inspect full headers if verifying legitimacy.",
          "Never share a one-time passcode (OTP), PIN, or password in response to an unsolicited alert.",
        ]
      : [
          "Verify unexpected requests with the sender through a separate trusted channel.",
          "Hover over links before clicking to confirm the real destination domain.",
        ];

  return {
    id: createScanId(mode === "email" ? "EML" : "SMS"),
    type: mode,
    timestamp: new Date().toISOString(),
    riskScore: finalScore,
    riskLevel,
    confidence,
    verdictTitle: getVerdictLabel(riskLevel),
    summary:
      riskLevel === "high"
        ? `Strong ${mode.toUpperCase()} phishing indicators detected across language cues, sender signals, and/or embedded links.`
        : riskLevel === "suspicious"
          ? `Several social-engineering markers warrant verifying this ${mode.toUpperCase()} before taking action.`
          : riskLevel === "low"
            ? "Minor cautionary cues found. Double-check the sender if the request was unexpected."
            : `No significant phishing signatures surfaced in this ${mode.toUpperCase()} scan.`,
    targetPreview: previewSource.length > 90 ? `${previewSource.slice(0, 90)}…` : previewSource,
    isSample,
    findings,
    recommendations,
    highlightedSegments,
    extractedUrls,
    metadata: [
      { label: "Channel", value: mode === "email" ? "Email" : "SMS / Text" },
      { label: "Sender", value: trimmedSender || "(not provided)" },
      { label: "Embedded URLs", value: `${rawUrls.length}`, alert: extractedUrls.some((u) => u.riskScore >= 50) },
      { label: "Flagged Patterns", value: `${findings.filter((f) => f.severity !== "info").length}` },
    ],
  };
}

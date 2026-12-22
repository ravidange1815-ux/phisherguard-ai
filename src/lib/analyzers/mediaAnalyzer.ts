import { RiskFinding, ScanResult } from "../types";
import { MESSAGE_RULES, buildHighlightedSegments, extractUrlsFromText } from "./messageAnalyzer";
import { analyzeUrl } from "./urlAnalyzer";
import { clampScore, createScanId, estimateConfidence, formatBytes, formatDuration, getRiskLevel, getVerdictLabel } from "./scoring";

export interface MediaFileMeta {
  name: string;
  size: number;
  type: string;
  kind: "image" | "video";
  width?: number;
  height?: number;
  durationSec?: number;
}

export function analyzeMedia(input: {
  media: MediaFileMeta;
  contextText: string;
  isSample?: boolean;
}): ScanResult {
  const { media, contextText, isSample } = input;
  const trimmedContext = contextText.trim();
  const findings: RiskFinding[] = [];
  let score = 0;

  // 1. Filename heuristics
  const lowerName = media.name.toLowerCase();
  if (/\.(png|jpe?g|webp|gif|mp4|mov)\.(exe|scr|bat|js|vbs|html|zip)$/i.test(lowerName)) {
    score += 38;
    findings.push({
      id: "media-double-ext",
      title: "Suspicious Double File Extension",
      detail: `The filename "${media.name}" disguises an executable or script extension behind a media extension.`,
      severity: "critical",
      category: "File Integrity",
      matchedText: media.name,
    });
  }

  const nameSignals = lowerName.match(/(urgent|verify|locked|suspend|qr|giveaway|crypto|airdrop|bank|invoice|deepfake|ceo|refund)/g);
  if (nameSignals && nameSignals.length > 0) {
    const unique = Array.from(new Set(nameSignals));
    score += Math.min(24, unique.length * 9);
    findings.push({
      id: "media-filename-keywords",
      title: "Social-Engineering Cues in Filename",
      detail: `Filename contains high-risk terms commonly seen in screenshot phishing, fake giveaways, or QR-code lures (${unique.join(", ")}).`,
      severity: unique.length >= 2 ? "high" : "medium",
      category: "File Metadata",
      matchedText: unique.join(", "),
    });
  }

  // 2. QR / Giveaway / Screenshot cues from filename or context
  if (/(qr[-_ ]?code|scan (the )?qr|scan now|quishing)/i.test(`${media.name} ${trimmedContext}`)) {
    score += 24;
    findings.push({
      id: "media-qr-risk",
      title: "QR-Code Phishing ('Quishing') Indicator",
      detail: "Scammers increasingly embed malicious links inside QR codes on images to bypass email URL scanners. Never scan an unsolicited QR code asking you to sign in.",
      severity: "high",
      category: "QR / Embedded Link Risk",
      matchedText: "QR code prompt",
    });
  }

  // 3. Synthetic / Deepfake warning heuristic cues
  if (media.kind === "video" || /(ai|synthetic|giveaway|double your|elon|ceo|breaking news|urgent announcement)/i.test(`${media.name} ${trimmedContext}`)) {
    const isStrongCue = /(double your|giveaway|guaranteed return|airdrop|send .* (btc|eth|crypto))/i.test(trimmedContext);
    if (isStrongCue) {
      score += 28;
      findings.push({
        id: "media-deepfake-lure",
        title: "Common Deepfake / Impersonation Scam Theme",
        detail: "Public-figure crypto giveaways and urgent executive video pleas are frequently fabricated using AI voice/face synthesis.",
        severity: "critical",
        category: "Synthetic / Manipulation Risk",
      });
    } else if (media.kind === "video") {
      score += 10;
      findings.push({
        id: "media-video-advisory",
        title: "Video Authenticity Check (Advisory)",
        detail: "Inspect lip-sync timing, unnatural blinking, lighting consistency around the jawline, and verify claims via an official channel.",
        severity: "info",
        category: "Synthetic / Manipulation Risk",
      });
    }
  }

  // 4. Context / OCR caption scan using message rules
  if (trimmedContext) {
    for (const rule of MESSAGE_RULES) {
      const matches = trimmedContext.match(rule.regex);
      if (matches && matches.length > 0) {
        const unique = Array.from(new Set(matches.map((m) => m.trim())));
        score += Math.round(rule.weight * 0.9);
        findings.push({
          id: `media-${rule.id}`,
          title: `Caption / Text: ${rule.title}`,
          detail: rule.detail,
          severity: rule.severity,
          category: "Visible Text / Caption",
          matchedText: unique.slice(0, 3).join(" • "),
        });
      }
    }

    const urls = extractUrlsFromText(trimmedContext);
    if (urls.length > 0) {
      const highest = urls.map((u) => analyzeUrl(u)).sort((a, b) => b.riskScore - a.riskScore)[0];
      if (highest.riskScore >= 45) {
        score += Math.round(highest.riskScore * 0.35);
        findings.push({
          id: "media-caption-url",
          title: "Suspicious URL in Caption / Text",
          detail: `An embedded link in the text scored ${highest.riskScore}/100 on URL checks.`,
          severity: highest.riskScore >= 75 ? "critical" : "high",
          category: "Embedded Links",
          matchedText: highest.targetPreview,
        });
      }
    }
  }

  // 5. Resolution / aspect ratio check
  if (media.width && media.height) {
    const ratio = media.width / media.height;
    if (ratio < 0.6 && media.kind === "image") {
      findings.push({
        id: "media-mobile-shot",
        title: "Tall Mobile Screenshot Dimensions",
        detail: `${media.width}×${media.height}px matches a mobile screenshot ratio—attackers sometimes circulate cropped/edited payment confirmations or fake alert screenshots.`,
        severity: "info",
        category: "File Metadata",
      });
    }
  }

  findings.push({
    id: "media-client-note",
    title: "Client-Side Heuristic Estimate",
    detail: "This preview inspects file metadata and any caption/OCR text locally in your browser without uploading media. Live pixel-level deepfake detection and OCR require connecting a server-side vision API.",
    severity: "info",
    category: "Analysis Scope",
  });

  const finalScore = clampScore(score);
  const riskLevel = getRiskLevel(finalScore);
  const confidence = estimateConfidence(findings.length, media.name.length + trimmedContext.length);

  const recommendations =
    riskLevel === "high" || riskLevel === "suspicious"
      ? [
          "Do not scan any QR code shown inside this image or follow instructions displayed in the screenshot.",
          "Independently verify any claimed account lock, refund, or giveaway on the official app or website.",
          "Use reverse image search if you suspect a stolen profile photo or doctored news graphic.",
        ]
      : [
          "Check visual details (fonts, logos, alignment, lip-sync) if the image or video came from an unknown sender.",
          "Paste visible text or captions into the context box for stronger social-engineering checks.",
        ];

  return {
    id: createScanId("MED"),
    type: "media",
    timestamp: new Date().toISOString(),
    riskScore: finalScore,
    riskLevel,
    confidence,
    verdictTitle: getVerdictLabel(riskLevel),
    summary:
      riskLevel === "high"
        ? "High-risk phishing, QR-code lure, or impersonation indicators detected in the media metadata and context."
        : riskLevel === "suspicious"
          ? "Several suspicious signals were found; verify the source before scanning codes or trusting the claim."
          : "Local metadata checks found minimal red flags. Remember automated deepfake detection is not performed offline.",
    targetPreview: `${media.name}${trimmedContext ? ` — ${trimmedContext.slice(0, 60)}` : ""}`,
    isSample,
    findings,
    recommendations,
    mediaKind: media.kind,
    mediaNotice: "Media stays strictly inside your browser for this local preview. Pixel-level deepfake forensics and OCR require a backend vision model.",
    highlightedSegments: trimmedContext ? buildHighlightedSegments(trimmedContext, MESSAGE_RULES) : undefined,
    metadata: [
      { label: "File Name", value: media.name },
      { label: "Format", value: media.type || media.kind.toUpperCase() },
      { label: "File Size", value: formatBytes(media.size) },
      ...(media.width && media.height ? [{ label: "Dimensions", value: `${media.width} × ${media.height} px` }] : []),
      ...(media.durationSec ? [{ label: "Duration", value: formatDuration(media.durationSec) }] : []),
    ],
  };
}

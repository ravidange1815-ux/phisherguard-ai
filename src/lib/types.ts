export type TabId = "url" | "email-sms" | "call" | "media" | "history";

export type ScanType = "url" | "email" | "sms" | "call" | "media";

export type RiskLevel = "safe" | "low" | "suspicious" | "high";

export type FindingSeverity = "info" | "low" | "medium" | "high" | "critical";

export interface RiskFinding {
  id: string;
  title: string;
  detail: string;
  severity: FindingSeverity;
  category: string;
  matchedText?: string;
}

export interface UrlAnatomy {
  raw: string;
  protocol: string;
  subdomains: string;
  domain: string;
  tld: string;
  path: string;
  query: string;
  isHttps: boolean;
  isIpAddress: boolean;
}

export interface ExtractedUrlSummary {
  url: string;
  riskScore: number;
  riskLevel: RiskLevel;
  reason: string;
}

export interface HighlightSegment {
  text: string;
  flagged: boolean;
  severity?: FindingSeverity;
  label?: string;
}

export interface TacticMetric {
  label: string;
  score: number;
  hits: number;
  color: "red" | "orange" | "amber" | "cyan" | "purple";
}

export interface ScanMetadataItem {
  label: string;
  value: string;
  alert?: boolean;
}

export interface ScanResult {
  id: string;
  type: ScanType;
  timestamp: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  confidence: number; // 50-98 estimated
  verdictTitle: string;
  summary: string;
  targetPreview: string;
  isSample?: boolean;
  findings: RiskFinding[];
  recommendations: string[];
  metadata?: ScanMetadataItem[];
  urlAnatomy?: UrlAnatomy;
  highlightedSegments?: HighlightSegment[];
  extractedUrls?: ExtractedUrlSummary[];
  tacticBreakdown?: TacticMetric[];
  mediaKind?: "image" | "video" | "audio";
  mediaNotice?: string;
  analysisSource?: "gemini-ai" | "local-heuristic";
  modelName?: string;
}

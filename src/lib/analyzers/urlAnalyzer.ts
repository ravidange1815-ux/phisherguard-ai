import { RiskFinding, ScanResult, UrlAnatomy } from "../types";
import { clampScore, createScanId, estimateConfidence, getRiskLevel, getVerdictLabel } from "./scoring";

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "zip",
  "ru",
  "tk",
  "su",
  "ml",
  "ga",
  "cf",
  "gq",
  "buzz",
  "work",
  "support",
  "monster",
  "cam",
  "shop",
  "icu",
  "rest",
  "lat",
  "cfd",
]);

const BRAND_IMPERSONATION_RULES: Array<{ brand: string; patterns: RegExp[] }> = [
  { brand: "PayPal", patterns: [/paypa[l1i!]/i, /pay-?pal/i] },
  { brand: "Microsoft", patterns: [/rnicrosoft/i, /micros[o0]ft/i, /m[i1]cr[o0]s[o0]ft/i, /off[i1]ce365/i] },
  { brand: "Google", patterns: [/g[o0]{2}gle/i, /gma[i1]l-?verify/i] },
  { brand: "Amazon", patterns: [/amaz[o0]n/i, /arnazon/i] },
  { brand: "Apple", patterns: [/app[l1]e-?id/i, /ic[l1][o0]ud/i] },
  { brand: "Netflix", patterns: [/netf[l1][i1]x/i] },
  { brand: "Bank / Finance", patterns: [/chase-?secure/i, /we[l1]{2}sfarg[o0]/i, /bank-?verify/i, /cit[i1]-?alert/i] },
  { brand: "USPS / Delivery", patterns: [/usps-?(alert|track|redelivery)/i, /fedex-?(claim|hub)/i, /dhl-?(parcel|duty)/i] },
  { brand: "Crypto Wallet", patterns: [/metamask-?/i, /coinbase-?/i, /binance-?/i, /trustwa[l1]{2}et/i] },
];

const SUSPICIOUS_KEYWORDS = [
  "login",
  "verify",
  "suspend",
  "suspended",
  "unlock",
  "secure",
  "update",
  "billing",
  "refund",
  "wallet",
  "otp",
  "password",
  "account",
  "confirm",
  "signin",
  "auth",
  "recovery",
  "urgent",
  "token",
  "alert",
  "claim",
];

const LEGITIMATE_DOMAINS = [
  "paypal.com",
  "microsoft.com",
  "google.com",
  "amazon.com",
  "apple.com",
  "netflix.com",
  "chase.com",
  "wellsfargo.com",
  "usps.com",
  "fedex.com",
  "dhl.com",
  "coinbase.com",
  "binance.com",
  "github.com",
];

const SHORTENER_DOMAINS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "rb.gy",
  "is.gd",
  "cutt.ly",
  "shorturl.at",
  "ow.ly",
]);

function normalizeUrlInput(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed);
  } catch {
    try {
      return new URL(`https://${trimmed}`);
    } catch {
      return null;
    }
  }
}

export function isValidUrlInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  const parsed = normalizeUrlInput(trimmed);
  if (!parsed) return false;
  return parsed.hostname.includes(".") || /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname);
}

function splitHostname(hostname: string): { subdomains: string; domain: string; tld: string; isIp: boolean } {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(cleanHost) || cleanHost.includes(":");
  if (isIp) {
    return { subdomains: "", domain: cleanHost, tld: "(IP)", isIp: true };
  }
  const parts = cleanHost.split(".").filter(Boolean);
  if (parts.length <= 1) {
    return { subdomains: "", domain: cleanHost, tld: "", isIp: false };
  }
  const tld = parts[parts.length - 1];
  const domain = parts[parts.length - 2];
  const subdomains = parts.slice(0, -2).join(".");
  return { subdomains, domain, tld, isIp: false };
}

export function analyzeUrl(rawInput: string, options?: { isSample?: boolean }): ScanResult {
  const trimmed = rawInput.trim();
  const parsed = normalizeUrlInput(trimmed);
  const findings: RiskFinding[] = [];
  let score = 0;

  if (!parsed) {
    return {
      id: createScanId("URL"),
      type: "url",
      timestamp: new Date().toISOString(),
      riskScore: 0,
      riskLevel: "safe",
      confidence: 55,
      verdictTitle: "Unable to Parse URL",
      summary: "Please enter a valid web address such as https://example.com.",
      targetPreview: trimmed,
      findings: [],
      recommendations: ["Check for typos or missing domain extensions and try again."],
    };
  }

  const host = parsed.hostname.toLowerCase();
  const { subdomains, domain, tld, isIp } = splitHostname(host);
  const registeredDomain = isIp ? host : `${domain}.${tld}`;
  const isKnownLegit = LEGITIMATE_DOMAINS.some(
    (legit) => host === legit || host.endsWith(`.${legit}`)
  );

  const anatomy: UrlAnatomy = {
    raw: trimmed,
    protocol: parsed.protocol.replace(":", ""),
    subdomains: subdomains || "(none)",
    domain: isIp ? host : domain,
    tld: isIp ? "IPv4/IPv6" : `.${tld}`,
    path: parsed.pathname || "/",
    query: parsed.search || "(none)",
    isHttps: parsed.protocol === "https:",
    isIpAddress: isIp,
  };

  // 1. Protocol check
  if (!anatomy.isHttps) {
    score += 18;
    findings.push({
      id: "url-http",
      title: "Unencrypted HTTP Connection",
      detail: "This URL uses plain HTTP rather than HTTPS, so traffic is not encrypted and legitimate login portals rarely omit TLS.",
      severity: "medium",
      category: "Transport Security",
      matchedText: "http://",
    });
  }

  // 2. IP literal hostname
  if (isIp) {
    score += 30;
    findings.push({
      id: "url-ip",
      title: "Direct IP Address Hostname",
      detail: "Using a raw IP address instead of a registered domain name is commonly associated with transient phishing infrastructure.",
      severity: "high",
      category: "Domain Trust",
      matchedText: host,
    });
  }

  // 3. Punycode / IDN homograph
  if (host.includes("xn--")) {
    score += 28;
    findings.push({
      id: "url-punycode",
      title: "Punycode / Internationalized Domain",
      detail: "The hostname contains `xn--` encoding, which attackers sometimes abuse for homograph attacks (visually identical characters).",
      severity: "high",
      category: "Spoofing",
      matchedText: host,
    });
  }

  // 4. @ userinfo obfuscation
  if (trimmed.includes("@") || parsed.username) {
    score += 28;
    findings.push({
      id: "url-userinfo",
      title: "Deceptive `@` Symbol in URL",
      detail: "Characters before `@` are ignored as userinfo by browsers while the real destination appears afterward.",
      severity: "critical",
      category: "Obfuscation",
      matchedText: "@",
    });
  }

  // 5. High-risk TLD
  if (!isIp && SUSPICIOUS_TLDS.has(tld)) {
    score += 20;
    findings.push({
      id: "url-tld",
      title: `High-Abuse Top-Level Domain (.${tld})`,
      detail: `The .${tld} TLD appears disproportionately often in phishing, fake billing, and disposable redirect campaigns.`,
      severity: "medium",
      category: "Domain Reputation",
      matchedText: `.${tld}`,
    });
  }

  // 6. URL Shortener
  if (SHORTENER_DOMAINS.has(registeredDomain)) {
    score += 18;
    findings.push({
      id: "url-shortener",
      title: "URL Shortener Masks Final Destination",
      detail: `${registeredDomain} hides the true destination page. Attackers often wrap phishing links inside shortened URLs.`,
      severity: "medium",
      category: "Obfuscation",
      matchedText: registeredDomain,
    });
  }

  // 7. Brand impersonation / typosquatting
  if (!isKnownLegit) {
    for (const rule of BRAND_IMPERSONATION_RULES) {
      const matched = rule.patterns.find((p) => p.test(host) || p.test(parsed.pathname));
      if (matched) {
        score += 32;
        const matchStr = (host.match(matched) || parsed.pathname.match(matched) || [rule.brand])[0];
        findings.push({
          id: `url-brand-${rule.brand.toLowerCase().replace(/[^a-z]/g, "")}`,
          title: `Possible ${rule.brand} Impersonation / Typosquatting`,
          detail: `The URL references or visually mimics ${rule.brand} on an unverified domain (${registeredDomain}).`,
          severity: "critical",
          category: "Brand Spoofing",
          matchedText: matchStr,
        });
        break;
      }
    }
  }

  // 8. Digit-for-letter substitution in domain/subdomains
  const homoglyphMatch = host.match(/[a-z]+[01][a-z]+/i);
  if (!isKnownLegit && homoglyphMatch) {
    score += 14;
    findings.push({
      id: "url-homoglyph",
      title: "Look-Alike Character Substitution",
      detail: "Mixing digits (such as `0` or `1`) inside words is a common technique to mimic well-known brand names.",
      severity: "high",
      category: "Brand Spoofing",
      matchedText: homoglyphMatch[0],
    });
  }

  // 9. Excessive subdomains or hyphens
  const subdomainDepth = subdomains ? subdomains.split(".").length : 0;
  if (subdomainDepth >= 2 || host.split("-").length >= 3) {
    score += 12;
    findings.push({
      id: "url-subdomains",
      title: "Complex Hostname Structure",
      detail: "Multiple nested subdomains or chained hyphens are frequently used to push the real domain name out of view on mobile screens.",
      severity: "low",
      category: "Structure",
      matchedText: host,
    });
  }

  // 10. Open redirect query parameters
  const redirectMatch = parsed.search.match(/(redirect|next|url|return|dest|goto)=([^&]+)/i);
  if (redirectMatch) {
    score += 16;
    findings.push({
      id: "url-redirect",
      title: "Chained Redirect Parameter Detected",
      detail: `The query string includes a redirect parameter (${redirectMatch[1]}=) pointing to another target, which can bounce victims through intermediary domains.`,
      severity: "high",
      category: "Redirect Risk",
      matchedText: decodeURIComponent(redirectMatch[0]).slice(0, 64),
    });
  }

  // 11. Suspicious lure keywords
  const lowerFull = `${host}${parsed.pathname}${parsed.search}`.toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => lowerFull.includes(kw));
  if (matchedKeywords.length >= 2 && !isKnownLegit) {
    score += Math.min(20, matchedKeywords.length * 5);
    findings.push({
      id: "url-keywords",
      title: "Multiple Account / Urgency Keywords",
      detail: `Found ${matchedKeywords.length} high-pressure or credential-related terms inside the URL: ${matchedKeywords.slice(0, 6).join(", ")}.`,
      severity: matchedKeywords.length >= 4 ? "high" : "medium",
      category: "Social Engineering",
      matchedText: matchedKeywords.slice(0, 5).join(", "),
    });
  }

  // 12. Very long URL or heavy encoding
  const encodedCount = (trimmed.match(/%[0-9a-f]{2}/gi) || []).length;
  if (trimmed.length > 90 || encodedCount >= 3) {
    score += 8;
    findings.push({
      id: "url-length",
      title: "Unusually Long or Encoded URL",
      detail: `Length is ${trimmed.length} characters with ${encodedCount} percent-encoded sequences, which can obscure the destination path.`,
      severity: "low",
      category: "Obfuscation",
      matchedText: `${trimmed.length} chars`,
    });
  }

  // Known legit positive note
  if (isKnownLegit && findings.length === 0) {
    findings.push({
      id: "url-legit",
      title: "Matches Recognized Official Domain",
      detail: `${registeredDomain} is on the built-in reference list of commonly spoofed legitimate domains, and no suspicious tricks were spotted.`,
      severity: "info",
      category: "Domain Trust",
      matchedText: registeredDomain,
    });
  } else if (findings.length === 0) {
    findings.push({
      id: "url-clean",
      title: "Clean Structural Profile",
      detail: "No obvious homoglyphs, deceptive redirects, IP hostnames, or high-abuse TLDs were detected by client-side heuristics.",
      severity: "info",
      category: "Structure",
    });
  }

  const finalScore = clampScore(score);
  const riskLevel = getRiskLevel(finalScore);
  const confidence = estimateConfidence(findings.length, trimmed.length);

  const recommendations =
    riskLevel === "high" || riskLevel === "suspicious"
      ? [
          "Do not click, sign in, or enter payment details on this page.",
          "Open a fresh browser tab and manually type the official website address (or use your saved bookmark).",
          "If you already entered credentials, change your password immediately and enable MFA.",
          "Report the suspicious URL to your IT security team or the impersonated brand.",
        ]
      : [
          "Still double-check the exact domain spelling before entering sensitive information.",
          "Remember that legitimate HTTPS certificates can also exist on newly registered phishing sites.",
          "Avoid downloading unexpected files or approving MFA prompts you did not initiate.",
        ];

  return {
    id: createScanId("URL"),
    type: "url",
    timestamp: new Date().toISOString(),
    riskScore: finalScore,
    riskLevel,
    confidence,
    verdictTitle: getVerdictLabel(riskLevel),
    summary:
      riskLevel === "high"
        ? `Detected ${findings.filter((f) => f.severity === "high" || f.severity === "critical").length} severe phishing indicators including suspicious domain characteristics.`
        : riskLevel === "suspicious"
          ? "Multiple structural or keyword anomalies suggest this link warrants careful manual verification."
          : riskLevel === "low"
            ? "Only minor heuristic flags appeared; verify the sender context before interacting."
            : "Heuristic checks did not uncover major phishing patterns in this URL.",
    targetPreview: trimmed.length > 96 ? `${trimmed.slice(0, 96)}…` : trimmed,
    isSample: options?.isSample,
    findings,
    recommendations,
    urlAnatomy: anatomy,
    metadata: [
      { label: "Registered Domain", value: registeredDomain, alert: riskLevel === "high" },
      { label: "Protocol", value: anatomy.protocol.toUpperCase(), alert: !anatomy.isHttps },
      { label: "URL Length", value: `${trimmed.length} chars`, alert: trimmed.length > 90 },
      { label: "Heuristic Flags", value: `${findings.filter((f) => f.severity !== "info").length} found` },
    ],
  };
}

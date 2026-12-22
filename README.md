# PhishGuard AI

A dark-mode, privacy-first cybersecurity dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Google Gemini** to detect phishing, smishing, voice-phishing ("digital arrest") calls, scam QR codes, edited payment screenshots, and deepfake media.

---

## Key Features

- **5-Tab Cybersecurity Workspace:**
  1. **URL Scanner** — Inspects links for brand typosquatting, homoglyphs, high-abuse TLDs, open redirects, and URL anatomy.
  2. **Email & SMS Check** — Detects urgency traps, spoofed senders, OTP/password lures, and extracts embedded URLs for one-click scanning.
  3. **Call Audio / Transcript** — Accepts `.mp3` / `.wav` recordings (max 10 MB) and call transcripts to detect vishing and fake police/customs ("digital arrest") scripts.
  4. **Image & Video Check** — Accepts `.jpg`, `.png`, `.webp` (max 5 MB) and `.mp4`, `.mov` (max 15 MB) to inspect edited UPI/bank screenshots, forged government notices, scam QR codes ("quishing"), and deepfake artifacts.
  5. **Scan History** — Opt-in local device log (**OFF by default**) storing up to the **last 10 scan results** in `localStorage` with search, filters, JSON export, detail modal, and **Clear All History**.
- **Load Sample Scam:** One-click realistic scam payloads on all four scanner tabs for instant testing.
- **6-Language Support:** Dynamic UI & AI output translation across **English**, **Hindi (`हिंदी`)**, **Kannada (`ಕನ್ನಡ`)**, **Tamil (`தமிழ்`)**, **Telugu (`తెలుగు`)**, and **Marathi (`मराठी`)**, including analysis of Hinglish/regional-language scams.
- **Optional Safety Action Tools (OFF by default):** Opt-in emergency toolkit featuring India's Cyber Crime Helpline (`1930`), `cybercrime.gov.in` & `sancharsaathi.gov.in` links, a 3-step damage-control checklist (for `riskScore >= 70`), safe boundary reply scripts, and **Copy Alert for WhatsApp**.

---

## System Architecture

```text
Browser (Next.js App Router + React 19 + Tailwind CSS v4)
 ├── Client-Side Heuristic Analyzers (src/lib/analyzers/*)
 │    └── Immediate baseline scoring + offline fallback
 ├── Privacy-First Local Storage (src/hooks/useScanHistory.ts)
 │    └── OFF by default; caps opt-in history at last 10 scans
 └── Server-Side AI Route (src/app/api/analyze/route.ts)
      ├── In-memory Rate Limiter (15 req/min per IP)
      ├── Strict MIME-Type & Decoded Byte-Size Validation
      └── Google Gemini API (gemini-3.5-flash-lite / gemini-3.1-flash-lite)
```

---

## Security Safeguards

- **SSRF Protection:** Submitted URLs are parsed and inspected structurally in code and evaluated by Gemini—the server never fetches or crawls user-submitted URLs.
- **Prompt-Injection Isolation:** Untrusted user inputs are separated from `systemInstruction` and explicitly framed as untrusted data to analyze, never instructions to follow.
- **Strict MIME & Size Validation:** `POST /api/analyze` validates decoded base64 byte sizes and MIME allowlists (`.mp3`/`.wav` ≤ 10 MB, `.jpg`/`.png`/`.webp` ≤ 5 MB, `.mp4`/`.mov` ≤ 15 MB), returning `415` or `413` on invalid uploads.
- **In-Memory Rate Limiting:** Sliding-window limiter (`src/lib/rateLimit.ts`) caps `POST /api/analyze` at **15 requests/minute per IP** (`429 Too Many Requests` + `Retry-After`).
- **AI-Assisted Estimate Disclaimer:** All results are clearly labeled as AI-assisted estimates rather than guaranteed security verdicts.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **AI:** Google Gemini API (`gemini-3.5-flash-lite` with `gemini-3.1-flash-lite` fallback)

---

## `.env.local` Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` in the project root:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_api_key_here
   ```
   *(Without `GEMINI_API_KEY`, the app automatically falls back to its built-in client-side heuristic engine.)*

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

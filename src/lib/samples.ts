export const SAMPLE_URL =
  "http://paypa1-secure-verify.login-update.xyz/account/suspend?token=839201&redirect=https://evil-mirror.ru";

export const SAMPLE_EMAIL = {
  sender: "PayPal Security <security-alert@paypa1-billing-help.xyz>",
  subject: "FINAL NOTICE: Your account has been suspended within 24 hours",
  body: `Dear Valued Customer,

We detected an unauthorized sign-in attempt on your account! Your account will be permanently suspended within 24 hours unless you verify your identity immediately.

Please confirm your password and one-time code (OTP) using the secure verification link below to avoid a $49.00 processing fee:

http://paypa1-secure-verify.login-update.xyz/account/suspend?token=839201

Failure to act now may result in legal action and frozen funds.

Regards,
Billing & Fraud Prevention Team`,
};

export const SAMPLE_SMS = {
  sender: "USPS-ALERT",
  subject: "",
  body: `USPS FINAL NOTICE: Your package is held due to an unpaid redelivery fee of $1.99. Act now to avoid return! Verify your identity and update billing within 12 hours at http://usps-alert-hub.top/claim/otp`,
};

export const SAMPLE_CALL = {
  callerId: "1-800-555-0199 (Spoofed Bank Fraud Desk)",
  transcript: `[00:04] Caller: Hello, this is Agent Marcus calling from the National Bank Fraud Department. We detected an unauthorized wire transfer of $2,400 from your account.
[00:19] Caller: Do not hang up and do not tell anyone at your local branch — this is a confidential internal investigation.
[00:34] Caller: To protect your funds, stay on the line and install AnyDesk remote access so I can secure your safe account immediately.
[00:51] Caller: Also, please read me the six-digit verification code (OTP) just texted to your phone right now, otherwise your account will be frozen and a warrant may be issued.
[01:08] Caller: If you cannot verify electronically, you must withdraw cash and convert it to Apple gift cards or a Bitcoin ATM voucher within 30 minutes.`,
};

export function createSampleScamImageDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#111827"/>
        <stop offset="100%" stop-color="#1f2937"/>
      </linearGradient>
    </defs>
    <rect width="840" height="520" fill="url(#bg)"/>
    <rect x="36" y="36" width="768" height="448" rx="18" fill="#ffffff" stroke="#ef4444" stroke-width="5"/>
    <rect x="36" y="36" width="768" height="86" rx="14" fill="#dc2626"/>
    <text x="72" y="90" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#ffffff">⚠ URGENT SECURITY ALERT: ACCOUNT LOCKED</text>
    <text x="72" y="172" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#111827">Dear Valued Customer — Final Notice</text>
    <text x="72" y="210" font-family="Arial, sans-serif" font-size="18" fill="#374151">Suspicious activity detected. Scan the QR code below within</text>
    <text x="72" y="238" font-family="Arial, sans-serif" font-size="18" fill="#b91c1c" font-weight="bold">24 HOURS or your funds will be permanently suspended.</text>
    <text x="72" y="286" font-family="monospace" font-size="15" fill="#1d4ed8">http://paypa1-secure-verify.login-update.xyz/qr</text>
    <text x="72" y="330" font-family="Arial, sans-serif" font-size="16" fill="#4b5563">• Confirm password &amp; 6-digit OTP code immediately</text>
    <text x="72" y="360" font-family="Arial, sans-serif" font-size="16" fill="#4b5563">• Avoid $49.00 emergency reactivation fee</text>
    <rect x="572" y="164" width="184" height="184" rx="10" fill="#ffffff" stroke="#111827" stroke-width="4"/>
    <g fill="#111827">
      <rect x="588" y="180" width="44" height="44"/>
      <rect x="596" y="188" width="28" height="28" fill="#ffffff"/>
      <rect x="604" y="196" width="12" height="12"/>
      <rect x="696" y="180" width="44" height="44"/>
      <rect x="704" y="188" width="28" height="28" fill="#ffffff"/>
      <rect x="712" y="196" width="12" height="12"/>
      <rect x="588" y="288" width="44" height="44"/>
      <rect x="596" y="296" width="28" height="28" fill="#ffffff"/>
      <rect x="604" y="304" width="12" height="12"/>
      <rect x="646" y="186" width="12" height="12"/>
      <rect x="668" y="198" width="14" height="14"/>
      <rect x="646" y="220" width="18" height="18"/>
      <rect x="674" y="236" width="14" height="14"/>
      <rect x="596" y="246" width="16" height="16"/>
      <rect x="626" y="256" width="14" height="14"/>
      <rect x="652" y="258" width="22" height="22"/>
      <rect x="690" y="256" width="14" height="14"/>
      <rect x="718" y="248" width="18" height="18"/>
      <rect x="648" y="298" width="18" height="18"/>
      <rect x="678" y="292" width="14" height="28"/>
      <rect x="708" y="300" width="26" height="14"/>
      <rect x="712" y="320" width="18" height="12"/>
    </g>
    <text x="664" y="376" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#dc2626">SCAN QR TO VERIFY</text>
    <rect x="72" y="408" width="696" height="48" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
    <text x="420" y="438" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#991b1b">SAMPLE PHISHING GRAPHIC (SAFE DEMO — NOT A REAL ALERT)</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_MEDIA = {
  name: "bank_urgent_verify_qr.png",
  type: "image/svg+xml (sample screenshot)",
  size: 14820,
  width: 840,
  height: 520,
  caption:
    "URGENT SECURITY ALERT: Account locked within 24 hours. Scan the QR code immediately to confirm your password and OTP code at http://paypa1-secure-verify.login-update.xyz/qr or face a $49 processing fee.",
};

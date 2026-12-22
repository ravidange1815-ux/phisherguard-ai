import { TabId } from "./types";

export type SupportedLanguage = "en" | "hi" | "kn" | "ta" | "te" | "mr";

export const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
];

export interface UiStrings {
  subtitle: string;
  geminiLive: string;
  heuristicsOffline: string;
  checkingAi: string;
  localHistory: string;
  on: string;
  off: string;
  privacyTitle: string;
  noAutoStorage: string;
  processedLocally: string;
  privacyBodyAi: string;
  privacyBodyLocal: string;
  privacyNotSaved: string;
  privacyCheckboxLabel: string;
  privacyEnabledSub: string;
  privacyDisabledSub: string;
  disclaimerCompact: string;
  disclaimerFull: string;
  analysisModules: string;
  zeroTrustTitle: string;
  zeroTrustBody: string;
  deviceStorage: string;
  optedIn: string;
  disabled: string;
  loadSampleScam: string;
  clear: string;
  tabs: Record<TabId, { label: string; description: string }>;
  urlTab: {
    title: string;
    desc: string;
    label: string;
    placeholder: string;
    scanBtn: string;
    scanningBtn: string;
  };
  emailSmsTab: {
    title: string;
    desc: string;
    emailMode: string;
    smsMode: string;
    senderEmailLabel: string;
    senderSmsLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    bodyEmailLabel: string;
    bodySmsLabel: string;
    bodyEmailPlaceholder: string;
    bodySmsPlaceholder: string;
    analyzeEmailBtn: string;
    analyzeSmsBtn: string;
    analyzingBtn: string;
  };
  callTab: {
    title: string;
    desc: string;
    audioLabel: string;
    dropHint: string;
    dropSub: string;
    callerIdLabel: string;
    callerIdPlaceholder: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    analyzeBtn: string;
    analyzingBtn: string;
  };
  mediaTab: {
    title: string;
    desc: string;
    dropHint: string;
    dropSub: string;
    contextLabel: string;
    contextPlaceholder: string;
    analyzeBtn: string;
    analyzingBtn: string;
  };
  historyTab: {
    title: string;
    desc: string;
    enableSaving: string;
    savingOn: string;
    exportJson: string;
    clearAll: string;
    savedScans: string;
    highRiskFound: string;
    avgScore: string;
    topCategory: string;
    emptyTitleOn: string;
    emptyTitleOff: string;
    emptyDescOn: string;
    emptyDescOff: string;
    optInBtn: string;
    searchPlaceholder: string;
  };
  result: {
    indicators: string;
    recommendations: string;
    savedLocally: string;
    notSaved: string;
  };
  safetyTools: {
    toggleLabel: string;
    toggleOnSub: string;
    toggleOffSub: string;
    emergencyTitle: string;
    emergencySub: string;
    helplineLabel: string;
    reportPortalLabel: string;
    sancharLabel: string;
    checklistTitle: string;
    checklist: [string, string, string];
    howToRespondTitle: string;
    howToRespondSub: string;
    scripts: [string, string, string];
    copyWhatsapp: string;
    copiedWhatsapp: string;
    whatsappHeader: string;
    whatsappScoreLabel: string;
    whatsappFlagsLabel: string;
    whatsappFooter: string;
  };
}

const EN: UiStrings = {
  subtitle: "Multi-channel phishing, scam & social-engineering analyzer",
  geminiLive: "Gemini AI Live",
  heuristicsOffline: "Client-Side Heuristics",
  checkingAi: "Checking AI…",
  localHistory: "Local History:",
  on: "ON",
  off: "OFF",
  privacyTitle: "Privacy Notice",
  noAutoStorage: "No Auto-Storage",
  processedLocally: "Processed Locally",
  privacyBodyAi:
    "Submitted items are sent securely through this app's server route to Google Gemini for AI-assisted analysis and are not stored by PhishGuard AI.",
  privacyBodyLocal:
    "Your URLs, messages, transcripts, and media files stay in your browser and are not uploaded to external servers.",
  privacyNotSaved:
    "Scan history is not saved by default—check the opt-in box only if you want to store results locally on this device.",
  privacyCheckboxLabel: "Save scan history locally on this device",
  privacyEnabledSub: "Enabled — saved locally",
  privacyDisabledSub: "OFF by default — scans are discarded on close",
  disclaimerCompact:
    "AI-Assisted Estimate: Results are generated from automated analysis and are not guaranteed security verdicts. Verify independently via official channels.",
  disclaimerFull:
    "Disclaimer: Results shown by PhishGuard AI are AI-assisted estimates. They do not guarantee safety or prove malicious intent—always verify suspicious URLs, messages, calls, or media through official channels.",
  analysisModules: "Analysis Modules",
  zeroTrustTitle: "Zero-Trust Reminder",
  zeroTrustBody:
    "Never enter passwords, OTP codes, or banking details from an unsolicited link, text, call, or QR code—even when the sender looks familiar.",
  deviceStorage: "Device storage",
  optedIn: "OPTED IN",
  disabled: "DISABLED",
  loadSampleScam: "Load Sample Scam",
  clear: "Clear",
  tabs: {
    url: { label: "URL Scanner", description: "Inspect links & typosquats" },
    "email-sms": { label: "Email & SMS Check", description: "Detect phishing messages" },
    call: { label: "Call Audio/Transcript", description: "Analyze vishing tactics" },
    media: { label: "Image & Video Check", description: "Inspect screenshots & QR" },
    history: { label: "Scan History", description: "Opt-in local records" },
  },
  urlTab: {
    title: "URL Scanner",
    desc: "Inspect suspicious links for typosquatting, high-abuse TLDs, homoglyphs, redirects, and lure keywords.",
    label: "Website or Link URL",
    placeholder: "https://example.com/verify-account",
    scanBtn: "Scan URL",
    scanningBtn: "Scanning URL…",
  },
  emailSmsTab: {
    title: "Email & SMS Check",
    desc: "Detect urgency traps, spoofed senders, OTP/password lures, and risky embedded links.",
    emailMode: "Email",
    smsMode: "SMS / Text",
    senderEmailLabel: "Sender (From Address — optional)",
    senderSmsLabel: "Sender Number / ID (optional)",
    subjectLabel: "Subject Line (optional)",
    subjectPlaceholder: "Urgent: Action required on your account",
    bodyEmailLabel: "Email Body Content",
    bodySmsLabel: "SMS / Text Message Content",
    bodyEmailPlaceholder: "Paste the suspicious email text here...",
    bodySmsPlaceholder: "Paste the suspicious text message here...",
    analyzeEmailBtn: "Analyze Email",
    analyzeSmsBtn: "Analyze SMS",
    analyzingBtn: "Analyzing…",
  },
  callTab: {
    title: "Call Audio / Transcript",
    desc: "Upload call audio (.mp3/.wav) or paste transcripts to detect vishing and digital-arrest scams.",
    audioLabel: "Call Recording (optional — .mp3 or .wav, max 10 MB)",
    dropHint: "Click to select or drag & drop audio",
    dropSub: "Supports MP3 or WAV (max 10 MB) — analyzed via Gemini multimodal AI",
    callerIdLabel: "Caller ID / Number (optional)",
    callerIdPlaceholder: "e.g., 1-800-555-0199 or Unknown Caller",
    transcriptLabel: "Call Transcript",
    transcriptPlaceholder: "Paste the call transcript or voicemail text here to analyze vishing tactics...",
    analyzeBtn: "Analyze Call",
    analyzingBtn: "Analyzing Call…",
  },
  mediaTab: {
    title: "Image & Video Check",
    desc: "Inspect UPI/bank screenshots, forged notices, scam QR codes, and deepfake video artifacts.",
    dropHint: "Click to upload or drag & drop an image/video",
    dropSub: "JPG, PNG, WebP (max 5 MB) or MP4, MOV (max 15 MB) — inspected via Gemini multimodal AI",
    contextLabel: "Caption, Visible Text, or Context (optional)",
    contextPlaceholder: "Paste text shown in the screenshot, QR prompt, or accompanying social-media caption...",
    analyzeBtn: "Analyze Media",
    analyzingBtn: "Inspecting Media…",
  },
  historyTab: {
    title: "Scan History",
    desc: "Opt-in local device log stored solely in your browser's localStorage.",
    enableSaving: "Enable Local Saving",
    savingOn: "Local Saving: ON",
    exportJson: "Export JSON",
    clearAll: "Clear All History",
    savedScans: "Saved Scans",
    highRiskFound: "High Risk Found",
    avgScore: "Avg. Risk Score",
    topCategory: "Top Category",
    emptyTitleOn: "No saved scans yet",
    emptyTitleOff: "Local scan history is OFF by default",
    emptyDescOn: "Run a scan on any of the first four tabs (or load a sample scam) and it will appear here automatically.",
    emptyDescOff: "To protect your privacy, PhishGuard AI does not store your scans unless you check 'Save scan history locally on this device'.",
    optInBtn: "Opt In & Save Locally",
    searchPlaceholder: "Search target, ID, or verdict…",
  },
  result: {
    indicators: "Heuristic Indicators",
    recommendations: "Recommended Next Steps",
    savedLocally: "Saved locally on this device",
    notSaved: "Not saved (local history is OFF)",
  },
  safetyTools: {
    toggleLabel: "Enable Safety Action Tools (Emergency Helpline, Safe Reply & Family Alert)",
    toggleOnSub: "Enabled — emergency helpline, safe reply scripts & WhatsApp alert shown on results",
    toggleOffSub: "OFF by default — opt in to show emergency & family-alert tools",
    emergencyTitle: "Emergency Action Box — High Scam Risk",
    emergencySub: "If you shared OTPs, clicked a link, or transferred money, act immediately:",
    helplineLabel: "National Cyber Crime Helpline (India): 1930",
    reportPortalLabel: "Report at cybercrime.gov.in",
    sancharLabel: "Block Fraud/SIM at sancharsaathi.gov.in",
    checklistTitle: "3-Step Immediate Damage Control",
    checklist: [
      "1. Call 1930 immediately (or freeze your bank card/UPI via your official banking app) to stop unauthorized transfers.",
      "2. Disconnect from the internet if you installed any remote-access app (AnyDesk/TeamViewer) and uninstall it.",
      "3. Change passwords for affected accounts from a clean device and enable 2FA/MFA.",
    ],
    howToRespondTitle: "How to Respond (Safe Boundary Scripts)",
    howToRespondSub: "Use these non-revealing replies—never confirm personal details, OTPs, or fear:",
    scripts: [
      "\"I do not handle account, KYC, or legal matters over unsolicited calls or links. I will verify directly through the official app or branch.\"",
      "\"Do not contact me again. I am reporting this number/link to cybercrime.gov.in.\"",
      "\"I will not share any OTP, PIN, or screen access. Goodbye.\"",
    ],
    copyWhatsapp: "Copy Alert for WhatsApp",
    copiedWhatsapp: "Copied for WhatsApp!",
    whatsappHeader: "⚠️ *SCAM ALERT — Please Stay Safe*",
    whatsappScoreLabel: "Risk Score",
    whatsappFlagsLabel: "Top Red Flags",
    whatsappFooter: "Do not click unknown links, share OTPs, or transfer money. Verify via official apps/websites.",
  },
};

const HI: UiStrings = {
  ...EN,
  subtitle: "मल्टी-चैनल फ़िशिंग, स्कैम और सोशल-इंजीनियरिंग विश्लेषक",
  geminiLive: "Gemini AI लाइव",
  heuristicsOffline: "क्लाइंट-साइड ह्यूरिस्टिक्स",
  checkingAi: "AI जांच हो रही है…",
  localHistory: "लोकल हिस्ट्री:",
  on: "चालू",
  off: "बंद",
  privacyTitle: "गोपनीयता सूचना",
  noAutoStorage: "कोई ऑटो-स्टोरेज नहीं",
  processedLocally: "लोकल प्रोसेसिंग",
  privacyBodyAi:
    "सबमिट की गई सामग्री AI-सहायता प्राप्त विश्लेषण के लिए सुरक्षित रूप से Google Gemini को भेजी जाती है और PhishGuard AI द्वारा सहेजी नहीं जाती।",
  privacyBodyLocal:
    "आपके URL, संदेश, ट्रांसक्रिप्ट और मीडिया फ़ाइलें आपके ब्राउज़र में ही रहती हैं।",
  privacyNotSaved:
    "स्कैन हिस्ट्री डिफ़ॉल्ट रूप से सहेजी नहीं जाती—यदि आप परिणाम इस डिवाइस पर सहेजना चाहते हैं तो बॉक्स चुनें।",
  privacyCheckboxLabel: "इस डिवाइस पर स्कैन हिस्ट्री स्थानीय रूप से सहेजें",
  privacyEnabledSub: "सक्षम — स्थानीय रूप से सहेजा गया",
  privacyDisabledSub: "डिफ़ॉल्ट रूप से बंद — बंद करने पर स्कैन हट जाएंगे",
  disclaimerCompact:
    "AI-सहायता प्राप्त अनुमान: ये परिणाम स्वचालित विश्लेषण पर आधारित हैं और गारंटीकृत सुरक्षा निर्णय नहीं हैं। आधिकारिक माध्यम से पुष्टि करें।",
  disclaimerFull:
    "अस्वीकरण: PhishGuard AI के परिणाम AI-सहायता प्राप्त अनुमान हैं। हमेशा संदिग्ध लिंक, संदेश, कॉल या मीडिया की आधिकारिक चैनलों से पुष्टि करें।",
  analysisModules: "विश्लेषण मॉड्यूल",
  zeroTrustTitle: "ज़ीरो-ट्रस्ट अनुस्मारक",
  zeroTrustBody:
    "किसी भी अनचाहे लिंक, संदेश, कॉल या QR कोड पर पासवर्ड, OTP या बैंक विवरण कभी दर्ज न करें।",
  deviceStorage: "डिवाइस स्टोरेज",
  optedIn: "सक्षम",
  disabled: "बंद",
  loadSampleScam: "सैंपल स्कैम लोड करें",
  clear: "साफ़ करें",
  tabs: {
    url: { label: "URL स्कैनर", description: "लिंक और नकली डोमेन जांचें" },
    "email-sms": { label: "ईमेल और SMS जांच", description: "फ़िशिंग संदेश पहचानें" },
    call: { label: "कॉल ऑडियो/ट्रांसक्रिप्ट", description: "वॉयस स्कैम और डिजिटल अरेस्ट जांच" },
    media: { label: "इमेज और वीडियो जांच", description: "स्क्रीनशॉट, QR और डीपफेक जांच" },
    history: { label: "स्कैन हिस्ट्री", description: "वैकल्पिक लोकल रिकॉर्ड" },
  },
  urlTab: {
    title: "URL स्कैनर",
    desc: "टाइपोस्क्वैटिंग, संदिग्ध TLD, रीडायरेक्ट और फ़िशिंग कीवर्ड के लिए लिंक जांचें।",
    label: "वेबसाइट या लिंक URL",
    placeholder: "https://example.com/verify-account",
    scanBtn: "URL स्कैन करें",
    scanningBtn: "URL स्कैन हो रहा है…",
  },
  emailSmsTab: {
    title: "ईमेल और SMS जांच",
    desc: "जल्दबाज़ी के दबाव, नकली प्रेषक, OTP/पासवर्ड लालच और संदिग्ध लिंक पहचानें।",
    emailMode: "ईमेल",
    smsMode: "SMS / टेक्स्ट",
    senderEmailLabel: "प्रेषक (From पता — वैकल्पिक)",
    senderSmsLabel: "प्रेषक नंबर / ID (वैकल्पिक)",
    subjectLabel: "विषय (वैकल्पिक)",
    subjectPlaceholder: "तत्काल: आपके खाते पर कार्रवाई आवश्यक है",
    bodyEmailLabel: "ईमेल सामग्री",
    bodySmsLabel: "SMS / टेक्स्ट संदेश",
    bodyEmailPlaceholder: "संदिग्ध ईमेल यहाँ पेस्ट करें...",
    bodySmsPlaceholder: "संदिग्ध टेक्स्ट संदेश यहाँ पेस्ट करें...",
    analyzeEmailBtn: "ईमेल जांचें",
    analyzeSmsBtn: "SMS जांचें",
    analyzingBtn: "विश्लेषण हो रहा है…",
  },
  callTab: {
    title: "कॉल ऑडियो / ट्रांसक्रिप्ट",
    desc: "नकली पुलिस/कस्टम्स ('डिजिटल अरेस्ट') और वॉयस-फ़िशिंग जांच के लिए ऑडियो (.mp3/.wav) अपलोड करें या ट्रांसक्रिप्ट पेस्ट करें।",
    audioLabel: "कॉल रिकॉर्डिंग (वैकल्पिक — .mp3 या .wav, अधिकतम 10 MB)",
    dropHint: "ऑडियो चुनने के लिए क्लिक करें या ड्रैग करें",
    dropSub: "MP3 या WAV (अधिकतम 10 MB) — Gemini मल्टीमॉडल AI द्वारा जांच",
    callerIdLabel: "कॉलर ID / नंबर (वैकल्पिक)",
    callerIdPlaceholder: "उदा., 1-800-555-0199 या अज्ञात कॉलर",
    transcriptLabel: "कॉल ट्रांसक्रिप्ट",
    transcriptPlaceholder: "वॉयस स्कैम जांच के लिए कॉल ट्रांसक्रिप्ट यहाँ पेस्ट करें...",
    analyzeBtn: "कॉल जांचें",
    analyzingBtn: "कॉल की जांच हो रही है…",
  },
  mediaTab: {
    title: "इमेज और वीडियो जांच",
    desc: "संपादित UPI/बैंक स्क्रीनशॉट, नकली सरकारी नोटिस, स्कैम QR कोड और डीपफेक वीडियो जांचें।",
    dropHint: "इमेज या वीडियो अपलोड करने के लिए क्लिक करें",
    dropSub: "JPG, PNG, WebP (अधिकतम 5 MB) या MP4, MOV (अधिकतम 15 MB)",
    contextLabel: "कैप्शन या दृश्य टेक्स्ट (वैकल्पिक)",
    contextPlaceholder: "स्क्रीनशॉट में दिखने वाला टेक्स्ट या कैप्शन यहाँ पेस्ट करें...",
    analyzeBtn: "मीडिया जांचें",
    analyzingBtn: "मीडिया की जांच हो रही है…",
  },
  historyTab: {
    title: "स्कैन हिस्ट्री",
    desc: "केवल आपके ब्राउज़र के localStorage में सहेजा गया वैकल्पिक लॉग।",
    enableSaving: "लोकल सेविंग चालू करें",
    savingOn: "लोकल सेविंग: चालू",
    exportJson: "JSON एक्सपोर्ट",
    clearAll: "सभी हिस्ट्री हटाएं",
    savedScans: "सहेजे गए स्कैन",
    highRiskFound: "उच्च जोखिम",
    avgScore: "औसत जोखिम स्कोर",
    topCategory: "प्रमुख श्रेणी",
    emptyTitleOn: "अभी कोई सहेजा गया स्कैन नहीं",
    emptyTitleOff: "लोकल स्कैन हिस्ट्री डिफ़ॉल्ट रूप से बंद है",
    emptyDescOn: "पहले चार टैब में से किसी पर भी स्कैन चलाएं, परिणाम यहाँ दिखाई देंगे।",
    emptyDescOff: "गोपनीयता के लिए, जब तक आप ऑप्ट-इन बॉक्स नहीं चुनते, स्कैन सहेजे नहीं जाते।",
    optInBtn: "ऑप्ट-इन करें और लोकल सहेजें",
    searchPlaceholder: "लक्ष्य, ID या निर्णय खोजें…",
  },
  result: {
    indicators: "पहचाने गए संकेतक",
    recommendations: "अनुशंसित अगले कदम",
    savedLocally: "इस डिवाइस पर सहेजा गया",
    notSaved: "सहेजा नहीं गया (हिस्ट्री बंद है)",
  },
  safetyTools: {
    toggleLabel: "सुरक्षा कार्रवाई टूल सक्षम करें (आपातकालीन हेल्पलाइन, सुरक्षित उत्तर और परिवार अलर्ट)",
    toggleOnSub: "सक्षम — परिणामों पर हेल्पलाइन, सुरक्षित उत्तर और WhatsApp अलर्ट दिखेंगे",
    toggleOffSub: "डिफ़ॉल्ट रूप से बंद — आपातकालीन और परिवार-अलर्ट टूल के लिए चुनें",
    emergencyTitle: "आपातकालीन कार्रवाई बॉक्स — उच्च स्कैम जोखिम",
    emergencySub: "यदि आपने OTP साझा किया, लिंक पर क्लिक किया या पैसे भेजे हैं, तो तुरंत कदम उठाएं:",
    helplineLabel: "राष्ट्रीय साइबर क्राइम हेल्पलाइन (भारत): 1930",
    reportPortalLabel: "cybercrime.gov.in पर रिपोर्ट करें",
    sancharLabel: "sancharsaathi.gov.in पर धोखाधड़ी/SIM ब्लॉक करें",
    checklistTitle: "तुरंत नुकसान रोकने के 3 कदम",
    checklist: [
      "1. अनधिकृत लेनदेन रोकने के लिए तुरंत 1930 पर कॉल करें (या अपने आधिकारिक बैंक ऐप से कार्ड/UPI फ्रीज़ करें)।",
      "2. यदि आपने कोई रिमोट-एक्सेस ऐप (AnyDesk/TeamViewer) इंस्टॉल किया है, तो इंटरनेट बंद करें और उसे अनइंस्टॉल करें।",
      "3. किसी सुरक्षित डिवाइस से प्रभावित खातों के पासवर्ड बदलें और 2FA/MFA चालू करें।",
    ],
    howToRespondTitle: "कैसे जवाब दें (सुरक्षित सीमा स्क्रिप्ट)",
    howToRespondSub: "इन सुरक्षित उत्तरों का उपयोग करें—कभी भी व्यक्तिगत विवरण या OTP साझा न करें:",
    scripts: [
      "\"मैं अनचाहे कॉल या लिंक पर खाता, KYC या कानूनी मामलों की पुष्टि नहीं करता। मैं सीधे आधिकारिक ऐप या शाखा से जांच करूंगा।\"",
      "\"मुझे दोबारा संपर्क न करें। मैं इस नंबर/लिंक की रिपोर्ट cybercrime.gov.in पर कर रहा हूं।\"",
      "\"मैं कोई भी OTP, PIN या स्क्रीन एक्सेस साझा नहीं करूंगा। नमस्ते।\"",
    ],
    copyWhatsapp: "WhatsApp के लिए अलर्ट कॉपी करें",
    copiedWhatsapp: "WhatsApp के लिए कॉपी हो गया!",
    whatsappHeader: "⚠️ *स्कैम अलर्ट — कृपया सावधान रहें*",
    whatsappScoreLabel: "जोखिम स्कोर",
    whatsappFlagsLabel: "प्रमुख खतरे के संकेत",
    whatsappFooter: "अनजान लिंक पर क्लिक न करें, OTP साझा न करें और पैसे न भेजें। आधिकारिक ऐप से ही जांच करें।",
  },
};

const KN: UiStrings = {
  ...EN,
  subtitle: "ಬಹು-ಚಾನೆಲ್ ಫಿಶಿಂಗ್, ಸ್ಕ್ಯಾಮ್ ಮತ್ತು ಸೋಶಿಯಲ್-ಎಂಜಿನಿಯರಿಂಗ್ ವಿಶ್ಲೇಷಕ",
  geminiLive: "Gemini AI ಲೈವ್",
  localHistory: "ಸ್ಥಳೀಯ ಇತಿಹಾಸ:",
  on: "ಚಾಲಿತ",
  off: "ಬಂದ್",
  privacyTitle: "ಗೌಪ್ಯತಾ ಸೂಚನೆ",
  privacyCheckboxLabel: "ಈ ಸಾಧನದಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಿ",
  loadSampleScam: "ಮಾದರಿ ಸ್ಕ್ಯಾಮ್ ಲೋಡ್ ಮಾಡಿ",
  clear: "ತೆರವುಗೊಳಿಸಿ",
  tabs: {
    url: { label: "URL ಸ್ಕ್ಯಾನರ್", description: "ಲಿಂಕ್‌ಗಳು ಮತ್ತು ನಕಲಿ ಡೊಮೇನ್ ಪರಿಶೀಲಿಸಿ" },
    "email-sms": { label: "ಇಮೇಲ್ ಮತ್ತು SMS", description: "ಫಿಶಿಂಗ್ ಸಂದೇಶಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ" },
    call: { label: "ಕರೆ ಆಡಿಯೋ/ಲಿಪ್ಯಂತರ", description: "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಮತ್ತು ಕರೆ ವಂಚನೆ" },
    media: { label: "ಚಿತ್ರ ಮತ್ತು ವೀಡಿಯೊ", description: "UPI ಸ್ಕ್ರೀನ್‌ಶಾಟ್, QR, ಡೀಪ್‌ಫೇಕ್" },
    history: { label: "ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ", description: "ಸ್ಥಳೀಯ ದಾಖಲೆಗಳು" },
  },
  urlTab: { ...EN.urlTab, title: "URL ಸ್ಕ್ಯಾನರ್", scanBtn: "URL ಸ್ಕ್ಯಾನ್ ಮಾಡಿ", scanningBtn: "ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ…" },
  emailSmsTab: { ...EN.emailSmsTab, title: "ಇಮೇಲ್ ಮತ್ತು SMS ಪರಿಶೀಲನೆ", analyzeEmailBtn: "ಇಮೇಲ್ ವಿಶ್ಲೇಷಿಸಿ", analyzeSmsBtn: "SMS ವಿಶ್ಲೇಷಿಸಿ" },
  callTab: { ...EN.callTab, title: "ಕರೆ ಆಡಿಯೋ / ಲಿಪ್ಯಂತರ", analyzeBtn: "ಕರೆ ವಿಶ್ಲೇಷಿಸಿ" },
  mediaTab: { ...EN.mediaTab, title: "ಚಿತ್ರ ಮತ್ತು ವೀಡಿಯೊ ಪರಿಶೀಲನೆ", analyzeBtn: "ಮೀಡಿಯಾ ವಿಶ್ಲೇಷಿಸಿ" },
  historyTab: { ...EN.historyTab, title: "ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ", clearAll: "ಎಲ್ಲಾ ಇತಿಹಾಸ ತೆರವುಗೊಳಿಸಿ" },
  safetyTools: {
    ...EN.safetyTools,
    toggleLabel: "ಸುರಕ್ಷತಾ ಕ್ರಮ ಪರಿಕರಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ (ತುರ್ತು ಸಹಾಯವಾಣಿ, ಸುರಕ್ಷಿತ ಉತ್ತರ ಮತ್ತು ಕುಟುಂಬ ಎಚ್ಚರಿಕೆ)",
    emergencyTitle: "ತುರ್ತು ಕ್ರಮ ಬಾಕ್ಸ್ — ಹೆಚ್ಚಿನ ಸ್ಕ್ಯಾಮ್ ಅಪಾಯ",
    helplineLabel: "ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ (ಭಾರತ): 1930",
    howToRespondTitle: "ಹೇಗೆ ಪ್ರತಿಕ್ರಿಯಿಸಬೇಕು (ಸುರಕ್ಷಿತ ಉತ್ತರಗಳು)",
    copyWhatsapp: "WhatsApp ಗಾಗಿ ಎಚ್ಚರಿಕೆ ಕಾಪಿ ಮಾಡಿ",
    copiedWhatsapp: "WhatsApp ಗಾಗಿ ಕಾಪಿ ಆಗಿದೆ!",
  },
};

const TA: UiStrings = {
  ...EN,
  subtitle: "பல-சேனல் ஃபிஷிங் மற்றும் மோசடி பகுப்பாய்வி",
  geminiLive: "Gemini AI நேரலை",
  localHistory: "உள்ளூர் வரலாறு:",
  on: "இயக்கம்",
  off: "நிறுத்தம்",
  privacyTitle: "தனியுரிமை அறிவிப்பு",
  privacyCheckboxLabel: "இந்த சாதனத்தில் ஸ்கேன் வரலாற்றை உள்ளூரில் சேமிக்கவும்",
  loadSampleScam: "மாதிரி மோசடியை ஏற்று",
  clear: "அழி",
  tabs: {
    url: { label: "URL ஸ்கேனர்", description: "இணைப்புகளைச் சரிபார்க்கவும்" },
    "email-sms": { label: "மின்னஞ்சல் & SMS", description: "ஃபிஷிங் செய்திகளைக் கண்டறியவும்" },
    call: { label: "அழைப்பு ஆடியோ/உரை", description: "டிஜிட்டல் கைது & குரல் மோசடி" },
    media: { label: "படம் & வீடியோ", description: "UPI, QR குறியீடு, டீப்ஃபேக்" },
    history: { label: "ஸ்கேன் வரலாறு", description: "உள்ளூர் பதிவுகள்" },
  },
  urlTab: { ...EN.urlTab, title: "URL ஸ்கேனர்", scanBtn: "URL ஸ்கேன் செய்", scanningBtn: "ஸ்கேன் செய்கிறது…" },
  emailSmsTab: { ...EN.emailSmsTab, title: "மின்னஞ்சல் & SMS சரிபார்ப்பு", analyzeEmailBtn: "மின்னஞ்சலை பகுப்பாய்", analyzeSmsBtn: "SMS பகுப்பாய்" },
  callTab: { ...EN.callTab, title: "அழைப்பு ஆடியோ / உரை", analyzeBtn: "அழைப்பை பகுப்பாய்" },
  mediaTab: { ...EN.mediaTab, title: "படம் & வீடியோ சரிபார்ப்பு", analyzeBtn: "மீடியாவை பகுப்பாய்" },
  historyTab: { ...EN.historyTab, title: "ஸ்கேன் வரலாறு", clearAll: "அனைத்து வரலாற்றையும் அழி" },
  safetyTools: {
    ...EN.safetyTools,
    toggleLabel: "பாதுகாப்பு நடவடிக்கை கருவிகளை இயக்கு (அவசர உதவி எண், பாதுகாப்பான பதில் & குடும்ப எச்சரிக்கை)",
    emergencyTitle: "அவசர நடவடிக்கை பெட்டி — அதிக மோசடி அபாயம்",
    helplineLabel: "தேசிய சைபர் குற்ற உதவி எண் (இந்தியா): 1930",
    howToRespondTitle: "எப்படி பதிலளிப்பது (பாதுகாப்பான பதில்கள்)",
    copyWhatsapp: "WhatsApp எச்சரிக்கையை நகலெடு",
    copiedWhatsapp: "WhatsApp-க்கு நகலெடுக்கப்பட்டது!",
  },
};

const TE: UiStrings = {
  ...EN,
  subtitle: "బహుళ-ఛానల్ ఫిషింగ్ & స్కామ్ విశ్లేషకుడు",
  geminiLive: "Gemini AI లైవ్",
  localHistory: "స్థానిక చరిత్ర:",
  on: "ఆన్",
  off: "ఆఫ్",
  privacyTitle: "గోప్యతా గమనిక",
  privacyCheckboxLabel: "ఈ పరికరంలో స్కాన్ చరిత్రను స్థానికంగా సేవ్ చేయండి",
  loadSampleScam: "నమూనా స్కామ్ లోడ్ చేయండి",
  clear: "క్లియర్",
  tabs: {
    url: { label: "URL స్కానర్", description: "లింక్‌లను తనిఖీ చేయండి" },
    "email-sms": { label: "ఇమెయిల్ & SMS", description: "ఫిషింగ్ సందేశాలను గుర్తించండి" },
    call: { label: "కాల్ ఆడియో/ట్రాన్స్క్రిప్ట్", description: "డిజిటల్ అరెస్ట్ & వాయిస్ స్కామ్" },
    media: { label: "చిత్రం & వీడియో", description: "UPI స్క్రీన్‌షాట్, QR, డీప్‌ఫేక్" },
    history: { label: "స్కాన్ చరిత్ర", description: "స్థానిక రికార్డులు" },
  },
  urlTab: { ...EN.urlTab, title: "URL స్కానర్", scanBtn: "URL స్కాన్ చేయండి", scanningBtn: "స్కాన్ అవుతోంది…" },
  emailSmsTab: { ...EN.emailSmsTab, title: "ఇమెయిల్ & SMS తనిఖీ", analyzeEmailBtn: "ఇమెయిల్ విశ్లేషించండి", analyzeSmsBtn: "SMS విశ్లేషించండి" },
  callTab: { ...EN.callTab, title: "కాల్ ఆడియో / ట్రాన్స్క్రిప్ట్", analyzeBtn: "కాల్ విశ్లేషించండి" },
  mediaTab: { ...EN.mediaTab, title: "చిత్రం & వీడియో తనిఖీ", analyzeBtn: "మీడియా విశ్లేషించండి" },
  historyTab: { ...EN.historyTab, title: "స్కాన్ చరిత్ర", clearAll: "మొత్తం చరిత్రను క్లియర్ చేయండి" },
  safetyTools: {
    ...EN.safetyTools,
    toggleLabel: "భద్రతా చర్య సాధనాలను ప్రారంభించండి (అత్యవసర హెల్ప్‌లైన్, సురక్షిత ప్రత్యుత్తరం & కుటుంబ హెచ్చరిక)",
    emergencyTitle: "అత్యవసర చర్య బాక్స్ — అధిక స్కామ్ ప్రమాదం",
    helplineLabel: "జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ (భారతదేశం): 1930",
    howToRespondTitle: "ఎలా స్పందించాలి (సురక్షితమైన సమాధానాలు)",
    copyWhatsapp: "WhatsApp కోసం హెచ్చరికను కాపీ చేయండి",
    copiedWhatsapp: "WhatsApp కోసం కాపీ చేయబడింది!",
  },
};

const MR: UiStrings = {
  ...EN,
  subtitle: "मल्टी-चॅनेल फिशिंग आणि स्कॅम विश्लेषक",
  geminiLive: "Gemini AI लाइव्ह",
  localHistory: "स्थानिक इतिहास:",
  on: "चालू",
  off: "बंद",
  privacyTitle: "गोपनीयता सूचना",
  privacyCheckboxLabel: "या डिव्हाइसवर स्कॅन इतिहास स्थानिकरीत्या जतन करा",
  loadSampleScam: "नमुना स्कॅम लोड करा",
  clear: "साफ करा",
  tabs: {
    url: { label: "URL स्कॅनर", description: "लिंक्स आणि बनावट डोमेन तपासा" },
    "email-sms": { label: "ईमेल आणि SMS", description: "फिशिंग संदेश ओळखा" },
    call: { label: "कॉल ऑडिओ/ट्रान्सक्रिप्ट", description: "डिजिटल अटक आणि व्हॉइस स्कॅम" },
    media: { label: "इमेज आणि व्हिडिओ", description: "UPI स्क्रीनशॉट, QR, डीपफेक" },
    history: { label: "स्कॅन इतिहास", description: "स्थानिक नोंदी" },
  },
  urlTab: { ...EN.urlTab, title: "URL स्कॅनर", scanBtn: "URL स्कॅन करा", scanningBtn: "स्कॅन करत आहे…" },
  emailSmsTab: { ...EN.emailSmsTab, title: "ईमेल आणि SMS तपासणी", analyzeEmailBtn: "ईमेल तपासा", analyzeSmsBtn: "SMS तपासा" },
  callTab: { ...EN.callTab, title: "कॉल ऑडिओ / ट्रान्सक्रिप्ट", analyzeBtn: "कॉल तपासा" },
  mediaTab: { ...EN.mediaTab, title: "इमेज आणि व्हिडिओ तपासणी", analyzeBtn: "मीडिया तपासा" },
  historyTab: { ...EN.historyTab, title: "स्कॅन इतिहास", clearAll: "सर्व इतिहास साफ करा" },
  safetyTools: {
    ...EN.safetyTools,
    toggleLabel: "सुरक्षा कृती साधने सक्षम करा (आपत्कालीन हेल्पलाइन, सुरक्षित उत्तर आणि कुटुंब अलर्ट)",
    emergencyTitle: "आपत्कालीन कृती बॉक्स — उच्च स्कॅम धोका",
    helplineLabel: "राष्ट्रीय सायबर क्राईम हेल्पलाइन (भारत): 1930",
    howToRespondTitle: "कसे उत्तर द्यावे (सुरक्षित उत्तरे)",
    copyWhatsapp: "WhatsApp साठी अलर्ट कॉपी करा",
    copiedWhatsapp: "WhatsApp साठी कॉपी केले!",
  },
};

const DICTIONARY: Record<SupportedLanguage, UiStrings> = {
  en: EN,
  hi: HI,
  kn: KN,
  ta: TA,
  te: TE,
  mr: MR,
};

export function getStrings(lang: SupportedLanguage): UiStrings {
  return DICTIONARY[lang] ?? EN;
}

import { createServerFn } from "@tanstack/react-start";

const SCAM_KEYWORDS = [
  "pay", "fee", "urgent", "click here", "processing fee",
  "send otp", "verify bank", "telegram interview", "whatsapp interview",
  "payment required", "security deposit", "immediate joining",
  "limited slots", "offer expires today", "earn money fast",
  "no interview required",
];

export type AnalyzeResult = {
  message: string;
  score: number;
  riskLevel: "Safe" | "Low" | "Medium" | "High" | "Critical";
  isScam: boolean;
  detectedWords: string[];
  summary: string;
  tips: string[];
  analyzedAt: string;
};

export const analyzeMessage = createServerFn({ method: "POST" })
  .inputValidator((input: { message: string }) => {
    if (!input || typeof input.message !== "string") throw new Error("Invalid input");
    const message = input.message.trim().slice(0, 5000);
    if (!message) throw new Error("Message is required");
    return { message };
  })
  .handler(async ({ data }): Promise<AnalyzeResult> => {
    const lower = data.message.toLowerCase();
    const detected = SCAM_KEYWORDS.filter((k) => lower.includes(k));
    const score = Math.min(100, detected.length * 18);

    let riskLevel: AnalyzeResult["riskLevel"] = "Safe";
    if (score >= 80) riskLevel = "Critical";
    else if (score >= 55) riskLevel = "High";
    else if (score >= 30) riskLevel = "Medium";
    else if (score > 0) riskLevel = "Low";

    const isScam = score >= 30;
    const summary = isScam
      ? `This message shows ${detected.length} red-flag pattern${detected.length === 1 ? "" : "s"} commonly used in fraudulent recruitment scams. Treat it as suspicious and do not share personal data or money.`
      : detected.length > 0
        ? "Mild suspicious wording detected. Stay cautious — verify the recruiter through official company channels before proceeding."
        : "No known scam keywords detected. The message appears clean, but always verify the sender independently.";

    const tips = [
      "Never pay any fee for a job offer — legitimate employers never ask for money.",
      "Verify the recruiter on the company's official LinkedIn or website.",
      "Avoid interviews conducted only on WhatsApp or Telegram.",
      "Never share OTPs, bank details, or government IDs over chat.",
      "Check the email domain — real companies use corporate domains, not Gmail.",
      "Report suspicious offers to your local cybercrime authority.",
    ];

    return {
      message: data.message,
      score,
      riskLevel,
      isScam,
      detectedWords: detected,
      summary,
      tips,
      analyzedAt: new Date().toISOString(),
    };
  });
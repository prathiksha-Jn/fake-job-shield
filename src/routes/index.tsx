import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Shield, AlertTriangle, CheckCircle2, ScanSearch, History, Sparkles, Lock, Trash2,
  Upload, FileText, Image as ImageIcon, Mail, Brain, Zap, Eye, ShieldAlert,
} from "lucide-react";
import { analyzeMessage, type AnalyzeResult } from "@/lib/analyze.functions";
import { extractTextFromFile } from "@/lib/extract-text";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FakeJob Shield — AI Cybersecurity Scam Detector" },
      { name: "description", content: "Detect fake job scam messages instantly with AI. Get risk scores, scam keywords, and cybersecurity tips." },
    ],
  }),
  component: Index,
});

const STORAGE_KEY = "fakejob-shield-history";

function Index() {
  const analyze = useServerFn(analyzeMessage);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [history, setHistory] = useState<AnalyzeResult[]>([]);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (h: AnalyzeResult[]) => {
    setHistory(h);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(h)); } catch {}
  };

  const handleAnalyze = async () => {
    if (!message.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await analyze({ data: { message } });
      setResult(res);
      persist([res, ...history].slice(0, 20));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("File too large (max 10MB)");
      return;
    }
    setExtracting(true);
    setError(null);
    setUploadedFile({ name: file.name, size: file.size });
    try {
      const { text, warning } = await extractTextFromFile(file);
      if (warning) setError(warning);
      setMessage((prev) => (prev ? prev + "\n\n" + text : text));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to read file");
    } finally {
      setExtracting(false);
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragActive(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  const sample = "Urgent! Congratulations, you are selected. Please pay a small processing fee and send OTP to confirm. WhatsApp interview only. Click here to proceed.";

  return (
    <div className="min-h-screen text-foreground relative overflow-hidden">
      {/* Animated background blobs */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 grid-bg opacity-40" />
      <div aria-hidden className="pointer-events-none fixed -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-3xl opacity-30" style={{ background: "var(--gradient-primary)", animation: "float-blob 14s ease-in-out infinite" }} />
      <div aria-hidden className="pointer-events-none fixed -bottom-40 -right-40 w-[600px] h-[600px] rounded-full blur-3xl opacity-25" style={{ background: "var(--gradient-danger)", animation: "float-blob 18s ease-in-out infinite reverse" }} />

      <header className="border-b border-border/50 backdrop-blur-xl bg-background/30 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center animate-pulse-glow" style={{ background: "var(--gradient-primary)" }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">🛡️ FakeJob Shield</h1>
              <p className="text-xs text-muted-foreground">AI Cybersecurity Scanner</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#scanner" className="hover:text-foreground transition">Scanner</a>
            <a href="#features" className="hover:text-foreground transition">Features</a>
            <a href="#history" className="hover:text-foreground transition">History</a>
            <span className="flex items-center gap-1.5 text-xs"><Lock className="w-3.5 h-3.5 text-primary" /> Secure</span>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* HERO */}
        <section className="text-center space-y-6 animate-fade-in-up pt-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Powered by AI threat intelligence · Used by 10K+ students
          </div>
          <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05]">
            <span className="inline-block">🛡️</span>{" "}
            <span className="animate-gradient bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, oklch(0.72 0.22 200), oklch(0.65 0.25 295), oklch(0.7 0.24 25), oklch(0.72 0.22 200))" }}>
              FakeJob Shield
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Detect Fake Job Scams Instantly Using <span className="text-primary font-semibold">AI</span>
          </p>
          <p className="text-sm text-muted-foreground/80 max-w-xl mx-auto">
            Scan suspicious recruiter messages, phishing HR emails, fraudulent offer letters, and scam screenshots — all in one secure dashboard.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <a href="#scanner" className="rounded-xl px-6 py-3 font-semibold text-white shadow-[var(--shadow-glow)] hover:scale-105 transition" style={{ background: "var(--gradient-primary)" }}>
              Start Scanning
            </a>
            <a href="#features" className="rounded-xl px-6 py-3 font-semibold glass hover:bg-card/80 transition">
              See features
            </a>
          </div>
        </section>

        {/* FEATURE CARDS */}
        <section id="features" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { Icon: Brain, title: "AI Detection", desc: "Pattern matching across 15+ scam signals" },
            { Icon: Mail, title: "Email & PDF", desc: "Upload offer letters, HR emails, screenshots" },
            { Icon: ShieldAlert, title: "Risk Scoring", desc: "0–100 threat score with severity tiers" },
            { Icon: Zap, title: "Instant Results", desc: "Real-time analysis in under a second" },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="glass neon-border rounded-2xl p-5 hover:-translate-y-1 transition animate-fade-in-up">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: "var(--gradient-primary)" }}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </section>

        {/* SCANNER */}
        <section id="scanner" className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 glass neon-border rounded-2xl p-6 shadow-[var(--shadow-card)] animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ScanSearch className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Message Scanner</h3>
              </div>
              <button onClick={() => setMessage(sample)} className="text-xs text-primary hover:underline">
                Try sample
              </button>
            </div>

            {/* Upload dropzone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`mb-4 cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition ${dragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.eml,.md,image/*"
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
              />
              {extracting ? (
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  Extracting text from {uploadedFile?.name}...
                </div>
              ) : uploadedFile ? (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="truncate max-w-xs">{uploadedFile.name}</span>
                  <span className="text-muted-foreground text-xs">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setUploadedFile(null); setMessage(""); }}
                    className="ml-2 text-destructive hover:underline text-xs"
                  >Remove</button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Upload className="w-6 h-6 mx-auto text-primary" />
                  <p className="text-sm font-medium">Drop a file here or click to upload</p>
                  <p className="text-xs text-muted-foreground flex items-center justify-center gap-3">
                    <span className="flex items-center gap-1"><FileText className="w-3 h-3"/> PDF · DOCX · TXT</span>
                    <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3"/> JPG · PNG</span>
                  </p>
                </div>
              )}
            </div>

            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste the suspicious job offer or recruiter message here..."
              className="min-h-40 bg-background/40 border-border resize-none font-mono text-sm"
              maxLength={5000}
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-muted-foreground">{message.length}/5000</span>
              <Button
                onClick={handleAnalyze}
                disabled={loading || !message.trim()}
                className="rounded-xl font-semibold text-white shadow-[var(--shadow-glow)] hover:scale-105 transition"
                style={{ background: "var(--gradient-primary)" }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><Eye className="w-4 h-4" /> Analyze with AI</span>
                )}
              </Button>
            </div>
            {error && <p className="text-destructive text-sm mt-3">{error}</p>}
          </div>

          <div className="lg:col-span-2 glass neon-border rounded-2xl p-6 shadow-[var(--shadow-card)] animate-fade-in-up">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> Live Status</h3>
            {loading ? (
              <div className="scan-overlay rounded-xl bg-background/40 border border-border p-6 h-48 flex items-center justify-center">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Scanning for threats...</p>
                </div>
              </div>
            ) : result ? (
              <ScanSummary result={result} />
            ) : (
              <div className="rounded-xl bg-background/40 border border-dashed border-border p-6 h-48 flex items-center justify-center text-center">
                <p className="text-sm text-muted-foreground">Run a scan to see real-time risk analysis here.</p>
              </div>
            )}
          </div>
        </section>

        {result && <ResultDetails result={result} />}

        <section id="history" className="glass neon-border rounded-2xl p-6 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2"><History className="w-5 h-5 text-primary" /> Scan History</h3>
            {history.length > 0 && (
              <button onClick={() => persist([])} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No scans yet. Your history will appear here.</p>
          ) : (
            <ul className="space-y-2">
              {history.map((h, i) => (
                <li key={i} className="rounded-xl bg-background/40 border border-border p-4 flex items-center justify-between gap-4 hover:border-primary/60 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{h.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(h.analyzedAt).toLocaleString()}</p>
                  </div>
                  <RiskBadge level={h.riskLevel} score={h.score} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="border-t border-border/50 mt-16 py-8 text-center text-xs text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="w-4 h-4 text-primary" />
          <span className="font-semibold text-foreground">FakeJob Shield</span>
        </div>
        Stay safe online · Built with AI threat intelligence · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function riskColor(level: AnalyzeResult["riskLevel"]) {
  switch (level) {
    case "Critical":
    case "High": return "var(--destructive)";
    case "Medium": return "var(--warning)";
    case "Low": return "var(--warning)";
    default: return "var(--success)";
  }
}

function RiskBadge({ level, score }: { level: AnalyzeResult["riskLevel"]; score: number }) {
  const color = riskColor(level);
  return (
    <div className="flex items-center gap-2 shrink-0">
      <span className="text-xs font-semibold px-2.5 py-1 rounded-full border" style={{ color, borderColor: color, backgroundColor: `color-mix(in oklab, ${color} 12%, transparent)` }}>
        {level}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{score}/100</span>
    </div>
  );
}

function ScanSummary({ result }: { result: AnalyzeResult }) {
  const color = riskColor(result.riskLevel);
  const Icon = result.isScam ? AlertTriangle : CheckCircle2;
  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="rounded-xl p-4 border" style={{ borderColor: color, backgroundColor: `color-mix(in oklab, ${color} 10%, transparent)` }}>
        <div className="flex items-center gap-3">
          <Icon className="w-8 h-8" style={{ color }} />
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Result</p>
            <p className="font-bold text-lg" style={{ color }}>
              {result.isScam ? "Scam Detected" : "Likely Safe"}
            </p>
          </div>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">Scam Score</span>
          <span className="tabular-nums font-semibold" style={{ color }}>{result.score}/100</span>
        </div>
        <div className="h-2 rounded-full bg-background/60 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${result.score}%`, backgroundColor: color }} />
        </div>
      </div>
      <RiskBadge level={result.riskLevel} score={result.score} />
    </div>
  );
}

function ResultDetails({ result }: { result: AnalyzeResult }) {
  return (
    <section className="grid md:grid-cols-2 gap-6 animate-fade-in-up">
      <div className="rounded-2xl bg-card border border-border p-6 shadow-[var(--shadow-card)] space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" /> AI Analysis Summary</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Detected Scam Words</p>
          {result.detectedWords.length === 0 ? (
            <p className="text-sm text-success">None detected ✓</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {result.detectedWords.map((w) => (
                <span key={w} className="text-xs px-2.5 py-1 rounded-full bg-destructive/15 text-destructive border border-destructive/30">
                  {w}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="rounded-2xl bg-card border border-border p-6 shadow-[var(--shadow-card)]">
        <h3 className="font-semibold flex items-center gap-2 mb-3"><Shield className="w-5 h-5 text-primary" /> Cybersecurity Safety Tips</h3>
        <ul className="space-y-2">
          {result.tips.map((tip, i) => (
            <li key={i} className="flex gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Code2, Layers, Shield, Zap } from "lucide-react";
import { ErrorInput } from "@/components/ErrorInput";
import { Header } from "@/components/Header";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { TranslationResult } from "@/components/TranslationResult";
import { useHistory } from "@/hooks/useHistory";
import { SAMPLE_ERRORS } from "@/lib/samples";
import type {
  HealthResponse,
  HistoryItem,
  LanguageId,
  SampleError,
  TranslationResult as TranslationData,
} from "@/lib/types";
import { DEFAULT_MAX_ERROR_LENGTH } from "@/lib/validation";

export default function HomePage() {
  const [errorText, setErrorText] = useState("");
  const [language, setLanguage] = useState<LanguageId>("auto");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationData | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse>({
    status: "ok",
    aiAvailable: false,
    aiProvider: "none",
    maxErrorLength: DEFAULT_MAX_ERROR_LENGTH,
  });

  const resultRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const { items: historyItems, addEntry, removeEntry, clearAll } = useHistory();

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthResponse | null) => {
        if (data?.status === "ok") setHealth(data);
      })
      .catch(() => {
        // Keep safe defaults
      });
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("emt_theme", next ? "dark" : "light");
    } catch {
      // Ignore storage failures
    }
  };

  const runTranslation = async (
    textToTranslate: string,
    selectedLang: LanguageId,
    snippet: string
  ) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) {
      setValidationError("Please paste an error message before translating.");
      return;
    }
    if (trimmed.length < 4) {
      setValidationError(
        "That looks too short to be an error message. Paste the full error line or stack trace."
      );
      return;
    }
    if (trimmed.length > health.maxErrorLength) {
      setValidationError(
        `Error message is too long (${trimmed.length.toLocaleString()} / ${health.maxErrorLength.toLocaleString()} chars). Trim extra stack frames and try again.`
      );
      return;
    }

    setValidationError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          error: trimmed,
          language: selectedLang,
          codeSnippet: snippet,
          preferAi: true,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setValidationError(
          typeof payload?.error === "string"
            ? payload.error
            : "Could not translate that error. Please check your input and try again."
        );
        return;
      }

      setResult(payload as TranslationData);
      addEntry(payload as TranslationData);
      window.requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setValidationError(
        "Network error while reaching the translator API. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sample: SampleError) => {
    setErrorText(sample.error);
    setLanguage(sample.language);
    setCodeSnippet(sample.codeSnippet ?? "");
    setValidationError(null);
    void runTranslation(sample.error, sample.language, sample.codeSnippet ?? "");
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast("Clipboard is empty.");
        return;
      }
      setErrorText(text);
      setValidationError(null);
      showToast("Pasted from clipboard.");
    } catch {
      showToast("Clipboard access blocked — press Ctrl+V inside the box.");
    }
  };

  const handleClear = () => {
    setErrorText("");
    setCodeSnippet("");
    setValidationError(null);
    setResult(null);
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setErrorText(item.rawError);
    setLanguage(item.language);
    setResult(item.result);
    setValidationError(null);
    window.requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        aiAvailable={health.aiAvailable}
        aiProvider={health.aiProvider}
        historyCount={historyItems.length}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenHistory={() => setHistoryOpen(true)}
        onReset={handleClear}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* Hero */}
        <div className="mb-7 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300">
            <Zap className="h-3.5 w-3.5" />
            <span>JS / TS · React · Python · Java · C/C++ · Rust · SQL · CLI</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl dark:text-white">
            Stop decoding cryptic stack traces.
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-stone-600 dark:text-slate-300">
            Paste any compiler or runtime error below to get a plain-English explanation, the exact file and line to open, a step-by-step fix checklist, and before/after code.
          </p>
        </div>

        {/* Workbench */}
        <ErrorInput
          errorText={errorText}
          language={language}
          codeSnippet={codeSnippet}
          maxErrorLength={health.maxErrorLength}
          isLoading={isLoading}
          validationError={validationError}
          samples={SAMPLE_ERRORS}
          onErrorTextChange={(val) => {
            setErrorText(val);
            if (validationError) setValidationError(null);
          }}
          onLanguageChange={setLanguage}
          onCodeSnippetChange={setCodeSnippet}
          onPaste={handlePaste}
          onClear={handleClear}
          onSelectSample={handleSelectSample}
          onSubmit={() => void runTranslation(errorText, language, codeSnippet)}
        />

        {/* Result */}
        <div ref={resultRef} className="mt-8 scroll-mt-20">
          {result ? (
            <TranslationResult
              result={result}
              onReset={handleClear}
              onCopyToast={showToast}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  icon: Code2,
                  title: "Plain-English summary",
                  desc: "Turns intimidating jargon and error codes into clear sentences and everyday analogies.",
                },
                {
                  icon: Layers,
                  title: "Culprit line highlighting",
                  desc: "Filters out noisy library frames and highlights the exact line inside your own code.",
                },
                {
                  icon: Shield,
                  title: "Actionable fix checklist",
                  desc: "Check off concrete steps, copy terminal commands, and compare before/after code.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-stone-200/80 bg-white/70 p-4 dark:border-slate-800/80 dark:bg-slate-900/40"
                >
                  <card.icon className="mb-2.5 h-5 w-5 text-amber-600 dark:text-amber-400" />
                  <h2 className="text-sm font-semibold text-stone-900 dark:text-white">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-slate-400">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-stone-200/80 py-6 text-center text-xs text-stone-500 dark:border-slate-800/80 dark:text-slate-500">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          Error Message Translator · History stays privately in your browser · Optional AI keys run server-side only
        </div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        items={historyItems}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleSelectHistory}
        onRemove={removeEntry}
        onClearAll={() => {
          clearAll();
          showToast("History cleared.");
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-stone-900"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

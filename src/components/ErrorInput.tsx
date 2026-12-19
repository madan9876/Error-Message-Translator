"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Loader2,
  Trash2,
} from "lucide-react";
import type { LanguageId, SampleError } from "@/lib/types";
import { LANGUAGE_OPTIONS, MAX_CODE_SNIPPET_LENGTH } from "@/lib/validation";
import { SampleChips } from "./SampleChips";

interface ErrorInputProps {
  errorText: string;
  language: LanguageId;
  codeSnippet: string;
  maxErrorLength: number;
  isLoading: boolean;
  validationError: string | null;
  samples: SampleError[];
  onErrorTextChange: (value: string) => void;
  onLanguageChange: (value: LanguageId) => void;
  onCodeSnippetChange: (value: string) => void;
  onPaste: () => void;
  onClear: () => void;
  onSelectSample: (sample: SampleError) => void;
  onSubmit: () => void;
}

export function ErrorInput({
  errorText,
  language,
  codeSnippet,
  maxErrorLength,
  isLoading,
  validationError,
  samples,
  onErrorTextChange,
  onLanguageChange,
  onCodeSnippetChange,
  onPaste,
  onClear,
  onSelectSample,
  onSubmit,
}: ErrorInputProps) {
  const [showSnippet, setShowSnippet] = useState(false);

  const charCount = errorText.length;
  const nearLimit = charCount > maxErrorLength * 0.85;
  const overLimit = charCount > maxErrorLength;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <section
      aria-label="Error input workbench"
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#161b22]"
    >
      {/* Controls row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor="language-select"
            className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400"
          >
            Language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as LanguageId)}
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPaste}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>Paste</span>
          </button>
          {errorText.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* High-contrast terminal-inspired paste area */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-[#14171d] shadow-inner focus-within:border-amber-400/80 focus-within:ring-2 focus-within:ring-amber-400/20 dark:border-slate-700 dark:bg-[#0d1117]">
        <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 font-mono text-slate-400">stderr / stack-trace</span>
          </div>
          <span
            className={`font-mono ${
              overLimit
                ? "font-semibold text-rose-400"
                : nearLimit
                ? "text-amber-400"
                : "text-slate-500"
            }`}
          >
            {charCount.toLocaleString()} / {maxErrorLength.toLocaleString()}
          </span>
        </div>

        <textarea
          id="error-input"
          value={errorText}
          onChange={(e) => onErrorTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={6}
          spellCheck={false}
          placeholder={`Paste your scary compiler or runtime error here...\n\nExample:\nTypeError: Cannot read properties of undefined (reading 'name')\n    at renderGreeting (src/components/ProfileCard.tsx:18:24)`}
          className="code-scroll w-full resize-y bg-transparent px-4 py-3.5 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      {/* Validation error message */}
      {validationError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Optional code snippet drawer */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowSnippet((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 transition hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {showSnippet ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          <span>
            Add failing code snippet (optional)
            {codeSnippet.trim() && !showSnippet ? " · attached" : ""}
          </span>
        </button>

        {showSnippet && (
          <div className="mt-2">
            <textarea
              value={codeSnippet}
              onChange={(e) =>
                onCodeSnippetChange(e.target.value.slice(0, MAX_CODE_SNIPPET_LENGTH))
              }
              rows={4}
              spellCheck={false}
              placeholder="Paste the few lines of code around the failing line for richer AI context..."
              className="code-scroll w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500"
            />
          </div>
        )}
      </div>

      {/* Action row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="hidden items-center gap-1.5 text-xs text-stone-400 sm:inline-flex dark:text-slate-500">
          Press
          <kbd className="rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Ctrl
          </kbd>
          +
          <kbd className="rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Enter
          </kbd>
          to translate
        </span>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || overLimit}
          className="ml-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55 sm:w-auto dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Translating…</span>
            </>
          ) : (
            <>
              <span>Translate Error</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <SampleChips samples={samples} onSelect={onSelectSample} disabled={isLoading} />
    </section>
  );
}

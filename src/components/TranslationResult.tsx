"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { TranslationResult as TranslationData } from "@/lib/types";
import { CodeDiff } from "./CodeDiff";
import { InlineProse } from "./InlineProse";
import { StackTraceView } from "./StackTraceView";

interface TranslationResultProps {
  result: TranslationData;
  onReset: () => void;
  onCopyToast: (message: string) => void;
}

const SEVERITY_BADGE: Record<
  TranslationData["severity"],
  { label: string; className: string }
> = {
  high: {
    label: "Crash / Blocker",
    className:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300",
  },
  medium: {
    label: "Bug / Type Error",
    className:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300",
  },
  low: {
    label: "Easy Fix / Warning",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  config: {
    label: "Environment / Config",
    className:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300",
  },
};

function toMarkdown(result: TranslationData): string {
  const lines: string[] = [
    `# ${result.languageLabel}: ${result.errorType}`,
    `**Summary:** ${result.headline}`,
    "",
    result.plainEnglish,
    "",
    "## Exact Fix Steps",
    ...result.fixSteps.map((step, idx) => {
      const extra = step.command
        ? `\n\`\`\`bash\n${step.command}\n\`\`\``
        : step.code
        ? `\n\`\`\`\n${step.code}\n\`\`\``
        : "";
      return `${idx + 1}. **${step.title}** — ${step.detail}${extra}`;
    }),
  ];
  if (result.codeExample) {
    lines.push(
      "",
      "## Before → After",
      "```" + result.codeExample.language,
      "// Before",
      result.codeExample.before,
      "",
      "// After",
      result.codeExample.after,
      "```"
    );
  }
  return lines.join("\n");
}

export function TranslationResult({
  result,
  onReset,
  onCopyToast,
}: TranslationResultProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const severity = SEVERITY_BADGE[result.severity];
  const completedCount = Object.values(checkedSteps).filter(Boolean).length;

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const copyText = async (text: string, label: string, cmdKey?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (cmdKey) {
        setCopiedCmd(cmdKey);
        setTimeout(() => setCopiedCmd(null), 1600);
      }
      onCopyToast(label);
    } catch {
      onCopyToast("Clipboard unavailable — select and copy manually.");
    }
  };

  return (
    <article className="animate-slide-up space-y-5">
      {result.warning && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{result.warning}</span>
        </div>
      )}

      {/* Main Plain-English Summary Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-[#161b22]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-slate-100 dark:text-stone-900">
              {result.languageLabel}
            </span>
            <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-xs font-semibold text-stone-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
              {result.errorCode ? `${result.errorType} · ${result.errorCode}` : result.errorType}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${severity.className}`}
            >
              {severity.label}
            </span>
            {result.engine !== "local" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {result.engine === "gemini" ? "Gemini" : "AI"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => copyText(toMarkdown(result), "Copied explanation as Markdown!")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Markdown</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-white">
          {result.headline}
        </h2>

        <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-950/20">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            Plain-English Translation
          </div>
          <p className="text-[15px] leading-relaxed text-stone-800 dark:text-slate-100">
            <InlineProse text={result.plainEnglish} />
          </p>
          {result.analogy && (
            <p className="mt-2.5 flex items-start gap-1.5 text-xs italic text-amber-900/90 dark:text-amber-200/90">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{result.analogy}</span>
            </p>
          )}
        </div>

        {/* Extracted key details grid */}
        {result.details.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {result.details.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="rounded-xl border border-stone-200/90 bg-stone-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                  {item.label}
                </div>
                <div
                  className={`mt-0.5 truncate font-mono text-xs font-semibold ${
                    item.highlight
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-stone-800 dark:text-slate-200"
                  }`}
                  title={item.value}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Why it happened */}
        {result.whatHappened.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              What actually happened
            </h3>
            <ul className="space-y-1.5 text-sm text-stone-700 dark:text-slate-300">
              {result.whatHappened.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span className="leading-relaxed">
                    <InlineProse text={point} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Stack trace breakdown */}
      {result.stackFrames.length > 0 && (
        <StackTraceView frames={result.stackFrames} culpritFrame={result.culpritFrame} />
      )}

      {/* Exact Fix Steps Checklist */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-[#161b22]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <Wrench className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-stone-900 dark:text-white">
              Exact Fix Steps
            </h3>
          </div>
          <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {completedCount} / {result.fixSteps.length} completed
          </span>
        </div>

        <ol className="space-y-3">
          {result.fixSteps.map((step, index) => {
            const checked = Boolean(checkedSteps[index]);
            return (
              <li
                key={index}
                className={`rounded-xl border p-4 transition ${
                  checked
                    ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-800/50 dark:bg-emerald-950/20"
                    : "border-stone-200 bg-stone-50/50 dark:border-slate-800 dark:bg-slate-900/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleStep(index)}
                    aria-label={`Mark step ${index + 1} ${checked ? "incomplete" : "complete"}`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                      checked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-stone-300 bg-white text-stone-700 hover:border-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {checked ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h4
                      className={`text-sm font-semibold ${
                        checked
                          ? "text-stone-500 line-through dark:text-slate-400"
                          : "text-stone-900 dark:text-white"
                      }`}
                    >
                      {step.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-slate-300">
                      <InlineProse text={step.detail} />
                    </p>

                    {step.command && (
                      <div className="mt-2.5 flex items-center justify-between gap-2 overflow-hidden rounded-lg border border-stone-800 bg-[#14171d] px-3 py-2">
                        <code className="code-scroll overflow-x-auto font-mono text-xs text-emerald-300">
                          $ {step.command}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(step.command!, "Command copied!", `cmd-${index}`)
                          }
                          className="shrink-0 rounded-md px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          {copiedCmd === `cmd-${index}` ? "Copied" : "Copy"}
                        </button>
                      </div>
                    )}

                    {step.code && (
                      <div className="mt-2.5 overflow-hidden rounded-lg border border-stone-800 bg-[#14171d]">
                        <div className="flex items-center justify-end border-b border-white/10 px-3 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              copyText(step.code!, "Snippet copied!", `code-${index}`)
                            }
                            className="text-[11px] font-medium text-slate-400 transition hover:text-white"
                          >
                            {copiedCmd === `code-${index}` ? "Copied" : "Copy snippet"}
                          </button>
                        </div>
                        <pre className="code-scroll overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-100">
                          <code>{step.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Before / After Code Diff */}
      {result.codeExample && <CodeDiff example={result.codeExample} />}

      {/* Prevention tips + Helpful links */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {result.preventionTips.length > 0 && (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-[#161b22]">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>How to prevent it next time</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
              {result.preventionTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <InlineProse text={tip} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-[#161b22]">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-300">
            <ExternalLink className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>Docs &amp; Still Stuck?</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {result.docLinks.map((link, idx) => (
              <a
                key={`${link.url}-${idx}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-stone-200/80 bg-stone-50/70 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-amber-300 hover:bg-amber-50/50 hover:text-amber-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-amber-500/40 dark:hover:text-amber-300"
              >
                <span className="truncate">{link.label}</span>
                <ExternalLink className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

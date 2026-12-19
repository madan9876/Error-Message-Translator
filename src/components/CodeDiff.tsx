"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { CodeExample } from "@/lib/types";

interface CodeDiffProps {
  example: CodeExample;
}

export function CodeDiff({ example }: CodeDiffProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAfter = async () => {
    try {
      await navigator.clipboard.writeText(example.after);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-semibold text-stone-700 dark:text-slate-200">
          {example.label || "Before → After Fix"}
        </span>
        <span className="rounded-md bg-stone-200/70 px-2 py-0.5 font-mono text-[10px] uppercase text-stone-600 dark:bg-slate-800 dark:text-slate-400">
          {example.language}
        </span>
      </div>

      <div className="grid grid-cols-1 divide-y divide-stone-200 md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-slate-800">
        <div className="bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center justify-between px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            <span>− Buggy pattern</span>
          </div>
          <pre className="code-scroll overflow-x-auto px-4 pb-4 pt-1 font-mono text-xs leading-relaxed text-rose-950 dark:text-rose-100">
            <code>{example.before}</code>
          </pre>
        </div>

        <div className="bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <span>+ Fixed pattern</span>
            <button
              type="button"
              onClick={handleCopyAfter}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-sans text-[11px] font-medium normal-case tracking-normal text-emerald-700 transition hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy fix
                </>
              )}
            </button>
          </div>
          <pre className="code-scroll overflow-x-auto px-4 pb-4 pt-1 font-mono text-xs leading-relaxed text-emerald-950 dark:text-emerald-100">
            <code>{example.after}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

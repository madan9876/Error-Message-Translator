"use client";

import type { SampleError } from "@/lib/types";

interface SampleChipsProps {
  samples: SampleError[];
  onSelect: (sample: SampleError) => void;
  disabled?: boolean;
}

const BADGE_STYLES: Record<string, string> = {
  JS: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300",
  React: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  TS: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
  Py: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  Rust: "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300",
  Java: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
  CLI: "bg-stone-200 text-stone-700 dark:bg-slate-700 dark:text-slate-200",
  SQL: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
};

export function SampleChips({ samples, onSelect, disabled }: SampleChipsProps) {
  return (
    <div className="mt-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-slate-400">
        <span>Try an example:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(sample)}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50/60 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-500/50 dark:hover:bg-slate-800"
          >
            <span
              className={`rounded px-1 py-0.5 font-mono text-[10px] font-semibold ${
                BADGE_STYLES[sample.badge] ?? BADGE_STYLES.CLI
              }`}
            >
              {sample.badge}
            </span>
            <span>{sample.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

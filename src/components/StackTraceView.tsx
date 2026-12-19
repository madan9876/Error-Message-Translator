"use client";

import { useState } from "react";
import { FileCode2, Layers } from "lucide-react";
import type { StackFrame } from "@/lib/types";

interface StackTraceViewProps {
  frames: StackFrame[];
  culpritFrame?: StackFrame;
}

export function StackTraceView({ frames, culpritFrame }: StackTraceViewProps) {
  const [showInternal, setShowInternal] = useState(false);

  if (frames.length === 0) return null;

  const internalCount = frames.filter((f) => f.isInternal).length;
  const visibleFrames = showInternal ? frames : frames.filter((f) => !f.isInternal);
  const displayFrames = visibleFrames.length > 0 ? visibleFrames : frames;

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-300">
          <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>Stack Trace Breakdown</span>
        </div>

        {internalCount > 0 && visibleFrames.length > 0 && (
          <button
            type="button"
            onClick={() => setShowInternal((prev) => !prev)}
            className="text-xs font-medium text-amber-700 hover:underline dark:text-amber-400"
          >
            {showInternal
              ? `Hide ${internalCount} library frame${internalCount === 1 ? "" : "s"}`
              : `Show ${internalCount} hidden library frame${internalCount === 1 ? "" : "s"}`}
          </button>
        )}
      </div>

      <ul className="space-y-1.5">
        {displayFrames.map((frame, index) => {
          const isCulprit = culpritFrame?.raw === frame.raw;
          return (
            <li
              key={`${frame.raw}-${index}`}
              className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 font-mono text-xs ${
                isCulprit
                  ? "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100"
                  : frame.isInternal
                  ? "border-transparent bg-transparent text-stone-400 dark:text-slate-500"
                  : "border-stone-200/80 bg-white text-stone-700 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300"
              }`}
            >
              <FileCode2
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  isCulprit ? "text-amber-600 dark:text-amber-400" : "opacity-60"
                }`}
              />
              <div className="min-w-0 flex-1 break-all">
                {frame.file ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {isCulprit && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                        Start here
                      </span>
                    )}
                    <span className="font-semibold">
                      {frame.file}
                      {frame.line ? `:${frame.line}` : ""}
                      {frame.column ? `:${frame.column}` : ""}
                    </span>
                    {frame.fn && (
                      <span className="text-[11px] opacity-75">in {frame.fn}</span>
                    )}
                  </div>
                ) : (
                  <span>{frame.raw}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

"use client";

import { Cpu, History, Moon, Sparkles, Sun, Terminal } from "lucide-react";

interface HeaderProps {
  aiAvailable: boolean;
  aiProvider: "gemini" | "openai" | "none";
  historyCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenHistory: () => void;
  onReset: () => void;
}

export function Header({
  aiAvailable,
  aiProvider,
  historyCount,
  isDark,
  onToggleTheme,
  onOpenHistory,
  onReset,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#f7f6f2]/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0d1117]/85">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onReset}
          className="group flex items-center gap-3 text-left focus:outline-none"
          aria-label="Error Message Translator Home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-400 shadow-sm transition-transform group-hover:scale-105 dark:bg-amber-400 dark:text-stone-950">
            <Terminal className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-stone-900 sm:text-base dark:text-white">
              Error Message Translator
            </span>
            <span className="hidden text-xs text-stone-500 sm:block dark:text-slate-400">
              Scary stack traces → plain English &amp; exact fixes
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
              aiAvailable
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-stone-200 bg-white text-stone-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
            }`}
            title={
              aiAvailable
                ? `Server-side ${aiProvider === "gemini" ? "Gemini" : "OpenAI-compatible"} AI enhancement is active`
                : "Running on built-in offline pattern engine (optional AI keys can be configured in .env.local)"
            }
          >
            {aiAvailable ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : (
              <Cpu className="h-3.5 w-3.5" />
            )}
            <span>{aiAvailable ? `AI Enhanced (${aiProvider})` : "Smart Local Engine"}</span>
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 shadow-xs transition hover:border-stone-300 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Open translation history"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 shadow-xs transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}

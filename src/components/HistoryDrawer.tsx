"use client";

import { Clock, Trash2, X } from "lucide-react";
import type { HistoryItem } from "@/lib/types";

interface HistoryDrawerProps {
  open: boolean;
  items: HistoryItem[];
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function HistoryDrawer({
  open,
  items,
  onClose,
  onSelect,
  onRemove,
  onClearAll,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Translation history">
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#161b22]">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <h2 className="text-sm font-bold text-stone-900 dark:text-white">
              Recent Translations
            </h2>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-slate-800 dark:text-slate-300">
              {items.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close history"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-2xl bg-stone-100 p-4 text-stone-400 dark:bg-slate-800 dark:text-slate-500">
                <Clock className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-stone-700 dark:text-slate-200">
                No translations saved yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-stone-500 dark:text-slate-400">
                Every error you translate is saved locally in your browser so you can jump back to it anytime.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="group relative rounded-xl border border-stone-200 bg-stone-50/70 transition hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-amber-500/40 dark:hover:bg-slate-800/80"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="w-full p-3.5 pr-10 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-stone-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-stone-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.languageLabel}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                        {item.errorType}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs font-medium text-stone-800 dark:text-slate-100">
                      {item.headline}
                    </p>
                    <p className="mt-1.5 text-[11px] text-stone-400 dark:text-slate-500">
                      {formatTime(item.createdAt)}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(item.id);
                    }}
                    className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-stone-400 opacity-70 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    aria-label="Delete history entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 p-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClearAll}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              Clear all history
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

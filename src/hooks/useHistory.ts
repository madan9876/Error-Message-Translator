"use client";

import { useCallback, useEffect, useState } from "react";
import type { HistoryItem, TranslationResult } from "@/lib/types";

const STORAGE_KEY = "emt_history_v1";
const MAX_HISTORY_ITEMS = 25;

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, MAX_HISTORY_ITEMS));
        }
      }
    } catch {
      // Ignore corrupt localStorage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((next: HistoryItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota full or blocked
    }
  }, []);

  const addEntry = useCallback(
    (result: TranslationResult) => {
      const entry: HistoryItem = {
        id: result.id,
        createdAt: result.createdAt,
        language: result.detectedLanguage,
        languageLabel: result.languageLabel,
        errorType: result.errorType,
        headline: result.headline,
        rawError: result.rawError,
        result,
      };
      setItems((prev) => {
        const deduped = prev.filter(
          (item) => item.rawError.trim() !== result.rawError.trim()
        );
        const next = [entry, ...deduped].slice(0, MAX_HISTORY_ITEMS);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota issues
        }
        return next;
      });
    },
    []
  );

  const removeEntry = useCallback(
    (id: string) => {
      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage issues
        }
        return next;
      });
    },
    []
  );

  const clearAll = useCallback(() => {
    persist([]);
  }, [persist]);

  return { items, hydrated, addEntry, removeEntry, clearAll };
}

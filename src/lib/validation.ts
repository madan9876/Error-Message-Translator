import { z } from "zod";
import type { LanguageId } from "./types";

export const LANGUAGE_OPTIONS: Array<{ value: LanguageId; label: string; short: string }> = [
  { value: "auto", label: "Auto-detect", short: "Auto" },
  { value: "javascript", label: "JavaScript", short: "JS" },
  { value: "typescript", label: "TypeScript", short: "TS" },
  { value: "react", label: "React / Next.js", short: "React" },
  { value: "python", label: "Python", short: "Python" },
  { value: "java", label: "Java / Kotlin", short: "Java" },
  { value: "c-cpp", label: "C / C++", short: "C/C++" },
  { value: "rust", label: "Rust", short: "Rust" },
  { value: "sql", label: "SQL / Database", short: "SQL" },
  { value: "git-shell", label: "Git / Shell / Network", short: "CLI" },
];

export const DEFAULT_MAX_ERROR_LENGTH = 12000;
export const MAX_CODE_SNIPPET_LENGTH = 6000;

export const languageSchema = z.enum([
  "auto",
  "javascript",
  "typescript",
  "react",
  "python",
  "java",
  "c-cpp",
  "rust",
  "sql",
  "git-shell",
]);

export function createTranslateRequestSchema(maxErrorLength = DEFAULT_MAX_ERROR_LENGTH) {
  return z.object({
    error: z
      .string({ required_error: "Please paste an error message to translate." })
      .transform((val) => val.trim())
      .refine((val) => val.length > 0, {
        message: "Please paste an error message to translate.",
      })
      .refine((val) => val.length >= 4, {
        message: "That looks too short to be an error message. Paste the full error line or stack trace.",
      })
      .refine((val) => val.length <= maxErrorLength, {
        message: `Error message exceeds the ${maxErrorLength.toLocaleString()}-character limit. Trim repeated stack frames and try again.`,
      }),
    language: languageSchema.optional().default("auto"),
    codeSnippet: z
      .string()
      .max(MAX_CODE_SNIPPET_LENGTH, `Code snippet must be ${MAX_CODE_SNIPPET_LENGTH.toLocaleString()} characters or fewer.`)
      .optional()
      .default(""),
    preferAi: z.boolean().optional().default(true),
  });
}

export function getLanguageLabel(lang: Exclude<LanguageId, "auto">): string {
  return LANGUAGE_OPTIONS.find((item) => item.value === lang)?.label ?? "General";
}

export function safeExternalUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildSearchLinks(query: string): Array<{ label: string; url: string }> {
  const encoded = encodeURIComponent(query.slice(0, 140));
  return [
    {
      label: "Search Stack Overflow",
      url: `https://stackoverflow.com/search?q=${encoded}`,
    },
    {
      label: "Search GitHub Issues",
      url: `https://github.com/search?q=${encoded}&type=issues`,
    },
    {
      label: "Search Google",
      url: `https://www.google.com/search?q=${encoded}`,
    },
  ];
}

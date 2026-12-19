import { randomUUID } from "crypto";
import { ALL_ERROR_PATTERNS } from "./patterns";
import { parseStackTrace } from "./stack-parser";
import type { ExtractedDetail, LanguageId, SeverityLevel, TranslationResult } from "./types";
import { buildSearchLinks, getLanguageLabel } from "./validation";

function detectLanguage(rawError: string, hint?: LanguageId): Exclude<LanguageId, "auto"> {
  if (hint && hint !== "auto") return hint;
  const text = rawError.toLowerCase();

  if (/(hydration|use client|react-dom|too many re-renders|invalid hook call|unique "key" prop)/.test(text)) {
    return "react";
  }
  if (/error\s+ts\d{4}|ts\d{4}:/.test(text)) {
    return "typescript";
  }
  if (/(traceback \(most recent call last\)|modulenotfounderror|keyerror|indentationerror|attributeerror|nameerror: name |file ".*\.py", line \d+)/.test(text)) {
    return "python";
  }
  if (/(error\[e\d{4}\]|rustc|borrow checker|moved value|--> .*\.rs:\d+)/.test(text)) {
    return "rust";
  }
  if (/(nullpointerexception|arrayindexoutofboundsexception|cannot find symbol|at .+\.java:\d+)/.test(text)) {
    return "java";
  }
  if (/(segmentation fault|sigsegv|undefined reference to|gcc|g\+\+|clang)/.test(text)) {
    return "c-cpp";
  }
  if (/(violates unique constraint|foreign key constraint|syntax error at or near|column .* does not exist|sqlite|postgres|mysql)/.test(text)) {
    return "sql";
  }
  if (/(eaddrinuse|econnrefused|enoent|eacces|non-fast-forward|fatal: |permission denied)/.test(text)) {
    return "git-shell";
  }
  if (/(typeerror:|referenceerror:|syntaxerror:|rangeerror:|cors|module_not_found|node:internal)/.test(text)) {
    return "javascript";
  }

  return "javascript";
}

function extractGenericErrorType(rawError: string): { errorType: string; errorCode?: string; summaryLine: string } {
  const lines = rawError
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const primary =
    lines.find((line) => /(error|exception|fatal|panic|failed)/i.test(line)) ??
    lines[0] ??
    "Runtime Error";

  const codeMatch = primary.match(/\b(TS\d{4}|E\d{4}|ERR_[A-Z0-9_]+|EADDRINUSE|ECONNREFUSED|ENOENT|EACCES|SIGSEGV|401|403|404|500)\b/);
  const typeMatch = primary.match(/^([A-Za-z][A-Za-z0-9_]*(?:Error|Exception|Warning)):/);

  return {
    errorType: typeMatch?.[1] ?? (codeMatch ? `Error (${codeMatch[1]})` : "Compiler / Runtime Error"),
    errorCode: codeMatch?.[1],
    summaryLine: primary.slice(0, 180),
  };
}

function extractQuotedTokens(rawError: string): string[] {
  const matches = rawError.match(/['"`]([A-Za-z0-9_./:@-]{2,48})['"`]/g) ?? [];
  const cleaned = matches
    .map((token) => token.slice(1, -1))
    .filter((token) => token.length >= 2 && !/^(http|https|utf-8|true|false)$/i.test(token));
  return Array.from(new Set(cleaned)).slice(0, 4);
}

function inferSeverity(rawError: string): SeverityLevel {
  const lower = rawError.toLowerCase();
  if (/(warning|deprecated|missing.*key|implicit.*any|indentation)/.test(lower)) return "low";
  if (/(eaddrinuse|cors|env|permission|eacces|401|403)/.test(lower)) return "config";
  if (/(segfault|nullpointer|hydration|econnrefused|crash|fatal|cannot read propert)/.test(lower)) return "high";
  return "medium";
}

export function translateWithLocalEngine(rawError: string, languageHint: LanguageId = "auto"): TranslationResult {
  const normalized = rawError.trim();
  const { frames, culpritFrame } = parseStackTrace(normalized);
  const detectedLanguage = detectLanguage(normalized, languageHint);
  const languageLabel = getLanguageLabel(detectedLanguage);

  // Check patterns prioritizing the user's selected language when provided
  const orderedPatterns =
    languageHint !== "auto"
      ? [
          ...ALL_ERROR_PATTERNS.filter((p) => p.language === languageHint),
          ...ALL_ERROR_PATTERNS.filter((p) => p.language !== languageHint),
        ]
      : ALL_ERROR_PATTERNS;

  for (const pattern of orderedPatterns) {
    const match = normalized.match(pattern.regex);
    if (!match) continue;

    const built = pattern.build(match, normalized);
    const details: ExtractedDetail[] = [...(built.details ?? [])];

    if (culpritFrame?.file && !details.some((d) => d.label === "Likely location")) {
      const loc = `${culpritFrame.file}${culpritFrame.line ? `:${culpritFrame.line}` : ""}${
        culpritFrame.column ? `:${culpritFrame.column}` : ""
      }`;
      details.push({ label: "Likely location", value: loc, highlight: true });
    }

    const searchLinks = buildSearchLinks(`${pattern.languageLabel} ${pattern.errorCode ?? pattern.errorType} ${built.headline}`);
    const docLinks = [...(built.docLinks ?? []), ...searchLinks];

    return {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      engine: "local",
      confidence: "high",
      detectedLanguage: languageHint === "auto" ? pattern.language : languageHint,
      languageLabel: languageHint === "auto" ? pattern.languageLabel : getLanguageLabel(languageHint),
      errorType: pattern.errorType,
      errorCode: pattern.errorCode,
      severity: pattern.severity,
      headline: built.headline,
      plainEnglish: built.plainEnglish,
      analogy: built.analogy,
      whatHappened: built.whatHappened,
      details,
      stackFrames: frames,
      culpritFrame,
      fixSteps: built.fixSteps,
      codeExample: built.codeExample,
      preventionTips: built.preventionTips,
      docLinks,
      rawError: normalized,
    };
  }

  // Smart heuristic fallback when no specific pattern matches
  const generic = extractGenericErrorType(normalized);
  const tokens = extractQuotedTokens(normalized);
  const locationText = culpritFrame?.file
    ? `${culpritFrame.file}${culpritFrame.line ? `:${culpritFrame.line}` : ""}${
        culpritFrame.column ? `:${culpritFrame.column}` : ""
      }`
    : undefined;

  const details: ExtractedDetail[] = [];
  if (generic.errorCode) details.push({ label: "Error code", value: generic.errorCode, highlight: true });
  if (locationText) details.push({ label: "Likely location", value: locationText, highlight: true });
  if (tokens.length > 0) details.push({ label: "Key identifiers", value: tokens.join(", ") });

  const searchQuery = `${languageLabel} ${generic.errorCode ?? generic.errorType} ${generic.summaryLine}`;

  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    engine: "local",
    confidence: "medium",
    detectedLanguage,
    languageLabel,
    errorType: generic.errorType,
    errorCode: generic.errorCode,
    severity: inferSeverity(normalized),
    headline: generic.summaryLine.length > 96 ? `${generic.summaryLine.slice(0, 93)}...` : generic.summaryLine,
    plainEnglish: `This looks like a **${languageLabel} ${generic.errorType}**${
      locationText ? ` originating near \`${locationText}\`` : ""
    }. The exact message wasn't in our instant offline pattern catalog, so here's a focused breakdown and step-by-step debugging checklist extracted from your error output.`,
    whatHappened: [
      `Primary message: \`${generic.summaryLine}\`.`,
      ...(tokens.length > 0
        ? [`Key symbols mentioned in the error: ${tokens.map((t) => `\`${t}\``).join(", ")}. Check spelling, types, and initialization for each.`]
        : []),
      ...(culpritFrame
        ? [`The first frame pointing at your own code is \`${culpritFrame.raw}\`.`]
        : ["No file/line stack frame was detected—paste the full stack trace if available for pinpoint highlighting."]),
    ],
    details,
    stackFrames: frames,
    culpritFrame,
    fixSteps: [
      {
        title: locationText ? `Open ${locationText}` : "Locate the first line belonging to your code",
        detail: "Skip framework/library internals (like `node_modules`) and read the top frame in your own project files.",
      },
      {
        title: tokens.length > 0 ? `Inspect ${tokens.slice(0, 2).join(" and ")}` : "Check inputs, types, and null values on that line",
        detail: "Log the exact values and types directly above the failing line to verify they match what the operation expects.",
      },
      {
        title: "Search the exact error phrase (minus local paths/IDs)",
        detail: "Use the quick search links below—strip out your personal file paths so you match existing answers immediately.",
      },
      {
        title: "Enable AI-enhanced mode for custom edge-case errors",
        detail: "Add `GEMINI_API_KEY` or `OPENAI_API_KEY` to `.env.local` for deep LLM-powered analysis of arbitrary stack traces and code snippets.",
      },
    ],
    preventionTips: [
      "Copy the full stack trace (not just the last line) whenever debugging—it cuts fix time in half.",
      "Reproduce with the smallest possible input to isolate whether the bug is data-related or logic-related.",
    ],
    docLinks: buildSearchLinks(searchQuery),
    rawError: normalized,
  };
}

import { randomUUID } from "crypto";
import { z } from "zod";
import { parseStackTrace } from "./stack-parser";
import type { LanguageId, TranslationResult } from "./types";
import { buildSearchLinks, getLanguageLabel, safeExternalUrl } from "./validation";

const aiResponseSchema = z.object({
  detectedLanguage: z.enum([
    "javascript",
    "typescript",
    "react",
    "python",
    "java",
    "c-cpp",
    "rust",
    "sql",
    "git-shell",
  ]),
  languageLabel: z.string().min(1).max(40),
  errorType: z.string().min(1).max(80),
  errorCode: z.string().max(40).optional(),
  severity: z.enum(["high", "medium", "low", "config"]),
  headline: z.string().min(1).max(160),
  plainEnglish: z.string().min(1).max(1000),
  analogy: z.string().max(400).optional(),
  whatHappened: z.array(z.string()).min(1).max(6),
  details: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        highlight: z.boolean().optional(),
      })
    )
    .max(8)
    .optional(),
  fixSteps: z
    .array(
      z.object({
        title: z.string(),
        detail: z.string(),
        command: z.string().optional(),
        code: z.string().optional(),
      })
    )
    .min(1)
    .max(7),
  codeExample: z
    .object({
      label: z.string().optional(),
      before: z.string(),
      after: z.string(),
      language: z.string(),
    })
    .optional(),
  preventionTips: z.array(z.string()).max(5).optional(),
  docLinks: z
    .array(
      z.object({
        label: z.string(),
        url: z.string(),
      })
    )
    .max(4)
    .optional(),
});

export function getConfiguredAiProvider(): "gemini" | "openai" | "none" {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && geminiKey !== "your_gemini_api_key_here") {
    return "gemini";
  }
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey && openaiKey !== "your_openai_api_key_here") {
    return "openai";
  }
  return "none";
}

function buildPrompt(rawError: string, language: LanguageId, codeSnippet?: string): string {
  const parts = [
    "You are a friendly senior software engineer explaining a scary compiler or runtime error to a developer.",
    "Respond ONLY with valid JSON matching this exact schema (no markdown fences, no commentary):",
    `{
  "detectedLanguage": "javascript|typescript|react|python|java|c-cpp|rust|sql|git-shell",
  "languageLabel": "human readable label",
  "errorType": "concise error name",
  "errorCode": "optional short code",
  "severity": "high|medium|low|config",
  "headline": "short plain-English summary (under 12 words)",
  "plainEnglish": "1-3 crystal clear sentences in plain English",
  "analogy": "optional short everyday analogy",
  "whatHappened": ["bullet 1", "bullet 2"],
  "details": [{"label": "string", "value": "string", "highlight": true}],
  "fixSteps": [{"title": "action title", "detail": "exact steps", "command": "optional cli", "code": "optional snippet"}],
  "codeExample": {"label": "optional label", "before": "buggy snippet", "after": "fixed snippet", "language": "lang"},
  "preventionTips": ["tip 1", "tip 2"],
  "docLinks": [{"label": "official doc title", "url": "https://..."}]
}`,
    `Language hint: ${language}`,
    `Error message:\n${rawError}`,
  ];
  if (codeSnippet?.trim()) {
    parts.push(`Optional user code snippet:\n${codeSnippet.trim()}`);
  }
  return parts.join("\n\n");
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(unfenced);
}

function finalizeAiResult(
  parsed: z.infer<typeof aiResponseSchema>,
  provider: "gemini" | "openai",
  rawError: string
): TranslationResult {
  const { frames, culpritFrame } = parseStackTrace(rawError);
  const validDocs = (parsed.docLinks ?? [])
    .map((doc) => {
      const safe = safeExternalUrl(doc.url);
      return safe ? { label: doc.label, url: safe } : null;
    })
    .filter((item): item is { label: string; url: string } => item !== null);

  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    engine: provider,
    confidence: "high",
    detectedLanguage: parsed.detectedLanguage,
    languageLabel: parsed.languageLabel || getLanguageLabel(parsed.detectedLanguage),
    errorType: parsed.errorType,
    errorCode: parsed.errorCode,
    severity: parsed.severity,
    headline: parsed.headline,
    plainEnglish: parsed.plainEnglish,
    analogy: parsed.analogy,
    whatHappened: parsed.whatHappened,
    details: parsed.details ?? [],
    stackFrames: frames,
    culpritFrame,
    fixSteps: parsed.fixSteps,
    codeExample: parsed.codeExample,
    preventionTips: parsed.preventionTips ?? [],
    docLinks: [...validDocs, ...buildSearchLinks(`${parsed.languageLabel} ${parsed.errorCode ?? parsed.errorType} ${parsed.headline}`)],
    rawError,
  };
}

export async function translateWithAi(
  rawError: string,
  language: LanguageId,
  codeSnippet?: string
): Promise<TranslationResult | null> {
  const provider = getConfiguredAiProvider();
  if (provider === "none") return null;

  const prompt = buildPrompt(rawError, language, codeSnippet);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY!.trim();
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
          signal: controller.signal,
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof text !== "string") return null;
      const parsed = aiResponseSchema.safeParse(extractJsonObject(text));
      if (!parsed.success) return null;
      return finalizeAiResult(parsed.data, "gemini", rawError);
    }

    const apiKey = process.env.OPENAI_API_KEY!.trim();
    const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Return strictly valid JSON matching the requested schema." },
          { role: "user", content: prompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== "string") return null;
    const parsed = aiResponseSchema.safeParse(extractJsonObject(text));
    if (!parsed.success) return null;
    return finalizeAiResult(parsed.data, "openai", rawError);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type LanguageId =
  | "auto"
  | "javascript"
  | "typescript"
  | "react"
  | "python"
  | "java"
  | "c-cpp"
  | "rust"
  | "sql"
  | "git-shell";

export type SeverityLevel = "high" | "medium" | "low" | "config";

export type TranslationEngine = "local" | "gemini" | "openai";

export interface StackFrame {
  raw: string;
  fn?: string;
  file?: string;
  line?: number;
  column?: number;
  isInternal: boolean;
}

export interface ExtractedDetail {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface FixStep {
  title: string;
  detail: string;
  command?: string;
  code?: string;
}

export interface CodeExample {
  label?: string;
  before: string;
  after: string;
  language: string;
}

export interface DocLink {
  label: string;
  url: string;
}

export interface TranslationResult {
  id: string;
  createdAt: string;
  engine: TranslationEngine;
  confidence: "high" | "medium" | "low";
  detectedLanguage: Exclude<LanguageId, "auto">;
  languageLabel: string;
  errorType: string;
  errorCode?: string;
  severity: SeverityLevel;
  headline: string;
  plainEnglish: string;
  analogy?: string;
  whatHappened: string[];
  details: ExtractedDetail[];
  stackFrames: StackFrame[];
  culpritFrame?: StackFrame;
  fixSteps: FixStep[];
  codeExample?: CodeExample;
  preventionTips: string[];
  docLinks: DocLink[];
  rawError: string;
  warning?: string;
}

export interface TranslateRequestPayload {
  error: string;
  language?: LanguageId;
  codeSnippet?: string;
  preferAi?: boolean;
}

export interface HealthResponse {
  status: "ok";
  aiAvailable: boolean;
  aiProvider: "gemini" | "openai" | "none";
  maxErrorLength: number;
}

export interface ErrorPattern {
  id: string;
  language: Exclude<LanguageId, "auto">;
  languageLabel: string;
  errorType: string;
  errorCode?: string;
  severity: SeverityLevel;
  regex: RegExp;
  build: (match: RegExpMatchArray, rawError: string) => {
    headline: string;
    plainEnglish: string;
    analogy?: string;
    whatHappened: string[];
    details?: ExtractedDetail[];
    fixSteps: FixStep[];
    codeExample?: CodeExample;
    preventionTips: string[];
    docLinks?: DocLink[];
  };
}

export interface SampleError {
  id: string;
  label: string;
  language: LanguageId;
  badge: string;
  error: string;
  codeSnippet?: string;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  language: Exclude<LanguageId, "auto">;
  languageLabel: string;
  errorType: string;
  headline: string;
  rawError: string;
  result: TranslationResult;
}

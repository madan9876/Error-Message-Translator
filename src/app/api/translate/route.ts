import { NextResponse } from "next/server";
import { getConfiguredAiProvider, translateWithAi } from "@/lib/ai-provider";
import { translateWithLocalEngine } from "@/lib/local-engine";
import {
  createTranslateRequestSchema,
  DEFAULT_MAX_ERROR_LENGTH,
} from "@/lib/validation";

function getMaxErrorLength(): number {
  const parsed = Number(process.env.MAX_ERROR_LENGTH);
  return Number.isFinite(parsed) && parsed >= 500 && parsed <= 50000
    ? parsed
    : DEFAULT_MAX_ERROR_LENGTH;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const schema = createTranslateRequestSchema(getMaxErrorLength());
  const validation = schema.safeParse(rawBody);

  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Please check your input and try again.",
        issues: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const { error, language, codeSnippet, preferAi } = validation.data;
  const aiProvider = getConfiguredAiProvider();

  if (preferAi && aiProvider !== "none") {
    const aiResult = await translateWithAi(error, language, codeSnippet);
    if (aiResult) {
      return NextResponse.json(aiResult, { status: 200 });
    }
    const fallback = translateWithLocalEngine(error, language);
    return NextResponse.json(
      {
        ...fallback,
        warning:
          "AI provider was unavailable or timed out, so the built-in Smart Local Engine translated this error instead.",
      },
      { status: 200 }
    );
  }

  const localResult = translateWithLocalEngine(error, language);
  return NextResponse.json(localResult, { status: 200 });
}

import { NextResponse } from "next/server";
import { getConfiguredAiProvider } from "@/lib/ai-provider";
import type { HealthResponse } from "@/lib/types";
import { DEFAULT_MAX_ERROR_LENGTH } from "@/lib/validation";

export function GET() {
  const aiProvider = getConfiguredAiProvider();
  const parsedMax = Number(process.env.MAX_ERROR_LENGTH);
  const maxErrorLength =
    Number.isFinite(parsedMax) && parsedMax >= 500 && parsedMax <= 50000
      ? parsedMax
      : DEFAULT_MAX_ERROR_LENGTH;

  const body: HealthResponse = {
    status: "ok",
    aiAvailable: aiProvider !== "none",
    aiProvider,
    maxErrorLength,
  };

  return NextResponse.json(body, { status: 200 });
}

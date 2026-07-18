import { NextResponse } from "next/server";

import { isGeminiConfigured } from "@/lib/ai/gemini";

export function GET() {
  const configured = isGeminiConfigured();

  return NextResponse.json({
    aiConfigured: configured,
    provider: "gemini",
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  });
}

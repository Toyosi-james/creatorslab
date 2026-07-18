import { NextResponse } from "next/server";

import { callGemini } from "@/lib/ai/gemini";
import { buildSystemPrompt, buildUserMessage } from "@/lib/ai/prompts";

export const maxDuration = 60;

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      mode = "text",
      topic,
      context,
      platform = "instagram",
      tone = "professional",
      contentType = "caption",
      useEmojis = true,
      imageBase64,
      mimeType,
      fromVideo = false,
      fileName,
    } = body;

    if (mode === "text" && !topic?.trim()) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    if (mode === "media" && !imageBase64) {
      return NextResponse.json({ error: "Media image is required" }, { status: 400 });
    }

    const systemPrompt = buildSystemPrompt({
      platform,
      tone,
      contentType,
      useEmojis,
      fromVideo,
    });

    const userContent = buildUserMessage({
      mode,
      topic,
      context,
      imageBase64,
      mimeType,
      fromVideo,
      fileName,
    });

    const parsed = await callGemini({ systemPrompt, userContent });

    const content = String(parsed.content ?? "").trim();
    const hashtags = Array.isArray(parsed.hashtags)
      ? parsed.hashtags.map((t) => String(t).replace(/^#/, "").trim()).filter(Boolean)
      : [];

    return NextResponse.json({
      content,
      hashtags,
      meta: {
        platform,
        tone,
        contentType,
        mode,
        provider: "gemini",
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[api/generate]", err);
    return NextResponse.json(
      { error: err.message || "Generation failed" },
      { status: 500 },
    );
  }
}

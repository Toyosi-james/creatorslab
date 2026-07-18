import { getContentType, getTone } from "@/constants/content";
import { getPlatform } from "@/constants/platforms";

const CONTENT_INSTRUCTIONS = {
  caption: `Write a complete social media caption optimized for the platform.
Keep it engaging, scannable, and ready to post.
Do NOT include hashtags in the caption body — return them separately in the hashtags array.`,

  hook: `Write a powerful scroll-stopping hook (1-3 lines max).
Make it punchy and curiosity-driven. No hashtags needed.`,

  vlog: `Write a vlog script outline with:
- HOOK (first 3 seconds)
- INTRO
- 3-5 MAIN BEATS (label each)
- OUTRO / CTA
Format with clear section labels.`,

  hashtags: `Generate ONLY hashtags — no caption body.
Return 15-25 highly relevant hashtags mixing popular and niche tags.
All tags without the # symbol in the array.`,

  thread: `Write a social thread (4-6 posts).
Number each post. Keep each under platform limits.
Include hashtags only in the hashtags array, not in posts.`,

  carousel: `Write a carousel slide outline (5-7 slides).
Label each slide: "Slide 1 — ..." etc.
Hook on slide 1, CTA on last slide.`,

  cta: `Write a compelling call-to-action post.
Focus on driving one clear action (comment, save, follow, click).`,
};

export function buildSystemPrompt({ platform, tone, contentType, useEmojis, fromVideo }) {
  const platformMeta = getPlatform(platform);
  const toneMeta = getTone(tone);
  const typeMeta = getContentType(contentType);
  const instruction = CONTENT_INSTRUCTIONS[contentType] ?? CONTENT_INSTRUCTIONS.caption;

  const hashtagRule =
    typeMeta.autoHashtags || contentType === "caption" || contentType === "vlog"
      ? `Always populate "hashtags" with 10-20 relevant tags based on the content, media, or topic.
Tags must be specific to what is shown or described — not generic filler.
Return tags WITHOUT the # symbol.`
      : `Return an empty hashtags array unless tags genuinely add value.`;

  return `You are Creators Lab — an expert social media copywriter.

Platform: ${platformMeta.label} — ${platformMeta.style}
Tone: ${toneMeta.label} — ${toneMeta.description}
Content type: ${typeMeta.label}
Emojis: ${useEmojis ? "Use sparingly where appropriate" : "Do not use emojis"}
${fromVideo ? "The image is a frame extracted from an uploaded video — write for video/reel content." : ""}

TASK:
${instruction}

${hashtagRule}

Respond with valid JSON only:
{
  "content": "the main generated text",
  "hashtags": ["tag1", "tag2"]
}`;
}

export function buildUserMessage({ mode, topic, context, imageBase64, mimeType, fromVideo, fileName }) {
  const parts = [];

  let text = "";
  if (mode === "media") {
    text = `Analyze the uploaded ${fromVideo ? "video (frame attached)" : "image"} and generate content.`;
    if (fileName) text += `\nFile: ${fileName}`;
    if (context?.trim()) text += `\nCreator context: ${context.trim()}`;
  } else {
    text = `Topic: ${topic?.trim() || "general creator content"}`;
    if (context?.trim()) text += `\nAdditional context: ${context.trim()}`;
  }

  parts.push({ type: "text", text });

  if (imageBase64 && mimeType) {
    parts.push({
      type: "image_url",
      image_url: {
        url: `data:${mimeType};base64,${imageBase64}`,
        detail: "low",
      },
    });
  }

  return parts;
}

import { getPlatform, PLATFORM_LIMITS } from "@/constants/platforms";
import { getContentType, getTone } from "@/constants/content";

function countEmojis(text) {
  const matches = text.match(/\p{Extended_Pictographic}/gu);
  return matches?.length ?? 0;
}

function analyzeReadability(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length || 1;
  const avgWords = words.length / sentences;

  if (avgWords <= 12) return { score: 92, label: "Easy to read", grade: "Simple" };
  if (avgWords <= 18) return { score: 78, label: "Smooth flow", grade: "Moderate" };
  return { score: 62, label: "Dense — consider shorter sentences", grade: "Complex" };
}

function analyzeCTA(text) {
  const ctaPatterns = [
    /comment/i, /share/i, /save/i, /follow/i, /link in bio/i,
    /dm me/i, /tap/i, /click/i, /join/i, /sign up/i, /tell me/i,
    /tag/i, /repost/i, /what do you think/i,
  ];
  const hits = ctaPatterns.filter((p) => p.test(text)).length;
  if (hits >= 2) return { score: 90, label: "Strong", level: "strong" };
  if (hits === 1) return { score: 68, label: "Present but could be clearer", level: "moderate" };
  return { score: 40, label: "Add a clear next step for your audience", level: "weak" };
}

function analyzeEmojiBalance(text, tone, useEmojis) {
  const count = countEmojis(text);
  const words = text.split(/\s+/).length;
  const ratio = words ? count / words : 0;

  if (!useEmojis && count === 0) {
    return { score: 85, label: "Clean — no emojis (as requested)", level: "none" };
  }
  if (ratio === 0) {
    return { score: 55, label: "Consider 1–2 emojis for warmth", level: "none" };
  }
  if (ratio <= 0.04) return { score: 90, label: "Light and balanced", level: "light" };
  if (ratio <= 0.08) return { score: 82, label: "Well balanced", level: "balanced" };
  return { score: 58, label: "Heavy emoji use — may feel cluttered", level: "heavy" };
}

function analyzeCaptionLength(text, platformId) {
  const limits = PLATFORM_LIMITS[platformId] ?? PLATFORM_LIMITS.instagram;
  const len = text.length;
  const pct = len / limits.ideal;

  if (len > limits.max) {
    return { score: 35, label: `Too long for ${limits.label} (${len}/${limits.max})`, chars: len, status: "over" };
  }
  if (pct >= 0.7 && pct <= 1.2) {
    return { score: 92, label: `Great length for ${getPlatform(platformId).label}`, chars: len, status: "ideal" };
  }
  if (pct < 0.7) {
    return { score: 72, label: "Short and punchy — room to expand if needed", chars: len, status: "short" };
  }
  return { score: 65, label: "Slightly long — trim for better retention", chars: len, status: "long" };
}

function analyzeToneMatch(text, toneId) {
  const tone = getTone(toneId);
  const checks = {
    professional: /learn|tip|strategy|growth|build|insight/i.test(text),
    storytelling: /I |my |when |then |started|journey|remember/i.test(text),
    funny: /😂|😅|POV|lol|honestly|plot twist/i.test(text),
    emotional: /feel|honest|heart|grateful|struggle|💛|🥹|real/i.test(text),
  };
  const match = checks[toneId];
  return {
    score: match ? 88 : 70,
    label: match ? `Matches ${tone.label.toLowerCase()} tone well` : `Could lean more ${tone.label.toLowerCase()}`,
    tone: tone.label,
  };
}

export function reviewContent(text, { platform, tone, useEmojis }) {
  const toneResult = analyzeToneMatch(text, tone);
  const readability = analyzeReadability(text);
  const captionLength = analyzeCaptionLength(text, platform);
  const cta = analyzeCTA(text);
  const emojiBalance = analyzeEmojiBalance(text, tone, useEmojis);

  const overall = Math.round(
    (toneResult.score + readability.score + captionLength.score + cta.score + emojiBalance.score) / 5,
  );

  const tips = [];
  if (cta.level === "weak") tips.push("End with a question or action to boost engagement.");
  if (emojiBalance.level === "heavy") tips.push("Trim emojis to keep the message scannable.");
  if (captionLength.status === "over") tips.push("Shorten the caption for this platform's sweet spot.");
  if (readability.grade === "Complex") tips.push("Break long sentences into shorter lines.");
  if (tips.length === 0) tips.push("Strong draft — ready to refine or publish!");

  return {
    tone: toneResult,
    readability,
    captionLength,
    cta,
    emojiBalance,
    overall: {
      score: overall,
      label: overall >= 85 ? "Excellent" : overall >= 70 ? "Good — minor tweaks suggested" : "Needs polish",
      tips,
    },
  };
}

export function formatHashtags(tags) {
  if (!tags?.length) return "";
  return tags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ");
}

export function combineContentWithHashtags(content, hashtags, contentType) {
  const type = getContentType(contentType);
  if (!hashtags?.length) return content;
  if (contentType === "hashtags") return formatHashtags(hashtags);
  if (type.autoHashtags || contentType === "caption" || contentType === "vlog") {
    return `${content.trim()}\n\n${formatHashtags(hashtags)}`;
  }
  return content;
}

async function callGenerateApi(payload) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Generation failed");
  }
  return data;
}

export async function generateContent({
  topic,
  context,
  platform,
  tone,
  contentType,
  useEmojis,
  imageBase64,
  mimeType,
  fromVideo,
  fileName,
  mode = "text",
}) {
  const data = await callGenerateApi({
    mode,
    topic,
    context,
    platform,
    tone,
    contentType,
    useEmojis,
    imageBase64,
    mimeType,
    fromVideo,
    fileName,
  });

  const fullText = combineContentWithHashtags(data.content, data.hashtags, contentType);
  const reviewText = data.content?.trim() || formatHashtags(data.hashtags);
  const review = reviewContent(reviewText, { platform, tone, useEmojis });

  return {
    content: data.content,
    hashtags: data.hashtags ?? [],
    fullText,
    review,
    meta: data.meta,
  };
}

/** @deprecated Use generateContent with mode="media" */
export async function generateCaptionFromMedia(params) {
  return generateContent({ ...params, mode: "media", contentType: params.contentType ?? "caption" });
}

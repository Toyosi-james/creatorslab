export const WRITING_TONES = [
  {
    id: "professional",
    label: "Professional",
    emoji: "💼",
    description: "Clear, credible, and polished",
  },
  {
    id: "storytelling",
    label: "Storytelling",
    emoji: "📖",
    description: "Narrative-driven and immersive",
  },
  {
    id: "funny",
    label: "Funny",
    emoji: "😄",
    description: "Witty, playful, and entertaining",
  },
  {
    id: "emotional",
    label: "Emotional",
    emoji: "💛",
    description: "Heartfelt, relatable, and human",
  },
];

export const CONTENT_TYPES = [
  {
    id: "caption",
    label: "Caption",
    emoji: "✍️",
    color: "#10B981",
    description: "Full post caption + auto hashtags",
    autoHashtags: true,
  },
  {
    id: "hook",
    label: "Hook",
    emoji: "🪝",
    color: "#A3E635",
    description: "Scroll-stopping opener",
    autoHashtags: false,
  },
  {
    id: "vlog",
    label: "Vlog script",
    emoji: "🎬",
    color: "#34D399",
    description: "Intro, beats & outro for video",
    autoHashtags: true,
  },
  {
    id: "hashtags",
    label: "Hashtags",
    emoji: "#️⃣",
    color: "#6EE7B7",
    description: "Relevant trending tags only",
    autoHashtags: true,
  },
  {
    id: "thread",
    label: "Thread",
    emoji: "🧵",
    color: "#059669",
    description: "Multi-post thread",
    autoHashtags: true,
  },
  {
    id: "carousel",
    label: "Carousel",
    emoji: "📑",
    color: "#84CC16",
    description: "Slide-by-slide outline",
    autoHashtags: false,
  },
  {
    id: "cta",
    label: "Call to action",
    emoji: "📣",
    color: "#14B8A6",
    description: "Engagement-focused closer",
    autoHashtags: false,
  },
];

export function getTone(id) {
  return WRITING_TONES.find((t) => t.id === id) ?? WRITING_TONES[0];
}

export function getContentType(id) {
  return CONTENT_TYPES.find((t) => t.id === id) ?? CONTENT_TYPES[0];
}

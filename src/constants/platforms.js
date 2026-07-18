export const CONNECTED_PLATFORMS = [
  {
    id: "instagram",
    label: "Instagram",
    color: "#E1306C",
    description: "Visual storytelling, reels & carousel captions",
    style: "casual, emoji-friendly, hashtag-ready",
  },
  {
    id: "tiktok",
    label: "TikTok",
    color: "#00f2ea",
    description: "Hook-first scripts and short-form energy",
    style: "punchy hooks, trend-aware, conversational",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    color: "#0A66C2",
    description: "Professional insights and thought leadership",
    style: "polished, credible, value-driven",
  },
  {
    id: "facebook",
    label: "Facebook",
    color: "#1877F2",
    description: "Community posts and shareable updates",
    style: "warm, relatable, discussion-friendly",
  },
  {
    id: "twitter",
    label: "X",
    color: "#1DA1F2",
    description: "Threads, hot takes, and concise posts",
    style: "sharp, concise, scroll-stopping",
  },
];

export function getPlatform(id) {
  return CONNECTED_PLATFORMS.find((p) => p.id === id) ?? CONNECTED_PLATFORMS[0];
}

export const PLATFORM_LIMITS = {
  instagram: { ideal: 2200, max: 2200, label: "caption" },
  tiktok: { ideal: 300, max: 4000, label: "caption" },
  linkedin: { ideal: 1300, max: 3000, label: "post" },
  facebook: { ideal: 500, max: 63206, label: "post" },
  twitter: { ideal: 240, max: 280, label: "post" },
};

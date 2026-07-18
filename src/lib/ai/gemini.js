/**
 * Google Gemini API — supports AIza (legacy) and AQ. (auth) keys.
 * @see https://ai.google.dev/gemini-api/docs/api-key
 */

const DEFAULT_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-1.5-flash",
];

function getApiKey() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Gemini API key missing. Open .env.local, set GEMINI_API_KEY from aistudio.google.com/apikey, then restart npm run dev.",
    );
  }
  if (apiKey.includes("your-key") || apiKey.length < 10) {
    throw new Error(
      "Replace the placeholder in .env.local with your Gemini API key, then restart npm run dev.",
    );
  }
  const valid = apiKey.startsWith("AIza") || apiKey.startsWith("AQ.");
  if (!valid) {
    throw new Error(
      "Unrecognized key format. Get a key from aistudio.google.com/apikey — new keys start with AQ.",
    );
  }
  return apiKey;
}

function getModelCandidates() {
  const preferred = process.env.GEMINI_MODEL?.trim();
  if (preferred) return [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)];
  return DEFAULT_MODELS;
}

function buildGeminiParts(userContent) {
  return userContent
    .map((part) => {
      if (part.type === "text") {
        return { text: part.text };
      }
      if (part.type === "image_url") {
        const url = part.image_url?.url ?? "";
        const match = url.match(/^data:([^;]+);base64,(.+)$/);
        if (!match) return null;
        return {
          inline_data: {
            mime_type: match[1],
            data: match[2],
          },
        };
      }
      return null;
    })
    .filter(Boolean);
}

function isQuotaError(message = "") {
  return (
    /quota|rate.?limit|resource_exhausted|limit:\s*0/i.test(message) ||
    message.includes("429")
  );
}

function formatGeminiError(message) {
  if (isQuotaError(message)) {
    return (
      "Gemini free quota exceeded. Wait a minute and try again, or enable billing in AI Studio for higher limits."
    );
  }
  if (/oauth|authentication credentials|ACCESS_TOKEN_TYPE_UNSUPPORTED|401|403/i.test(message)) {
    return (
      "Authentication failed. In AI Studio, open your key → Add restrictions → Restrict to Gemini API only, then restart npm run dev."
    );
  }
  if (/api key not valid|invalid.*key|permission denied/i.test(message)) {
    return "Invalid Gemini API key. Create a new one at aistudio.google.com/apikey.";
  }
  return message;
}

export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.includes("your-key") || key.length < 10) return false;
  return key.startsWith("AIza") || key.startsWith("AQ.");
}

async function callGeminiModel(apiKey, model, systemPrompt, userContent) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: buildGeminiParts(userContent),
          },
        ],
        generationConfig: {
          temperature: 0.85,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.error?.message || `Gemini API error (${response.status})`;
    const err = new Error(message);
    err.isQuota = isQuotaError(message);
    err.model = model;
    throw err;
  }

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty response from Gemini");

  try {
    return { parsed: JSON.parse(raw), model };
  } catch {
    return { parsed: { content: raw, hashtags: [] }, model };
  }
}

export async function callGemini({ systemPrompt, userContent }) {
  const apiKey = getApiKey();
  const models = getModelCandidates();
  let lastError;

  for (const model of models) {
    try {
      const { parsed } = await callGeminiModel(apiKey, model, systemPrompt, userContent);
      return parsed;
    } catch (err) {
      lastError = err;
      if (err.isQuota) continue;
      throw new Error(formatGeminiError(err.message));
    }
  }

  throw new Error(formatGeminiError(lastError?.message || "All Gemini models failed"));
}

const STORAGE_KEY = "creatorslab-settings";

const DEFAULTS = {
  theme: "dark",
  emailNotifications: true,
  pushNotifications: false,
  weeklyDigest: true,
  aiCreativity: "balanced",
  aiAutoReview: true,
  aiDefaultEmojis: true,
  aiDefaultHashtags: false,
};

function readSettings() {
  if (typeof window === "undefined") return DEFAULTS;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULTS;
  try {
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

function writeSettings(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const settingsService = {
  async get() {
    await new Promise((r) => setTimeout(r, 200));
    return readSettings();
  },

  async update(updates) {
    await new Promise((r) => setTimeout(r, 250));
    const next = { ...readSettings(), ...updates };
    writeSettings(next);
    return next;
  },
};

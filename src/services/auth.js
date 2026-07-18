import { AUTH_STORAGE_KEY, DEMO_VERIFY_CODE } from "@/constants/auth";

function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStore() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStore(data) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
}

export const authService = {
  async getSession() {
    await delay(200);
    const store = readStore();
    return store?.session ?? null;
  },

  async signUp({ name, email, password }) {
    await delay(500);
    const store = readStore() ?? { users: [] };
    if (store.users.some((u) => u.email === email)) {
      throw new Error("An account with this email already exists.");
    }
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
      emailVerified: false,
      onboardingComplete: false,
      preferredPlatforms: ["instagram"],
      defaultTone: "professional",
      avatar: "",
      platforms: [],
      goals: "",
      createdAt: new Date().toISOString(),
    };
    store.users = [...(store.users ?? []), user];
    store.session = { userId: user.id };
    writeStore(store);
    return { user: sanitizeUser(user) };
  },

  async signIn({ email, password }) {
    await delay(500);
    const store = readStore();
    const user = store?.users?.find((u) => u.email === email);
    if (!user || user.password !== password) {
      throw new Error("Invalid email or password.");
    }
    store.session = { userId: user.id };
    writeStore(store);
    return { user: sanitizeUser(user) };
  },

  async signOut() {
    await delay(200);
    const store = readStore();
    if (store) {
      delete store.session;
      writeStore(store);
    }
  },

  async verifyEmail(code) {
    await delay(400);
    if (code !== DEMO_VERIFY_CODE) {
      throw new Error("Invalid verification code. Use 000000 for demo.");
    }
    const store = readStore();
    const user = getUserFromStore(store);
    if (!user) throw new Error("No active session.");
    user.emailVerified = true;
    writeStore(store);
    return { user: sanitizeUser(user) };
  },

  async resendVerification() {
    await delay(300);
    return { sent: true };
  },

  async requestPasswordReset(email) {
    await delay(400);
    const store = readStore();
    const exists = store?.users?.some((u) => u.email === email);
    if (!exists) throw new Error("No account found with this email.");
    return { sent: true };
  },

  async completeOnboarding({ preferredPlatforms, defaultTone }) {
    await delay(500);
    const store = readStore();
    const user = getUserFromStore(store);
    if (!user) throw new Error("No active session.");
    user.preferredPlatforms = preferredPlatforms ?? ["instagram"];
    user.defaultTone = defaultTone ?? "professional";
    user.platforms = preferredPlatforms ?? [];
    user.onboardingComplete = true;
    writeStore(store);
    return { user: sanitizeUser(user) };
  },

  async updateProfile(updates) {
    await delay(300);
    const store = readStore();
    const user = getUserFromStore(store);
    if (!user) throw new Error("No active session.");
    Object.assign(user, updates);
    writeStore(store);
    return { user: sanitizeUser(user) };
  },
};

function getUserFromStore(store) {
  if (!store?.session?.userId) return null;
  return store.users?.find((u) => u.id === store.session.userId) ?? null;
}

function sanitizeUser(user) {
  const { password: _, ...safe } = user;
  return safe;
}

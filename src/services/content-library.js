const STORAGE_KEY = "creatorslab-content-library";

function delay(ms = 250) {
  return new Promise((r) => setTimeout(r, ms));
}

function readAll() {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return seedLibrary();
  try {
    const items = JSON.parse(raw);
    return items.length ? items : seedLibrary();
  } catch {
    return seedLibrary();
  }
}

function writeAll(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function seedLibrary() {
  const now = new Date();
  const items = [
    {
      id: crypto.randomUUID(),
      title: "Morning routine for creators",
      content: "Last year, I almost quit. Then I built a 15-minute morning routine that changed everything ✨\n\nSave this for later!",
      platform: "instagram",
      tone: "storytelling",
      contentType: "caption",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "LinkedIn growth tips",
      content: "Three lessons I learned while building my personal brand on LinkedIn.\n\nWhat's your take? I'd love to hear in the comments.",
      platform: "linkedin",
      tone: "professional",
      contentType: "caption",
      createdAt: new Date(now.getTime() - 86400000).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000).toISOString(),
    },
  ];
  if (typeof window !== "undefined") writeAll(items);
  return items;
}

export const contentLibraryService = {
  async getAll() {
    await delay(300);
    return readAll().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async getById(id) {
    await delay(150);
    const item = readAll().find((i) => i.id === id);
    if (!item) throw new Error("Content not found");
    return item;
  },

  async save(data) {
    await delay(300);
    const items = readAll();
    const item = {
      id: crypto.randomUUID(),
      title: data.title ?? data.content.slice(0, 60),
      content: data.content,
      body: data.body ?? data.content,
      hashtags: data.hashtags ?? [],
      platform: data.platform,
      tone: data.tone,
      contentType: data.contentType ?? "caption",
      source: data.source ?? "text",
      mediaType: data.mediaType ?? null,
      review: data.review ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeAll([item, ...items]);
    return item;
  },

  async update(id, data) {
    await delay(300);
    const items = readAll();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error("Content not found");
    items[index] = {
      ...items[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    writeAll(items);
    return items[index];
  },

  async duplicate(id) {
    await delay(250);
    const original = await this.getById(id);
    return this.save({
      ...original,
      title: `${original.title} (copy)`,
    });
  },

  async delete(id) {
    await delay(200);
    writeAll(readAll().filter((i) => i.id !== id));
  },
};

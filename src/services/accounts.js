const STORAGE_KEY = "creatorslab-connected-accounts";

function readConnections() {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeConnections(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const accountsService = {
  async getConnections() {
    return readConnections();
  },

  async getOAuthStatus() {
    const res = await fetch("/api/oauth/status");
    if (!res.ok) return {};
    const data = await res.json();
    return data.configured ?? {};
  },

  startOAuthConnect(platformId) {
    window.location.href = `/api/oauth/${platformId}`;
  },

  saveOAuthConnection(platformId, connectionData) {
    const connections = readConnections();
    connections[platformId] = {
      ...connectionData,
      connected: true,
    };
    writeConnections(connections);
    return connections;
  },

  async disconnect(platformId) {
    const connections = readConnections();
    delete connections[platformId];
    writeConnections(connections);
    return connections;
  },

  async getActivePlatform() {
    const connections = readConnections();
    const connected = Object.keys(connections).filter((k) => connections[k]?.connected);
    return connected[0] ?? "instagram";
  },
};

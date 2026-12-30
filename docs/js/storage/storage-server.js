/** Player history saved by server.js on the owner's laptop. */
const HEADERS = { "Content-Type": "application/json", "X-Duo-Arcade": "1" };
const WAITING = "duo-arcade.unsaved-matches";

async function call(path, body) {
  const response = await fetch("./api/" + path, {
    cache: "no-store", signal: AbortSignal.timeout(5000),
    ...(body ? { method: "POST", headers: HEADERS, body: JSON.stringify(body) } : null)
  });
  if (!response.ok) throw new Error("The local server answered " + response.status);
  return response.json();
}

/** @returns {Promise<object|null>} null when this website has no server */
export async function findServer() {
  try {
    const health = await call("health");
    return health?.app === "duo-arcade" ? health : null;
  } catch { return null; }
}

export function createServerStorage() {
  const read = () => { try { return JSON.parse(localStorage.getItem(WAITING)) ?? []; } catch { return []; } };
  const write = (list) => { try { localStorage.setItem(WAITING, JSON.stringify(list)); } catch { /* full */ } };

  /** Matches wait here if the server was closed for a moment. The match ID prevents double counting. */
  async function flush() {
    for (const match of read()) {
      await call("matches", match);
      write(read().filter((m) => m.id !== match.id));
    }
  }
  return {
    label: "Saving is on",
    saves: true,
    async visit(name) {
      await flush().catch(() => {});
      return (await call("visits", { name })).player;
    },
    async profile(name) { return (await call("players/" + encodeURIComponent(name))).player; },
    async saveMatch(match) {
      write([...read(), match]);
      await flush();
    },
    startLobby() {}
  };
}

/** Chooses the storage once at startup. No other file knows which one is active. */
import { createSessionStorage } from "./storage-session.js";
import { createServerStorage, findServer } from "./storage-server.js";

/**
 * server.js only listens on this computer, so other addresses are not asked.
 * That avoids a "not found" line in the browser console on GitHub Pages.
 */
export async function openStorage() {
  const canHaveServer = ["localhost", "127.0.0.1"].includes(location.hostname);
  return canHaveServer && (await findServer()) ? createServerStorage() : createSessionStorage();
}

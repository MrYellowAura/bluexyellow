/** Reads the games' manifests. Only these small files are loaded before a game is chosen. */
import { games } from "../../games/registry.js";

const folder = (id) => new URL(`../../games/${id}/`, import.meta.url);
/** @type {Map<string, object>} */
export const manifests = new Map();

export async function loadManifests() {
  await Promise.all(games.map(async (id) => {
    try {
      const manifest = (await import(new URL("manifest.js", folder(id)).href)).default;
      manifests.set(id, { ...manifest, cardUrl: new URL(manifest.card, folder(id)).href, pictureUrl: (path) => new URL(path, folder(id)).href });
    } catch (error) { console.error(`The game "${id}" could not be loaded`, error); }
  }));
}
/** In the order of the registry. */
export const allManifests = () => games.map((id) => manifests.get(id)).filter(Boolean);
export const gameFile = (id, file) => new URL(file, folder(id)).href;

/**
 * Saves player history in one readable JSON file.
 * One file means a match is saved for both players, or for neither.
 *
 * data/players.json  { version: 1, savedAt, players: { <sha256 of name key>: Profile }, matches: [MatchRecord] }
 * data/backups/      the last 5 copies: at most one per day, plus one before every format change
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { nameKey } from "../docs/js/shared/names.js";
import { visit, applyMatch } from "../docs/js/shared/stats.js";

export const DATA_VERSION = 1;
const KEEP_BACKUPS = 5;
/** Add one function per format change: UPGRADES[1] turns version 1 into version 2. */
const UPGRADES = {};

const hashName = (name) => createHash("sha256").update(nameKey(name)).digest("hex");
const isDatabase = (d) => !!d && Number.isInteger(d.version) && d.players && typeof d.players === "object" && Array.isArray(d.matches);

export class Database {
  constructor(folder, { now = Date.now, log = console.log } = {}) {
    Object.assign(this, { folder, now, log });
    this.file = path.join(folder, "players.json");
    this.backups = path.join(folder, "backups");
    fs.mkdirSync(this.backups, { recursive: true });
    this.data = this.#load();
    this.ids = new Set(this.data.matches.map((m) => m.id));
  }

  #load() {
    if (!fs.existsSync(this.file)) {
      if (!this.#backupList().length) return { version: DATA_VERSION, savedAt: 0, players: {}, matches: [] };
      this.log("players.json is missing. Using the newest backup.");
      return this.#fromBackup();
    }
    let data = null;
    try { data = JSON.parse(fs.readFileSync(this.file, "utf8")); } catch { /* handled below */ }
    if (!isDatabase(data)) {
      const damaged = path.join(this.folder, `players.damaged-${this.now()}.json`);
      fs.renameSync(this.file, damaged);
      this.log(`players.json could not be read. It was kept as ${path.basename(damaged)}. Using the newest backup.`);
      return this.#fromBackup();
    }
    return this.#upgrade(data);
  }
  #fromBackup() {
    for (const name of this.#backupList().reverse()) {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(this.backups, name), "utf8"));
        if (isDatabase(data)) return this.#upgrade(data);
      } catch { /* try an older one */ }
    }
    return { version: DATA_VERSION, savedAt: 0, players: {}, matches: [] };
  }
  #upgrade(data) {
    if (data.version > DATA_VERSION) throw new Error("data/players.json was saved by a newer version of this website. Update the website first.");
    if (data.version < DATA_VERSION) this.#backup("before-upgrade");
    while (data.version < DATA_VERSION) data = UPGRADES[data.version](data);
    return data;
  }

  #backupList() {
    return fs.readdirSync(this.backups).filter((f) => /^players-[\w-]+\.json$/.test(f)).sort();
  }
  #backup(reason = "") {
    if (!fs.existsSync(this.file)) return;
    const stamp = new Date(this.now()).toISOString().slice(0, 19).replace(/:/g, "-");
    fs.copyFileSync(this.file, path.join(this.backups, `players-${stamp}${reason && "-" + reason}.json`));
    for (const old of this.#backupList().slice(0, -KEEP_BACKUPS)) fs.unlinkSync(path.join(this.backups, old));
  }

  #save(next) {
    const today = new Date(this.now()).toISOString().slice(0, 10);
    if (!this.#backupList().some((f) => f.startsWith("players-" + today))) this.#backup();
    next.savedAt = this.now();
    const temporary = this.file + ".new";
    const handle = fs.openSync(temporary, "w");
    try {
      fs.writeSync(handle, JSON.stringify(next, null, 2) + "\n");
      fs.fsyncSync(handle);
    } finally { fs.closeSync(handle); }
    fs.renameSync(temporary, this.file);
    // Memory changes only after the file is safe.
    this.data = next;
  }

  player(name) { return this.data.players[hashName(name)] ?? null; }

  visit(name) {
    const id = hashName(name);
    const player = visit(this.data.players[id], name, this.now());
    this.#save({ ...this.data, players: { ...this.data.players, [id]: player } });
    return player;
  }

  /** @returns {boolean} false when this match was already saved */
  addMatch(m) {
    if (this.ids.has(m.id)) return false;
    // Keep only the known fields.
    const { id, game, gameVersion, startedAt, finishedAt, players, kind, winner } = m;
    const match = { id, game, gameVersion, startedAt, finishedAt, players, kind, winner };
    const next = { ...this.data, players: { ...this.data.players }, matches: [...this.data.matches, match] };
    players.forEach((name, i) => {
      const key = hashName(name);
      next.players[key] = applyMatch(next.players[key] ?? visit(null, name, startedAt), match, i);
    });
    this.#save(next);
    this.ids.add(id);
    return true;
  }

  export() { return this.data; }
}

/**
 * The chat's messages. They live in memory only and are never saved to disk.
 * After a refresh, the friend's page sends them back.
 *
 * @typedef {{id:string, from:"host"|"guest", text:string, at:number}} ChatMessage
 * Events: "change", "arrived" (ChatMessage), "typing" (boolean)
 */
import { Emitter } from "../shared/emitter.js";
import { randomId } from "../shared/random.js";

export const MAX_LENGTH = 300;
const KEEP = 400;
const length = (text) => [...text].length;

/** @returns {m is ChatMessage} */
export function isChatMessage(m) {
  return !!m && typeof m.id === "string" && /^[a-f0-9]{16}$/.test(m.id) && (m.from === "host" || m.from === "guest")
    && typeof m.text === "string" && m.text.length <= MAX_LENGTH * 2 && m.text.trim() !== "" && length(m.text) <= MAX_LENGTH
    && Number.isSafeInteger(m.at) && m.at > 0;
}

export class ChatLog extends Emitter {
  constructor(lobby) {
    super();
    this.lobby = lobby;
    /** @type {ChatMessage[]} */
    this.messages = [];
    this.unread = 0;
    this.open = false;
    this.friendTyping = false;
    this.lastTyping = 0;
    this.stops = [
      lobby.on("chat", (type, data) => this.#receive(type, data)),
      lobby.on("connected", () => this.#sync()),
      lobby.on("new-guest", () => { this.messages = []; this.unread = 0; this.emit("change"); })
    ];
  }

  send(text) {
    text = [...String(text).trim()].slice(0, MAX_LENGTH).join("");
    if (!text) return;
    const message = { id: randomId(8), from: this.lobby.role, text, at: Math.round(this.lobby.now()) };
    this.#add(message);
    // Without a connection it is sent by #sync later.
    this.lobby.send("chat", message);
    this.lastTyping = 0;
    this.emit("change");
  }
  typing() {
    if (Date.now() - this.lastTyping < 2000) return;
    this.lastTyping = Date.now();
    this.lobby.send("chat-typing");
  }
  setOpen(open) {
    this.open = open;
    if (open) this.unread = 0;
    this.emit("change");
  }

  #add(message) {
    if (this.messages.some((m) => m.id === message.id)) return false;
    this.messages.push(message);
    this.messages.sort((a, b) => a.at - b.at);
    if (this.messages.length > KEEP) this.messages.shift();
    return true;
  }
  #sync() {
    for (let i = 0; i < this.messages.length; i += 50) this.lobby.send("chat-sync", this.messages.slice(i, i + 50));
  }
  #setTyping(value) {
    clearTimeout(this.typingTimer);
    if (value) this.typingTimer = setTimeout(() => this.#setTyping(false), 3500);
    if (this.friendTyping === value) return;
    this.friendTyping = value;
    this.emit("typing", value);
  }
  #receive(type, data) {
    if (type === "chat-typing") return this.#setTyping(true);
    if (type === "chat") {
      if (!isChatMessage(data) || data.from !== this.lobby.friendRole) return;
      this.#setTyping(false);
      this.#arrived([data]);
    }
    if (type === "chat-sync" && Array.isArray(data) && data.length <= 50) {
      // Our own old messages are only accepted when this page was refreshed.
      this.#arrived(data.filter((m) => isChatMessage(m) && (m.from === this.lobby.friendRole || this.lobby.restored)), true);
    }
  }
  #arrived(list, old = false) {
    for (const { id, from, text, at } of list) {
      const message = { id, from, text, at };
      if (!this.#add(message) || from === this.lobby.role) continue;
      if (!this.open && !(old && this.lobby.restored)) this.unread++;
      if (!old) this.emit("arrived", message);
    }
    this.emit("change");
  }
  destroy() {
    clearTimeout(this.typingTimer);
    this.stops.forEach((stop) => stop());
  }
}

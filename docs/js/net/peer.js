/**
 * The only file that uses PeerJS.
 * HostLink keeps a room open. GuestLink makes one attempt to reach a room.
 */
import { config, localBroker } from "../config.js";
import { Emitter } from "../shared/emitter.js";
import { randomId } from "../shared/random.js";

const isThisComputer = /^(localhost|127\.0\.0\.1|.+\.localhost)$/.test(location.hostname);

function newPeer(id, token) {
  // "?broker=local" uses `npm run broker`. It works on this computer only.
  const useLocal = isThisComputer && new URLSearchParams(location.search).get("broker") === "local";
  return new window.Peer(id, {
    ...(useLocal ? localBroker : config.broker),
    token, debug: 0,
    config: { iceServers: useLocal ? [] : config.iceServers }
  });
}

/** Events: "ready", "guest" (PeerJS connection, open), "code-taken", "broker" (online boolean), "unsupported" */
export class HostLink extends Emitter {
  constructor(code, token) {
    super();
    this.id = config.peerPrefix + code;
    this.token = token;   // lets the host take the same room again after a refresh
    this.closed = false;
    this.wait = 1000;
    this.everOpen = false;
    this.#open();
  }
  #open() {
    if (this.closed) return;
    const peer = (this.peer = newPeer(this.id, this.token));
    peer.on("open", () => {
      this.everOpen = true;
      this.wait = 1000;
      this.emit("broker", true);
      this.emit("ready");
    });
    peer.on("connection", (conn) => {
      const timeout = setTimeout(() => conn.close(), 20000);
      // PeerJS sometimes says "open" twice for one connection. A second welcome would tell the guest that another window took the place.
      let opened = false;
      conn.on("open", () => {
        clearTimeout(timeout);
        if (opened || this.closed) return;
        opened = true;
        this.emit("guest", conn);
      });
      conn.on("error", () => clearTimeout(timeout));
    });
    peer.on("disconnected", () => { if (peer === this.peer) this.#again(peer); });
    peer.on("error", (error) => {
      if (this.closed || peer !== this.peer) return;
      if (error.type === "browser-incompatible") return this.emit("unsupported");
      if (error.type === "unavailable-id") {
        this.emit("code-taken");
        return this.#again(peer);
      }
      if (["network", "server-error", "socket-error", "socket-closed", "ssl-unavailable"].includes(error.type)) this.#again(peer);
    });
  }
  /** The broker is gone. Open player connections keep working while we try again. */
  #again(peer) {
    if (this.closed || this.retry) return;
    this.emit("broker", false);
    this.retry = setTimeout(() => {
      this.retry = null;
      if (this.closed) return;
      // Never destroy a working peer: that would also end the connection to the friend.
      if (peer.destroyed) this.#open();
      else if (peer.disconnected) peer.reconnect();
    }, this.wait);
    this.wait = Math.min(this.wait * 1.6, 10000);
  }
  close() {
    this.closed = true;
    clearTimeout(this.retry);
    setTimeout(() => this.peer.destroy(), 500);
  }
}

/**
 * One attempt to join. Resolves with an open connection, or rejects with
 * Error("no-room" | "broker" | "blocked" | "unsupported" | "cancelled").
 * @returns {{promise:Promise<{conn:object, close:()=>void}>, cancel:()=>void}}
 */
export function joinRoom(code) {
  let cancel;
  const promise = new Promise((resolve, reject) => {
    const peer = newPeer("duo-arcade-guest-" + randomId(12), randomId(8));
    let settled = false, reachedBroker = false;
    const stop = (reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      peer.destroy();
      reject(new Error(reason));
    };
    cancel = () => stop("cancelled");
    const timer = setTimeout(() => stop(reachedBroker ? "blocked" : "broker"), 18000);
    peer.on("open", () => {
      if (settled || reachedBroker) return;
      reachedBroker = true;
      const conn = peer.connect(config.peerPrefix + code, { reliable: true, serialization: "raw" });
      conn.on("open", () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ conn, close: () => setTimeout(() => peer.destroy(), 500) });
      });
      conn.on("error", () => stop("blocked"));
    });
    peer.on("error", (error) => stop(
      error.type === "peer-unavailable" ? "no-room"
        : error.type === "browser-incompatible" ? "unsupported"
        : error.type === "webrtc" ? "blocked" : "broker"));
  });
  return { promise, cancel: () => cancel() };
}

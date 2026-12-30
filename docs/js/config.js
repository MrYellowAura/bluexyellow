/** Everything the owner may want to change is in this one file. */
export const config = {
  /** Shown in the title bar and on the first screen. */
  name: "Sunflowers and Dolphins",
  /** The short sentence of the brand. See BRAND.md. */
  tagline: "Two hearts, one playground.",

  /** Website version. Increase it with every change (also in package.json). */
  version: "0.5.1",

  /**
   * Your GitHub Pages address, for example "https://name.github.io/repo/".
   * Invite links use it when you host from http://localhost:3000.
   * While it is empty, invite links only work when you host from GitHub Pages itself.
   */
  publicUrl: "https://mryellowaura.github.io/bluexyellow/",

  /** Added before the room code, so our codes never collide with other PeerJS websites. The old name stays here: it is a technical address. */
  peerPrefix: "duo-arcade-v1-",

  /** The free public PeerJS broker. It only introduces the two browsers to each other. */
  broker: { host: "0.peerjs.com", port: 443, path: "/", secure: true },

  /**
   * Servers that help the two browsers find a direct path.
   * STUN is free and is enough for most home networks. Some mobile and university
   * networks block direct paths and need a TURN relay. Add one like this:
   *   { urls: "turn:your.server:3478", username: "...", credential: "..." }
   * This file is public on GitHub, so only use short-lived or restricted TURN credentials.
   */
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" }
  ]
};

/** The broker used by `npm run broker`. It is only accepted on this computer. */
export const localBroker = { host: "127.0.0.1", port: 9000, path: "/", secure: false };

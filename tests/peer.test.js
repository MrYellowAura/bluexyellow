import test from "node:test";
import assert from "node:assert/strict";
import { Emitter } from "../docs/js/shared/emitter.js";

test("a connection that opens twice is one guest, and a second connection is another", async () => {
  const peers = [];
  globalThis.location ??= { hostname: "example.com", search: "" };
  globalThis.window = { Peer: class extends Emitter { constructor() { super(); peers.push(this); } destroy() {} } };
  const { HostLink } = await import("../docs/js/net/peer.js");
  const link = new HostLink("ABC234", "token"), guests = [];
  link.on("guest", (conn) => guests.push(conn));
  const [a, b] = [new Emitter(), new Emitter()];
  for (const conn of [a, b]) { conn.close = () => {}; peers[0].emit("connection", conn); }
  a.emit("open"); a.emit("open"); b.emit("open");
  assert.deepEqual(guests, [a, b]);
  link.close();
});

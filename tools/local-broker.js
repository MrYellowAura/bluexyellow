/**
 * A very small PeerJS broker for tests on this computer. Start: npm run broker
 * Then open both windows with "?broker=local". No packages needed.
 */
import http from "node:http";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

function frame(text) {
  const body = Buffer.from(text);
  const head = body.length < 126 ? Buffer.from([0x81, body.length])
    : body.length < 65536 ? Buffer.from([0x81, 126, body.length >> 8, body.length & 255])
    : (() => { const b = Buffer.alloc(10); b[0] = 0x81; b[1] = 127; b.writeBigUInt64BE(BigInt(body.length), 2); return b; })();
  return Buffer.concat([head, body]);
}

export function startBroker(port = 9000) {
  const clients = new Map(); // id -> { socket, token }
  const server = http.createServer((request, response) => response.writeHead(200, { "Access-Control-Allow-Origin": "*" }).end("local broker"));
  server.on("upgrade", (request, socket) => {
    const query = new URL(request.url, "http://x").searchParams;
    const id = query.get("id"), token = query.get("token");
    const accept = createHash("sha1").update(request.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    const send = (to, message) => to.writable && to.write(frame(JSON.stringify(message)));
    const known = clients.get(id);
    if (known && known.token !== token) { send(socket, { type: "ID-TAKEN", payload: { msg: "ID is taken" } }); socket.end(); return; }
    clients.set(id, { socket, token });
    send(socket, { type: "OPEN" });

    let waiting = Buffer.alloc(0), text = [];
    socket.on("data", (data) => {
      waiting = Buffer.concat([waiting, data]);
      for (;;) {
        if (waiting.length < 2) return;
        const last = waiting[0] & 0x80, kind = waiting[0] & 15;
        let length = waiting[1] & 127, at = 2;
        if (length === 126) { if (waiting.length < 4) return; length = waiting.readUInt16BE(2); at = 4; }
        else if (length === 127) { if (waiting.length < 10) return; length = Number(waiting.readBigUInt64BE(2)); at = 10; }
        if (waiting.length < at + 4 + length) return;
        const mask = waiting.subarray(at, at + 4);
        const body = Buffer.from(waiting.subarray(at + 4, at + 4 + length).map((b, i) => b ^ mask[i % 4]));
        waiting = waiting.subarray(at + 4 + length);
        if (kind === 8) return socket.end();
        if (kind > 2) continue;
        text.push(body);
        if (!last) continue;
        const message = JSON.parse(Buffer.concat(text).toString());
        text = [];
        if (message.type === "HEARTBEAT") continue;
        const target = clients.get(message.dst);
        if (target) send(target.socket, { ...message, src: id });
        else if (message.type === "OFFER") send(socket, { type: "EXPIRE", src: message.dst, dst: id });
      }
    });
    const gone = () => { if (clients.get(id)?.socket === socket) clients.delete(id); };
    socket.on("close", gone);
    socket.on("error", gone);
  });
  return new Promise((done) => server.listen(port, "127.0.0.1", () => done({
    close() { for (const c of clients.values()) c.socket.destroy(); server.close(); }
  })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) startBroker().then(() => console.log("Local broker is ready. Open both windows with ?broker=local"));

/** Node.js version: the same website as GitHub Pages, plus saved player history. Start: npm start */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Database } from "./server/database.js";
import { createApp } from "./server/app.js";
import { config } from "./docs/js/config.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const folder = process.env.DUO_DATA || path.join(here, "data");

let database;
try { database = new Database(folder); } catch (error) {
  console.error("Could not open the saved data: " + error.message);
  process.exit(1);
}
const server = createApp({ website: path.join(here, "docs"), database, version: config.version });
server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE"
    ? `Port ${port} is already in use. Is the website already running? Another port: PORT=3001 npm start`
    : error.message);
  process.exit(1);
});
server.listen(port, "127.0.0.1", () => {
  console.log(`${config.name} is ready: http://localhost:${port}`);
  console.log(`Player history is saved in ${folder}`);
});

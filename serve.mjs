// Máy chủ nhỏ để mở app trên máy này: http://localhost:4173
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  res.end(readFileSync(new URL("./dist/index.html", import.meta.url)));
}).listen(port, "127.0.0.1", () => console.log(`FITUR Booth Coach: http://localhost:${port}`));

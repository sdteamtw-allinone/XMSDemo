import { createReadStream } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";

const root = new URL("./", import.meta.url).pathname.replace(/^\/(.:)/, "$1");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};
const host = process.env.XMS_HOST || "127.0.0.1";
const port = Number(process.env.XMS_PORT || 4173);

createServer((request, response) => {
  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  const requestPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = normalize(join(root, decodeURIComponent(requestPath)));
  if (!filePath.startsWith(normalize(root))) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  const stream = createReadStream(filePath);
  stream.once("open", () => {
    response.writeHead(200, { "Content-Type": types[extname(filePath)] || "application/octet-stream" });
    if (request.method === "HEAD") {
      stream.destroy();
      response.end();
    } else stream.pipe(response);
  });
  stream.once("error", error => {
    if (response.headersSent) response.destroy(error);
    else response.writeHead(404).end("Not found");
  });
}).listen(port, host, () => {
  console.log(`XMS prototype: http://127.0.0.1:${port}`);
  if (host === "0.0.0.0") {
    const addresses = Object.values(networkInterfaces())
      .flat()
      .filter(address => address && address.family === "IPv4" && !address.internal)
      .map(address => address.address);
    for (const address of [...new Set(addresses)]) {
      console.log(`LAN access:    http://${address}:${port}`);
    }
  }
});

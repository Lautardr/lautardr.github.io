// Serves the exported site from ./out. Usage: npm run preview [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve("out");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".txt": "text/plain", ".pdf": "application/pdf", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon",
};

export function serve(port) {
  const server = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = path.join(root, url === "/" ? "index.html" : url);
    const send = async (target, status) => {
      const ext = path.extname(target);
      const body = await readFile(target);
      const zip = /html|css|js|svg|txt/.test(ext);
      res.writeHead(status, {
        "Content-Type": types[ext] ?? "application/octet-stream",
        ...(zip && { "Content-Encoding": "gzip" }),
        "Cache-Control": url.startsWith("/_next/static") ? "max-age=31536000, immutable" : "no-cache",
      });
      res.end(zip ? gzipSync(body) : body);
    };
    if (!file.startsWith(root)) return res.writeHead(403).end();
    await send(file, 200).catch(() => send(path.join(root, "404.html"), 404)).catch(() => res.writeHead(404).end());
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 4173);
  await serve(port);
  console.log(`http://localhost:${port}`);
}

import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".wasm": "application/wasm",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
};

export function staticPreview(directory) {
  const root = resolve(directory);
  async function file(path) {
    const info = await stat(path).catch(error => {
      if (["ENOENT", "ENOTDIR"].includes(error.code)) return undefined;
      throw error;
    });
    return info?.isFile() ? { path, length: info.size } : undefined;
  }

  return createServer(async (request, response) => {
    try {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" }).end();
        return;
      }
      const url = new URL(request.url ?? "/", "http://localhost");
      const decoded = decodeURIComponent(url.pathname);
      const path = resolve(root, "." + decoded);
      let found;
      if (path === root || path.startsWith(root + sep)) {
        found = (await file(path)) ?? (await file(join(path, "index.html")));
        if (decoded === "/404" || decoded === "/404/") found = undefined;
        if (
          found &&
          found.path === join(path, "index.html") &&
          !url.pathname.endsWith("/")
        ) {
          response
            .writeHead(308, { Location: url.pathname + "/" + url.search })
            .end();
          return;
        }
      }
      const status = found ? 200 : 404;
      found ??= await file(join(root, "404.html"));
      if (!found) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(status, {
        "Content-Type":
          mime[extname(found.path).toLowerCase()] || "application/octet-stream",
        "Content-Length": found.length,
      });
      if (request.method === "HEAD") {
        response.end();
        return;
      }
      const stream = createReadStream(found.path);
      stream.on("error", error => response.destroy(error));
      response.on("close", () => stream.destroy());
      stream.pipe(response);
    } catch (error) {
      if (!response.headersSent)
        response.writeHead(error instanceof URIError ? 400 : 500).end();
      else response.destroy();
    }
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const [directory = "dist", port = "4178", host = "127.0.0.1"] =
    process.argv.slice(2);
  staticPreview(directory).listen(Number(port), host, () =>
    process.stdout.write(`Preview http://${host}:${port}\n`)
  );
}

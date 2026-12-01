import { spawn, execFileSync } from "node:child_process";
import { createHash, X509Certificate } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createSecureServer } from "node:http2";
import { join, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const artifactDir = resolve(
  process.env.LH_ARTIFACT_DIR || "artifacts/redesign-v2/phase-5"
);
const cli = process.env.LIGHTHOUSE_CLI;
if (!cli || !process.env.CHROME_PATH) {
  throw new Error(
    "Set LIGHTHOUSE_CLI and CHROME_PATH to the Lighthouse CLI and Chromium paths."
  );
}

const routes = [
  { name: "home", path: "/" },
  { name: "posts", path: "/posts/" },
  { name: "memory", path: "/posts/claude-code-memory/" },
  { name: "gallery", path: "/gallery/" },
  { name: "asakusa", path: "/gallery/Japan%20-%20Asakusa/" },
  { name: "about", path: "/about/" },
];
const forms = ["mobile", "desktop"];
const thresholds = {
  performance: 95,
  accessibility: 98,
  "best-practices": 98,
  seo: 100,
  lcpMs: 1800,
  cls: 0.02,
};
const categories = ["performance", "accessibility", "best-practices", "seo"];
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};
const source = resolve("dist");
const responses = new Map();
const out = join(artifactDir, "lighthouse");
await mkdir(out, { recursive: true });
const tls = await mkdtemp(join(artifactDir, ".tls-"));
const key = join(tls, "key.pem");
const cert = join(tls, "cert.pem");
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "ec",
    "-pkeyopt",
    "ec_paramgen_curve:prime256v1",
    "-nodes",
    "-keyout",
    key,
    "-out",
    cert,
    "-days",
    "1",
    "-subj",
    "/CN=localhost",
    "-addext",
    "subjectAltName=DNS:localhost,IP:127.0.0.1",
  ],
  { stdio: "ignore" }
);
const publicKey = new X509Certificate(await readFile(cert)).publicKey;
const spki = createHash("sha256")
  .update(publicKey.export({ type: "spki", format: "der" }))
  .digest("base64");

async function responseFor(file) {
  if (!responses.has(file)) {
    const data = await readFile(file);
    const type =
      mime[file.slice(file.lastIndexOf("."))] || "application/octet-stream";
    const compressed =
      /^(text\/|application\/(?:xml|javascript|json)|image\/svg)/.test(type)
        ? gzipSync(data)
        : null;
    responses.set(file, { data, type, compressed });
  }
  return responses.get(file);
}

const server = createSecureServer(
  { key: await readFile(key), cert: await readFile(cert), allowHTTP1: true },
  async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url, "https://localhost").pathname
      );
      let file = resolve(source, "." + pathname);
      if (file !== source && !file.startsWith(source + sep))
        throw new Error("Outside dist");
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      const { data, type, compressed } = await responseFor(file);
      response.setHeader("Content-Type", type);
      response.setHeader("Vary", "Accept-Encoding");
      const body =
        compressed && request.headers["accept-encoding"]?.includes("gzip")
          ? compressed
          : data;
      if (body === compressed) response.setHeader("Content-Encoding", "gzip");
      response.setHeader("Content-Length", body.length);
      response.end(request.method === "HEAD" ? undefined : body);
    } catch {
      response.writeHead(404);
      response.end();
    }
  }
);
const benchmarks = [];
try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const base = "https://localhost:" + server.address().port;
  for (const form of forms) {
    for (const route of routes) {
      if (
        process.env.LH_ROUTES &&
        !process.env.LH_ROUTES.split(",").includes(route.name)
      )
        continue;
      if (process.env.LH_FORM && process.env.LH_FORM !== form) continue;
      const url = base + route.path;
      const filename = join(out, form + "-" + route.name + ".json");
      const flags = [
        "--output=json",
        "--output-path=" + filename,
        "--only-categories=" + categories.join(","),
        "--quiet",
        "--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage --ignore-certificate-errors-spki-list=" +
          spki,
      ];
      if (form === "desktop") flags.push("--preset=desktop");
      const exit = await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [cli, url, ...flags], {
          stdio: "inherit",
        });
        child.once("error", reject);
        child.once("exit", resolve);
      });
      if (exit !== 0)
        throw new Error(`Lighthouse failed: ${form} ${route.path} (${exit})`);
      const result = JSON.parse(await readFile(filename, "utf8"));
      const scores = Object.fromEntries(
        categories.map(category => [
          category,
          Math.round(result.categories[category].score * 100),
        ])
      );
      const lcpMs = result.audits["largest-contentful-paint"].numericValue;
      const cls = result.audits["cumulative-layout-shift"].numericValue;
      const gates = Object.fromEntries(
        categories.map(category => [
          category,
          scores[category] >= thresholds[category],
        ])
      );
      gates.lcpMs = lcpMs <= thresholds.lcpMs;
      gates.cls = cls <= thresholds.cls;
      const auditFailures = Object.fromEntries(
        categories.map(category => [
          category,
          result.categories[category].auditRefs
            .filter(
              audit =>
                audit.weight > 0 &&
                result.audits[audit.id].score !== null &&
                result.audits[audit.id].score < 1
            )
            .map(audit => audit.id),
        ])
      );
      const entry = {
        route: route.path,
        form,
        scores,
        lcpMs,
        cls,
        gates,
        auditFailures,
        report: "lighthouse/" + form + "-" + route.name + ".json",
        lighthouseVersion: result.lighthouseVersion,
        userAgent: result.environment?.hostUserAgent,
      };
      benchmarks.push(entry);
      process.stdout.write(
        form + " " + route.path + " " + JSON.stringify({ scores, lcpMs, cls, gates }) + "\n"
      );
    }
  }
} finally {
  server.close();
  await rm(tls, { recursive: true });
  const passed =
    benchmarks.length > 0 &&
    benchmarks.every(entry => Object.values(entry.gates).every(Boolean));
  await writeFile(
    join(artifactDir, "lighthouse-report.json"),
    JSON.stringify({ thresholds, passed, benchmarks }, null, 2) + "\n"
  );
  if (!passed) process.exitCode = 1;
}

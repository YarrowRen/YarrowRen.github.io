import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeHTML } from "entities";

const mermaidImage = /<(?:img|source)\b(?=[^>]*\bid="mermaid-[^"]+")[^>]*>/g;
const imageUrl = /((?:src|srcset)=")data:image\/svg\+xml([^,]*),([^"]+)"/;

export async function publishReadingDiagrams(output) {
  const dir = fileURLToPath(output);
  const root = join(dir, "posts");
  const folder = "generated/reading-diagrams";
  const assets = new Map();
  for (const file of await readdir(root, { recursive: true })) {
    if (basename(file) !== "index.html") continue;
    const path = join(root, file);
    const html = await readFile(path, "utf8");
    const next = html.replace(mermaidImage, image =>
      image.replace(imageUrl, (_, start, params, value) => {
        const data = decodeHTML(value);
        const svg = params.includes(";base64")
          ? Buffer.from(data, "base64").toString("utf8")
          : decodeURIComponent(data);
        const name =
          createHash("sha256").update(svg).digest("hex").slice(0, 24) + ".svg";
        assets.set(name, svg);
        return start + "/" + folder + "/" + name + '"';
      })
    );
    if (next !== html) await writeFile(path, next);
  }
  if (!assets.size) return;
  const imageDir = join(dir, folder);
  await mkdir(imageDir, { recursive: true });
  await Promise.all(
    [...assets].map(([name, svg]) => writeFile(join(imageDir, name), svg))
  );
}

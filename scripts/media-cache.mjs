import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

export function digest(data) {
  return createHash("sha256").update(data).digest("hex");
}

export async function recipeKey(script) {
  const sources = await Promise.all(
    [script, new URL("../package-lock.json", import.meta.url)].map(url =>
      readFile(new URL(url))
    )
  );
  return digest(
    Buffer.concat([...sources, Buffer.from(JSON.stringify(sharp.versions))])
  );
}

export async function readCache(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" || error instanceof SyntaxError) return {};
    throw error;
  }
}

export async function writeAtomic(path, data) {
  await mkdir(dirname(path), { recursive: true });
  const staging = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(staging, data);
    await rename(staging, path);
  } finally {
    await rm(staging, { force: true });
  }
}

export function writeJson(path, data) {
  return writeAtomic(path, JSON.stringify(data, null, 2) + "\n");
}

export async function hasFile(path, bytes) {
  try {
    const file = await stat(path);
    return file.isFile() && file.size === bytes && bytes > 0;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

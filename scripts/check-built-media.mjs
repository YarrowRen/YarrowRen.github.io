import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const originals = "public/assets/gallery";
const manifest = JSON.parse(
  readFileSync("src/generated/gallery-manifest.json", "utf8")
);
assert.equal(manifest.version, 1);
const travelAlbums = JSON.parse(
  readFileSync("dist/gallery-index.json", "utf8")
);
const travelById = new Map(travelAlbums.map(album => [album.id, album]));
assert.equal(travelAlbums.length, 10);
assert.equal(travelAlbums.filter(album => album.region === "japan").length, 6);
assert.equal(travelAlbums.filter(album => album.region === "nz").length, 4);
let travelVariants = 0;
const albumNames = readdirSync(originals, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
assert(albumNames.length >= 10);
assert.deepEqual(
  manifest.albums.map(album => album.directory).sort(),
  albumNames
);
let photos = 0;
let exif = 0;

for (const album of manifest.albums) {
  const input = join(originals, album.directory);
  const { cover } = JSON.parse(readFileSync(join(input, "meta.json"), "utf8"));
  const files = readdirSync(input)
    .filter(file => /\.(jpe?g|png|webp)$/i.test(file))
    .sort();
  assert.deepEqual(album.photos.map(photo => photo.filename).sort(), files);
  assert(album.photos.some(photo => photo.filename === cover));

  const entry = travelById.get(album.slug);
  assert(entry && entry.href === album.href, album.slug);
  assert.equal(entry.photos.length, album.photos.length);
  assert.equal(album.photos[entry.cover].filename, cover);

  for (const [i, photo] of album.photos.entries()) {
    const indexed = entry.photos[i];
    assert.equal(entry.originalBase + indexed.file, photo.full);
    assert.deepEqual(indexed.exif, photo.exif);
    assert.equal(Boolean(indexed.mediumAvif), Boolean(photo.mediumAvif));
    const { width, height, aspectRatio, orientation, lqip, dominantColor } =
      photo;
    assert(width > 0 && height > 0 && aspectRatio === width / height);
    assert.equal(
      orientation,
      width === height ? "square" : width > height ? "landscape" : "portrait"
    );
    assert.match(lqip, /^data:image\/webp;base64,UklGR/);
    assert.match(dominantColor, /^#[\da-f]{6}$/);
    assert(existsSync("dist" + decodeURIComponent(photo.full)));
    if (photo.exif) exif++;

    assert.equal(Boolean(photo.mediumAvif), photo.filename === cover);
    const variants = [
      ["avif", 640, "avif"],
      ["webp", 640, "webp"],
      ["medium", 1440, "webp"],
    ];
    if (photo.filename === cover) variants.push(["mediumAvif", 1440, "avif"]);
    for (const [variant, maxWidth, ext] of variants) {
      const output = photo[variant];
      assert(
        output.width > 0 &&
          output.width <= maxWidth &&
          output.width <= width &&
          output.height > 0
      );
      assert(output.src.startsWith(`/generated/gallery/${album.slug}/`));
      assert(output.src.endsWith(`-${maxWidth}.${ext}`));
      assert(statSync("dist" + output.src).size > 0);
      assert.equal(
        output.src,
        `/generated/gallery/${entry.id}/${indexed.key}-${maxWidth}.${ext}`
      );
      travelVariants++;
    }
    photos++;
  }
}
assert(exif > 0, "Expected some gallery photos with EXIF");
assert.equal(photos, 332);
assert.equal(travelVariants, 1006);

const journey = JSON.parse(
  readFileSync("src/lib/pixel-journey/manifest.json", "utf8")
);
const journeyArt = new Set([
  join("items", "drops.png"),
  join("gear", journey.umbrella.sprite),
  ...Object.entries(journey.npcs).map(([id, config]) =>
    join("npcs", id, config.sprite)
  ),
]);
assert.equal(Object.keys(journey.world.palette).length, 32);
for (const group of ["segments", "connectors"]) {
  for (const [id, piece] of Object.entries(journey[group])) {
    for (const path of Object.values(piece.layers))
      journeyArt.add(join(group, id, path));
  }
}
for (const [id, config] of Object.entries(journey.characters))
  journeyArt.add(join("characters", id, config.sprite));
for (const artwork of journeyArt) {
  const path = join("dist/pixel-journey/assets", artwork);
  const png = readFileSync(path);
  assert.equal(png.toString("ascii", 1, 4), "PNG", path);
  assert.equal(png[24], 8, path + " bit depth");
  assert.equal(png[25], 3, path + " indexed color");
  assert(
    png.equals(readFileSync(join("public/pixel-journey/assets", artwork)))
  );
}
assert(!existsSync("dist/pixel-journey/assets/world.json"));

assert.equal(journey.items.items.length, 16);
assert.equal(new Set(journey.items.items.map(item => item.id)).size, 16);
const ui = "dist/pixel-journey/ui";
for (const file of [
  "sun.png",
  "moon.png",
  "social-rss.png",
  "org-zuoyebang.png",
  "org-lightspeed.png",
  "org-hougarden.png",
  "org-uoa.png",
  "org-swu.png",
  ...journey.items.items.map(item => {
    assert(item.clue.length > 8, item.id);
    assert.equal(item.icon, "../ui/drop-" + item.id + ".png");
    return "drop-" + item.id + ".png";
  }),
]) {
  const path = join(ui, file);
  const { width, height, hasAlpha, format } = await sharp(path).metadata();
  assert.deepEqual(
    [width, height, hasAlpha, format],
    [48, 48, true, "png"],
    file
  );
  assert(
    readFileSync(path).equals(
      readFileSync(join("public/pixel-journey/ui", file))
    ),
    file
  );
}
const living = JSON.parse(
  readFileSync("src/lib/pixel-journey/living-data.json", "utf8")
);
const livingArt = [
  ...Object.entries(living.props).map(([id, { size }]) => [
    `props/${id}`,
    size,
    true,
  ]),
  ...[...new Set(Object.values(living.liveries))].map(id => [
    `props/bus-${id}`,
    [108, 44],
    true,
  ]),
  ...Object.entries(living.sky).map(([id, size]) => [`sky/${id}`, size, false]),
  ...Object.keys(journey.npcs).map(id => [`portraits/${id}`, [24, 24], false]),
];
const livingPalette = new Set(
  Object.values(journey.world.palette).map(hex =>
    Number.parseInt(hex.slice(1), 16)
  )
);
for (const [name, [width, height], grounded] of livingArt) {
  const file = `pixel-journey/${name}.png`;
  const png = readFileSync(join("dist", file));
  assert(png.equals(readFileSync(join("public", file))), file);
  assert.equal(png[25], 3, file + " indexed color");
  const { data, info } = await sharp(png)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.deepEqual([info.width, info.height], [width * 2, height * 2], file);
  for (let y = 0; y < info.height; y += 2) {
    for (let x = 0; x < info.width; x += 2) {
      const cell = (y * info.width + x) * 4;
      const color = data.readUInt32BE(cell);
      const alpha = data[cell + 3];
      assert(
        alpha === 0 || (alpha === 255 && livingPalette.has(color >>> 8)),
        file + " palette"
      );
      for (const offset of [4, info.width * 4, (info.width + 1) * 4]) {
        assert.equal(
          data.readUInt32BE(cell + offset),
          color,
          file + " half-pixel"
        );
      }
    }
  }
  if (grounded) {
    const bottom = data.subarray(data.length - info.width * 4);
    assert(
      bottom.some((channel, i) => i % 4 === 3 && channel === 255),
      file + " bottom trim"
    );
  }
}

const pixelFont = readFileSync("dist/fonts/fusion-pixel-12px-ui.woff2");
assert.equal(pixelFont.toString("ascii", 0, 4), "wOF2");
assert(pixelFont.length <= 50_000);

const avatar = "dist/avatar-widget";
const model = join(avatar, "live2d/model-gaze-static-v3");
const results = [];
for (const [path, width, budget] of [
  [join(avatar, "desk.webp"), 720, 150_000],
  [join(avatar, "desk.avif"), 720, 150_000],
  [join(model, "texture_00.1024.webp"), 1024, 800_000],
  [join(model, "texture_00.2048.webp"), 2048, 800_000],
]) {
  const size = statSync(path).size;
  const image = await sharp(path).metadata();
  assert(size > 0 && size <= budget, `${path}: ${size} bytes`);
  assert(image.width === width && image.hasAlpha, path);
  results.push(`${path}: ${size} bytes`);
}
for (const name of ["模型预览.png", "待应用的VTS设置.json", "验证记录.json"]) {
  assert(!existsSync(join(model, name)), `Development asset in dist: ${name}`);
}
for (const path of [
  join(avatar, "widget.js"),
  join(avatar, "desk.png"),
  join(model, "Model.moc3"),
  join(model, "texture_00.png"),
]) {
  assert(statSync(path).size > 0);
}
process.stdout.write(
  `Verified ${manifest.albums.length} albums, ${photos} photos, ${photos * 3 + manifest.albums.length} deployed variants and ${exif} photos with EXIF.\nVerified ${journeyArt.size} indexed world PNGs and ${livingArt.length} living-world PNGs with the bundled manifests.\n${results.join("\n")}\n`
);

import manifest from "@/generated/gallery-manifest.json";

export type GalleryAlbum = (typeof manifest.albums)[number];
export type GalleryPhoto = GalleryAlbum["photos"][number];

const albumNames: Record<string, string> = {
  "japan-akihabara": "东京秋叶原",
  "japan-asakusa": "东京浅草",
  "japan-kyoto": "京都",
  "japan-osaka": "大阪",
  "japan-shinjuku": "东京新宿",
  "japan-toyosato": "丰乡",
  "nz-devonport": "德文波特",
  "nz-queenstown": "皇后镇",
  "nz-tekapo": "特卡波",
  "nz-wellington": "惠灵顿",
};

export function describeAlbum(album: GalleryAlbum) {
  const { metadata, directory } = album;
  const title = metadata.title || directory;
  const [region, place] = title.split(" - ");
  const name =
    albumNames[album.slug] ??
    (region === "Tokyo" && place ? `${place}, Tokyo` : place || title);
  const country = album.slug.startsWith("nz-") ? "New Zealand" : "Japan";
  const countryLabel = country === "Japan" ? "日本" : "新西兰";
  const [latitude, longitude] = (metadata.location || "")
    .split(",")
    .map(Number);
  const coordinates =
    Number.isFinite(latitude) && Number.isFinite(longitude)
      ? { latitude, longitude }
      : undefined;
  const coordinateLabel = coordinates
    ? `${Math.abs(latitude).toFixed(2)}°${latitude < 0 ? "S" : "N"} · ${Math.abs(longitude).toFixed(2)}°${longitude < 0 ? "W" : "E"}`
    : "";
  const cover =
    album.photos.find(photo => photo.filename === metadata.cover) ??
    album.photos[0];
  return { name, country, coordinates, coordinateLabel, countryLabel, cover };
}

export function photoRows(photos: GalleryPhoto[]) {
  const rows: GalleryPhoto[][] = [];
  let row: GalleryPhoto[] = [];
  let ratio = 0;
  for (const photo of photos) {
    row.push(photo);
    ratio += photo.aspectRatio;
    if (row.length >= 3 || (row.length >= 2 && ratio >= 2.8)) {
      rows.push(row);
      row = [];
      ratio = 0;
    }
  }
  if (row.length === 1 && rows.at(-1)?.length === 3) {
    row.unshift(rows.at(-1)!.pop()!);
  }
  if (row.length) rows.push(row);
  return rows;
}

export function exposure(exif: GalleryPhoto["exif"]) {
  if (!exif) return "";
  return (
    [
      exif.focalLength && `${Math.round(exif.focalLength * 10) / 10} mm`,
      exif.aperture && `ƒ/${Math.round(exif.aperture * 10) / 10}`,
      exif.shutterSpeed &&
        (exif.shutterSpeed < 1
          ? `1/${Math.round(1 / exif.shutterSpeed)} s`
          : `${exif.shutterSpeed} s`),
      exif.iso && `ISO ${exif.iso}`,
    ]
      .filter(Boolean)
      .join(" · ") ||
    exif.camera ||
    ("lens" in exif ? exif.lens : "")
  );
}

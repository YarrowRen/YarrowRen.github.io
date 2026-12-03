import manifest from "@/generated/gallery-manifest.json";

export type GalleryAlbum = (typeof manifest.albums)[number];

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
  const countryLabel = album.slug.startsWith("nz-") ? "新西兰" : "日本";
  const cover =
    album.photos.find(photo => photo.filename === metadata.cover) ??
    album.photos[0];
  return { name, countryLabel, cover };
}

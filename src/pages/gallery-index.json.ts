import manifest from "@/generated/gallery-manifest.json";
import { describeAlbum } from "@/components/gallery/data";
import { photoMedia, type JourneyAlbum } from "@/utils/gallery-index";

export function GET() {
  const albums = manifest.albums.map((album): JourneyAlbum => {
    const { name, cover } = describeAlbum(album);
    const firstPath = album.photos[0].full;
    const originalBase = firstPath.slice(0, firstPath.lastIndexOf("/") + 1);
    const entry: JourneyAlbum = {
      id: album.slug,
      name,
      region: album.slug.startsWith("nz-") ? "nz" : "japan",
      href: album.href,
      date: album.metadata.date,
      originalBase,
      cover: Math.max(
        0,
        album.photos.findIndex(photo => photo.full === cover.full)
      ),
      photos: album.photos.map(photo => ({
        key: photo.avif.src
          .split("/")
          .at(-1)!
          .replace(/-640\.avif$/, ""),
        file: photo.full.slice(originalBase.length),
        width: photo.width,
        height: photo.height,
        color: photo.dominantColor,
        exif: "exif" in photo ? photo.exif : undefined,
        mediumAvif: "mediumAvif" in photo ? true : undefined,
      })),
    };
    for (const [i, photo] of album.photos.entries()) {
      const paths = photoMedia(entry, entry.photos[i]);
      if (
        paths.avif !== photo.avif.src ||
        paths.webp !== photo.webp.src ||
        paths.medium !== photo.medium.src ||
        paths.full !== photo.full ||
        paths.mediumAvif !==
          ("mediumAvif" in photo ? photo.mediumAvif?.src : undefined)
      )
        throw new Error(
          "相册衍生图不符合索引路径契约：" + album.slug + "/" + photo.filename
        );
    }
    return entry;
  });
  return Response.json(albums);
}

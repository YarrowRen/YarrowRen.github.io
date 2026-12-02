export interface CaptureExif {
  camera?: string;
  lens?: string;
  focalLength?: number;
  aperture?: number;
  shutterSpeed?: number;
  iso?: number;
}

export interface JourneyPhoto {
  key: string;
  file: string;
  width: number;
  height: number;
  color: string;
  exif?: CaptureExif;
  mediumAvif?: true;
}

export interface JourneyAlbum {
  id: string;
  name: string;
  region: "japan" | "nz";
  href: string;
  date: string;
  originalBase: string;
  cover: number;
  photos: JourneyPhoto[];
}

export function photoMedia(album: JourneyAlbum, photo: JourneyPhoto) {
  const stem = `/generated/gallery/${album.id}/${photo.key}`;
  return {
    avif: stem + "-640.avif",
    webp: stem + "-640.webp",
    medium: stem + "-1440.webp",
    mediumAvif: photo.mediumAvif ? stem + "-1440.avif" : undefined,
    full: album.originalBase + photo.file,
  };
}

export function photoExif(exif?: CaptureExif) {
  if (!exif) return "";
  const n = (value: number) => Math.round(value * 10) / 10;
  return [
    exif.camera,
    exif.lens,
    exif.focalLength && n(exif.focalLength) + " mm",
    exif.aperture && "ƒ/" + n(exif.aperture),
    exif.shutterSpeed &&
      (exif.shutterSpeed < 1
        ? "1/" + Math.round(1 / exif.shutterSpeed) + " s"
        : exif.shutterSpeed + " s"),
    exif.iso && "ISO " + exif.iso,
  ]
    .filter(Boolean)
    .join(" · ");
}

import {
  photoExif,
  photoMedia,
  type JourneyAlbum,
  type JourneyPhoto,
} from "@/utils/gallery-index";
import type { Zone } from "@/lib/pixel-journey";
import type { createLightbox } from "@/components/gallery/ExhibitionLightbox";
import { mountPixelScrollbar } from "./pixel-scrollbar";

let index: Promise<JourneyAlbum[]> | undefined;

function loadIndex() {
  index ??= fetch("/gallery-index.json")
    .then(response => {
      if (!response.ok) throw new Error("相册索引加载失败");
      return response.json() as Promise<JourneyAlbum[]>;
    })
    .catch(error => {
      index = undefined;
      throw error;
    });
  return index;
}

function picture(album: JourneyAlbum, photo: JourneyPhoto) {
  const media = photoMedia(album, photo);
  const element = document.createElement("picture");
  const avif = document.createElement("source");
  avif.type = "image/avif";
  avif.srcset = media.avif;
  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  image.width = photo.width;
  image.height = photo.height;
  image.decoding = "async";
  element.style.backgroundColor = photo.color;
  image.src = media.webp;
  element.append(avif, image);
  return element;
}

const tokyoAlbums = ["japan-asakusa", "japan-akihabara", "japan-shinjuku"];

export function mountPixelGallery(
  el: HTMLElement,
  root: HTMLElement,
  signal: AbortSignal,
  initialZone?: Zone
) {
  function get<T extends HTMLElement>(name: string) {
    return el.querySelector<T>("[data-gallery-" + name + "]")!;
  }

  const browser = get("browser");
  const loading = get("loading");
  const message = get("message");
  const retry = get<HTMLButtonElement>("retry");
  const grid = get<HTMLUListElement>("grid");
  const scroll = get("scroll");
  const regions = [
    ...el.querySelectorAll<HTMLButtonElement>("[data-gallery-region]"),
  ];
  const city = get<HTMLButtonElement>("city");
  const back = get<HTMLButtonElement>("albums");
  const room = get<HTMLButtonElement>("darkroom");
  const lightbox = root.querySelector<HTMLDialogElement>(
    "[data-pixel-exhibition]"
  )!;
  const narrow = matchMedia("(max-width: 767px)");
  const opts = { signal };
  let roomController:
    | Promise<ReturnType<typeof createLightbox> | undefined>
    | undefined;
  let albums: JourneyAlbum[] = [];
  let zone = initialZone;
  let region = "all";
  let album: JourneyAlbum | undefined;
  let previewAlbum: JourneyAlbum | undefined;
  let page = 0;
  let focusPhoto = 0;
  let lastAlbumId = "";
  let opening = false;
  let requestedAlbum: string | undefined;

  function cityRank(entry: JourneyAlbum) {
    if (zone?.galleryHref === entry.href) return 2;
    if (
      (zone?.id === "tokyo-east" || zone?.id === "tokyo-yokohama") &&
      tokyoAlbums.includes(entry.id)
    )
      return 1;
    return 0;
  }

  function updateCity() {
    get("city-label").textContent =
      "当前漫步 · " + (zone?.label.replace(/^日本 · /, "") ?? "东京");
    city.title =
      zone?.id === "tokyo-yokohama"
        ? "优先显示邻近的东京相册"
        : "优先显示当前位置的相册";
  }

  async function openRoom(
    entry: JourneyAlbum,
    photoIndex: number,
    trigger: HTMLButtonElement
  ) {
    if (opening || lightbox.open || signal.aborted) return;
    opening = true;
    try {
      roomController ??= import("@/components/gallery/ExhibitionLightbox").then(
        ({ createLightbox }) =>
          signal.aborted
            ? undefined
            : createLightbox(lightbox, signal, undefined, () => {})
      );
      const viewer = await roomController;
      if (
        !viewer ||
        !el.closest("dialog")?.open ||
        !trigger.getClientRects().length
      )
        return;
      trigger.focus({ preventScroll: true });
      viewer.open(
        entry.photos.map((photo, i) => {
          const media = photoMedia(entry, photo);
          const caption = entry.name + " · " + (i + 1);
          return {
            src: media.medium,
            avif: media.mediumAvif,
            full: media.full,
            thumb: media.webp,
            color: photo.color,
            exif: photoExif(photo.exif),
            alt: caption,
            caption,
          };
        }),
        photoIndex
      );
    } catch {
      roomController = undefined;
      get("status").textContent = "暗房暂时无法打开，请重试。";
    } finally {
      opening = false;
    }
  }

  function showExif(entry: JourneyAlbum, index: number) {
    get("exif").textContent =
      photoExif(entry.photos[index].exif) || "这张照片没有拍摄信息";
  }

  function render(restoreAlbum = false) {
    const list = albums
      .filter(entry => region === "all" || region === entry.region)
      .sort((a, b) => cityRank(b) - cityRank(a));
    const pageSize = album ? (narrow.matches ? 8 : 12) : narrow.matches ? 4 : 6;
    if (restoreAlbum && lastAlbumId) {
      const former = list.findIndex(entry => entry.id === lastAlbumId);
      if (former >= 0) page = Math.floor(former / pageSize);
    }
    const count = album ? album.photos.length : list.length;
    const pages = Math.max(1, Math.ceil(count / pageSize));
    page = Math.min(page, pages - 1);
    const first = page * pageSize;
    get("regions").hidden = !!album;
    get("album-title").hidden = !album;
    get("name").textContent = album?.name ?? "";
    grid.classList.toggle("px-gallery-photos", !!album);
    grid.setAttribute("aria-label", album ? album.name + "照片" : "旅拍相册");
    get("prev").setAttribute("aria-disabled", String(page === 0));
    get("next").setAttribute("aria-disabled", String(page + 1 === pages));
    get("page").textContent = page + 1 + " / " + pages;
    get("status").textContent =
      "第 " +
      get("page").textContent +
      " 页 · " +
      count +
      (album ? " 张照片" : " 个相册");
    for (const button of regions) {
      const key = button.dataset.galleryRegion;
      const total =
        key === "all"
          ? albums.length
          : albums.filter(entry => entry.region === key).length;
      button.setAttribute("aria-pressed", String(key === region));
      button.textContent =
        ({ all: "全部相册", japan: "日本", nz: "新西兰" }[key!] ?? "") +
        " · " +
        total;
    }

    function tile(entry: JourneyAlbum, index: number, isPhoto: boolean) {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "px-gallery-tile";
      button.append(picture(entry, entry.photos[index]));
      if (isPhoto) {
        button.dataset.galleryPhoto = String(index);
        button.setAttribute(
          "aria-label",
          entry.name + "，第 " + (index + 1) + " 张照片"
        );
        const preview = () => {
          focusPhoto = index;
          showExif(entry, index);
        };
        button.addEventListener("pointerenter", preview, opts);
        button.addEventListener("focus", preview, opts);
        button.addEventListener(
          "click",
          () => {
            preview();
            void openRoom(entry, index, button);
          },
          opts
        );
      } else {
        button.dataset.galleryAlbum = entry.id;
        const name = document.createElement("strong");
        name.textContent = entry.name;
        const detail = document.createElement("small");
        detail.textContent =
          (cityRank(entry) ? "漫步附近 · " : "") + entry.photos.length + " 张";
        const caption = document.createElement("span");
        caption.className = "px-gallery-caption";
        caption.append(name, detail);
        button.append(caption);
        if (cityRank(entry)) button.dataset.galleryNearby = "";
        const preview = () => {
          previewAlbum = entry;
          focusPhoto = index;
          showExif(entry, index);
        };
        button.addEventListener("focus", preview, opts);
        button.addEventListener("pointerenter", preview, opts);
        button.addEventListener(
          "click",
          () => {
            lastAlbumId = entry.id;
            album = entry;
            page = 0;
            render();
            back.focus({ preventScroll: true });
          },
          opts
        );
      }
      li.append(button);
      return li;
    }

    const entries = list.slice(page * pageSize, (page + 1) * pageSize);
    grid.replaceChildren(
      ...(album
        ? album.photos
            .slice(first, first + pageSize)
            .map((_, i) => tile(album!, first + i, true))
        : entries.map(entry => tile(entry, entry.cover, false)))
    );
    scroll.scrollTop = 0;
    previewAlbum = album ?? entries[0];
    room.hidden = !previewAlbum;
    focusPhoto = album ? first : (previewAlbum?.cover ?? 0);
    if (previewAlbum) showExif(previewAlbum, focusPhoto);
    if (restoreAlbum) {
      grid
        .querySelector<HTMLButtonElement>(
          `[data-gallery-album="${lastAlbumId}"]`
        )
        ?.focus({ preventScroll: true });
    }
  }

  function returnToAlbums() {
    album = undefined;
    page = 0;
    render(true);
  }

  for (const button of regions)
    button.addEventListener(
      "click",
      () => {
        region = button.dataset.galleryRegion!;
        page = 0;
        render();
      },
      opts
    );
  city.addEventListener(
    "click",
    () => {
      album = undefined;
      region = "japan";
      page = 0;
      render();
    },
    opts
  );
  back.addEventListener("click", returnToAlbums, opts);
  room.addEventListener(
    "click",
    () => {
      if (previewAlbum) void openRoom(previewAlbum, focusPhoto, room);
    },
    opts
  );
  for (const [key, delta] of [
    ["prev", -1],
    ["next", 1],
  ] as const) {
    const button = get<HTMLButtonElement>(key);
    button.addEventListener(
      "click",
      () => {
        if (button.getAttribute("aria-disabled") === "true") return;
        page += delta;
        render();
      },
      opts
    );
  }
  narrow.addEventListener(
    "change",
    () => {
      if (albums.length) {
        page = 0;
        render();
      }
    },
    opts
  );
  mountPixelScrollbar(scroll, signal);

  function selectAlbum(id?: string) {
    requestedAlbum = id;
    if (!albums.length) return;
    const entry = albums.find(item => item.id === id);
    album = entry;
    region = entry?.region ?? "all";
    lastAlbumId = entry?.id ?? "";
    page = 0;
    render();
  }

  function load() {
    el.setAttribute("aria-busy", "true");
    browser.hidden = true;
    loading.hidden = false;
    retry.hidden = true;
    message.textContent = "正在打开旅拍相册…";
    void loadIndex()
      .then(entries => {
        if (signal.aborted) return;
        albums = entries;
        loading.hidden = true;
        browser.hidden = false;
        el.setAttribute("aria-busy", "false");
        updateCity();
        selectAlbum(requestedAlbum);
      })
      .catch(() => {
        if (signal.aborted) return;
        el.setAttribute("aria-busy", "false");
        message.textContent = "相册索引暂时无法读取。";
        retry.hidden = false;
      });
  }

  retry.addEventListener("click", load, opts);
  load();
  return {
    selectAlbum,
    setZone(next: Zone) {
      zone = next;
      updateCity();
      if (albums.length && !album) {
        page = 0;
        render();
      }
    },
  };
}

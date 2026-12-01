export function revealGalleryImages(root: HTMLElement, signal: AbortSignal) {
  root.addEventListener(
    "load",
    event => {
      if (
        event.target instanceof HTMLImageElement &&
        event.target.parentElement?.hasAttribute("data-gallery-media")
      ) {
        event.target.dataset.galleryDecoded = "";
      }
    },
    { capture: true, signal }
  );
}

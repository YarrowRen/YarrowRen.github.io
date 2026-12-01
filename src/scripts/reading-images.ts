import { bindReadingDialog } from "./reading-dialog";

const backdropKey = "lightgallery-background-mode";

export function initReadingImages(
  page: HTMLElement,
  article: HTMLElement,
  signal: AbortSignal
) {
  const dialog = page.querySelector<HTMLDialogElement>(".reading-image-dialog");
  const output = dialog?.querySelector<HTMLImageElement>("img");
  const count = dialog?.querySelector<HTMLElement>("[data-image-count]");
  const zoom = dialog?.querySelector<HTMLButtonElement>("[data-image-zoom]");
  const tone = dialog?.querySelector<HTMLButtonElement>("[data-image-tone]");
  if (!dialog || !output || !count || !zoom || !tone) return;

  const images = [...article.querySelectorAll("img")].filter(
    image => !image.closest("a, button")
  );
  if (!images.length) return;
  bindReadingDialog(dialog, signal);
  let current = 0;

  function applyZoom(active: boolean) {
    dialog!.toggleAttribute("data-image-zoom", active);
    zoom!.setAttribute("aria-pressed", String(active));
    zoom!.setAttribute("aria-label", active ? "Fit image" : "Actual size");
  }

  function render(index: number) {
    current = (index + images.length) % images.length;
    const image = images[current];
    output!.src = image.currentSrc || image.src;
    output!.alt = image.alt;
    count!.textContent = `${current + 1} / ${images.length}`;
    applyZoom(false);
  }

  function applyTone(dark: boolean) {
    dialog!.toggleAttribute("data-image-dark", dark);
    tone!.setAttribute("aria-pressed", String(dark));
  }

  images.forEach((image, index) => {
    const media = image.closest("picture") ?? image;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reading-image-trigger";
    button.setAttribute(
      "aria-label",
      image.alt ? `Enlarge image: ${image.alt}` : "Enlarge image"
    );
    media.before(button);
    button.append(media);
    button.addEventListener(
      "click",
      event => {
        // A pointer can reach the image through the full-width button. Keyboard activation has detail 0.
        if (event.detail && event.target !== image) return;
        button.focus({ preventScroll: true });
        render(index);
        applyTone(localStorage.getItem(backdropKey) === "black");
        dialog.showModal();
      },
      { signal }
    );
  });
  dialog
    .querySelectorAll<HTMLButtonElement>("[data-image-step]")
    .forEach(button => {
      button.disabled = images.length < 2;
      button.addEventListener(
        "click",
        () => render(current + Number(button.dataset.imageStep)),
        { signal }
      );
    });
  dialog.addEventListener(
    "keydown",
    event => {
      if (images.length < 2 || dialog.hasAttribute("data-image-zoom")) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        render(current + (event.key === "ArrowLeft" ? -1 : 1));
      }
    },
    { signal }
  );
  zoom.addEventListener(
    "click",
    () => applyZoom(!dialog.hasAttribute("data-image-zoom")),
    { signal }
  );
  tone.addEventListener(
    "click",
    () => {
      const dark = !dialog.hasAttribute("data-image-dark");
      applyTone(dark);
      localStorage.setItem(backdropKey, dark ? "black" : "white");
    },
    { signal }
  );
}

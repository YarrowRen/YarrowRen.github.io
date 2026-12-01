import { bindReadingDialog } from "./reading-dialog";

export function initDossier(dossier: HTMLElement, signal: AbortSignal) {
  const steps = [...dossier.querySelectorAll<HTMLButtonElement>("[data-step]")];
  const panels = [
    ...dossier.querySelectorAll<HTMLElement>("[data-step-panel]"),
  ];
  const tabs = dossier.querySelector<HTMLElement>("[role='tablist']");

  tabs?.addEventListener(
    "click",
    event => {
      const button =
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>("[data-step]")
          : null;
      if (!button) return;
      const selected = steps.indexOf(button);
      steps.forEach((tab, index) => {
        tab.setAttribute("aria-selected", String(index === selected));
        tab.tabIndex = index === selected ? 0 : -1;
        panels[index].hidden = index !== selected;
      });
    },
    { signal }
  );

  tabs?.addEventListener(
    "keydown",
    event => {
      const current = steps.indexOf(event.target as HTMLButtonElement);
      if (current === -1) return;
      const target = {
        ArrowLeft: (current + steps.length - 1) % steps.length,
        ArrowRight: (current + 1) % steps.length,
        Home: 0,
        End: steps.length - 1,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      steps.forEach((step, index) => {
        step.tabIndex = index === target ? 0 : -1;
      });
      steps[target].focus();
    },
    { signal }
  );
  tabs?.addEventListener(
    "focusout",
    event => {
      if (
        event.relatedTarget instanceof Node &&
        tabs.contains(event.relatedTarget)
      )
        return;
      steps.forEach(step => {
        step.tabIndex = step.getAttribute("aria-selected") === "true" ? 0 : -1;
      });
    },
    { signal }
  );

  const video = dossier.querySelector<HTMLVideoElement>("[data-video-poster]");
  if (video) {
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        video.poster = video.dataset.videoPoster ?? "";
        observer.disconnect();
      },
      { rootMargin: "200px" }
    );
    observer.observe(video);
    signal.addEventListener("abort", () => observer.disconnect(), {
      once: true,
    });
  }

  const dialog = dossier.querySelector<HTMLDialogElement>("#image-modal");
  const image = dialog?.querySelector<HTMLImageElement>("#modal-image");
  const caption = dialog?.querySelector<HTMLElement>("#modal-caption");
  const counter = dialog?.querySelector<HTMLElement>("[data-preview-count]");
  const plates = [
    ...dossier.querySelectorAll<HTMLAnchorElement>("[data-dossier-image]"),
  ];
  if (!dialog || !image || !caption || !counter || !plates.length) return;

  let current = 0;
  const show = (index: number) => {
    current = (index + plates.length) % plates.length;
    const plate = plates[current];
    image.src = plate.href;
    image.alt = plate.querySelector("img")?.alt ?? "";
    caption.textContent = plate.dataset.caption ?? image.alt;
    counter.textContent = `${current + 1} / ${plates.length}`;
  };

  bindReadingDialog(dialog, signal);
  dossier.addEventListener(
    "click",
    event => {
      const plate =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("[data-dossier-image]")
          : null;
      if (
        !plate ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      plate.focus({ preventScroll: true });
      show(plates.indexOf(plate));
      dialog.showModal();
    },
    { signal }
  );
  dialog.addEventListener(
    "click",
    event => {
      const button =
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>("[data-preview-step]")
          : null;
      if (button) show(current + Number(button.dataset.previewStep));
    },
    { signal }
  );
  dialog.addEventListener(
    "keydown",
    event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    },
    { signal }
  );
}

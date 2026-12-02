import type { PixelJourneyController, Zone } from "@/lib/pixel-journey";
import type { WorldRequest } from "@/utils/world-links";
import type { mountPixelGallery } from "./pixel-gallery";

type Panel = "bag" | "gallery" | "profile";

const panelNames = ["bag", "gallery", "profile"] as const;

export function prepareTravelPanels(
  root: HTMLElement,
  signal: AbortSignal,
  getCharacter: () =>
    | ReturnType<PixelJourneyController["characterPreview"]>
    | undefined
) {
  const pocket = matchMedia("(max-width: 767px)");
  const bag = root.querySelector<HTMLDialogElement>("#world-bag")!;
  const bar = bag.querySelector<HTMLElement>(".px-bag-tabs")!;
  const tabs = [...bar.querySelectorAll<HTMLButtonElement>("[data-bag-tab]")];
  const panels = tabs.map(
    tab =>
      bag.querySelector<HTMLElement>("#" + tab.getAttribute("aria-controls"))!
  );
  const gallery = root.querySelector<HTMLElement>(
    '[data-travel-panel="gallery"]'
  )!;
  const profile = root.querySelector<HTMLElement>(
    '[data-travel-panel="profile"]'
  )!;
  const galleryWindow =
    root.querySelector<HTMLDialogElement>("#world-gallery")!;
  const profileWindow =
    root.querySelector<HTMLDialogElement>("#world-profile")!;
  const body = (dialog: HTMLDialogElement) =>
    dialog.querySelector(".px-window-body")!;
  let selected: Panel = "bag";
  let zone: Zone | undefined;
  let bagModule: Promise<void> | undefined;
  let galleryModule: Promise<void> | undefined;
  let profileModule: Promise<void> | undefined;
  let backpack: ((request: WorldRequest) => void) | undefined;
  let galleryView: ReturnType<typeof mountPixelGallery> | undefined;
  let bagRequest: WorldRequest | undefined;
  let galleryRequest: WorldRequest | undefined;
  const galleryRetry = gallery.querySelector<HTMLButtonElement>(
    "[data-gallery-retry]"
  )!;
  galleryRetry.addEventListener("click", () => load("gallery"), { signal });
  let activateProfile: ((active: boolean) => void) | undefined;

  function reflect() {
    activateProfile?.(
      profileWindow.open || (bag.open && selected === "profile")
    );
  }

  function load(panel: Panel) {
    if (panel === "bag") {
      bagModule ??= import("./pixel-backpack")
        .then(({ mountBackpack }) => {
          if (signal.aborted) return;
          backpack = mountBackpack(bag, signal);
          if (bagRequest) backpack(bagRequest);
          bagRequest = undefined;
        })
        .catch(() => {
          bagModule = undefined;
          bag
            .querySelector("[data-bag-host]")
            ?.setAttribute("aria-busy", "false");
          const loading = bag.querySelector("[data-bag-loading]");
          if (loading) loading.textContent = "背包加载失败。请关闭后重试。";
        });
    }
    if (panel === "gallery") {
      galleryModule ??= import("./pixel-gallery")
        .then(({ mountPixelGallery }) => {
          if (signal.aborted) return;
          galleryView = mountPixelGallery(gallery, root, signal, zone);
          if (galleryRequest) galleryView.selectAlbum(galleryRequest.album);
          galleryRequest = undefined;
        })
        .catch(() => {
          galleryModule = undefined;
          gallery.setAttribute("aria-busy", "false");
          gallery.querySelector("[data-gallery-message]")!.textContent =
            "相册暂时无法打开。";
          galleryRetry.hidden = false;
        });
    }
    if (panel === "profile") {
      profileModule ??= import("./pixel-profile")
        .then(({ mountPixelProfile }) => {
          if (signal.aborted) return;
          activateProfile = mountPixelProfile(profile, signal, getCharacter);
          reflect();
        })
        .catch(() => {
          profileModule = undefined;
        });
    }
  }

  function select(panel: Panel) {
    selected = panel;
    bag.setAttribute(
      "aria-labelledby",
      pocket.matches ? "bag-tab-" + panel : "world-bag-title"
    );
    tabs.forEach((tab, index) => {
      const active = tab.dataset.bagTab === panel;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
    if (
      pocket.matches &&
      panel === "gallery" &&
      gallery.parentElement !== panels[1]
    )
      panels[1].append(gallery);
    if (
      pocket.matches &&
      panel === "profile" &&
      profile.parentElement !== panels[2]
    )
      panels[2].append(profile);
    load(panel);
    reflect();
  }

  bar.addEventListener(
    "click",
    event => {
      const target = (event.target as Element).closest<HTMLButtonElement>(
        "[data-bag-tab]"
      );
      if (target) select(panelNames[tabs.indexOf(target)]);
    },
    { signal }
  );
  bar.addEventListener(
    "keydown",
    event => {
      const from = tabs.indexOf(event.target as HTMLButtonElement);
      if (from < 0) return;
      const shortcuts: Record<string, number | undefined> = {
        ArrowLeft: (from + tabs.length - 1) % tabs.length,
        ArrowRight: (from + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const index = shortcuts[event.key];
      if (index === undefined) return;
      event.preventDefault();
      select(panelNames[index]);
      tabs[index].focus();
    },
    { signal }
  );

  pocket.addEventListener(
    "change",
    () => {
      const previous = galleryWindow.open
        ? "gallery"
        : profileWindow.open
          ? "profile"
          : bag.open
            ? selected
            : undefined;
      const oldDialog = galleryWindow.open
        ? galleryWindow
        : profileWindow.open
          ? profileWindow
          : bag;
      const lightbox = root.querySelector<HTMLDialogElement>(
        "[data-pixel-exhibition]"
      );
      if (lightbox?.open) lightbox.close();
      if (oldDialog.open) oldDialog.close();
      body(galleryWindow).append(gallery);
      body(profileWindow).append(profile);
      if (previous) {
        const next = open("world-" + previous);
        const opener = root.querySelector<HTMLElement>(
          `[data-world-open="world-${previous}"]`
        );
        opener?.focus({ preventScroll: true });
        next?.showModal();
      }
      reflect();
    },
    { signal }
  );

  function open(id: string) {
    const panel = panelNames.find(name => id === "world-" + name);
    if (!panel) return;
    if (pocket.matches || panel === "bag") {
      select(panel);
      return bag;
    }
    load(panel);
    return panel === "gallery" ? galleryWindow : profileWindow;
  }

  return {
    open,
    reflect,
    configure(request: WorldRequest) {
      if (request.panel === "bag") {
        if (backpack) backpack(request);
        else bagRequest = request;
      }
      if (request.panel === "gallery") {
        if (galleryView) galleryView.selectAlbum(request.album);
        else galleryRequest = request;
      }
    },
    setZone(next: Zone) {
      zone = next;
      galleryView?.setZone(next);
    },
  };
}

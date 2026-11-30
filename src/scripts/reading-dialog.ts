export function bindReadingDialog(
  dialog: HTMLDialogElement,
  signal: AbortSignal
) {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    let startedOutside = false;
    const outside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.target === dialog &&
        (event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom)
      );
    };
    dialog.addEventListener(
      "pointerdown",
      event => {
        startedOutside = outside(event);
      },
      { signal }
    );
    dialog.addEventListener(
      "pointerup",
      event => {
        if (startedOutside && outside(event)) dialog.close();
        startedOutside = false;
      },
      { signal }
    );
  }
  signal.addEventListener("abort", () => dialog.close(), { once: true });
}

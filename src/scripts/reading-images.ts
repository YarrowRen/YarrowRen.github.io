export function initReadingImages(article: HTMLElement) {
  const images = [...article.querySelectorAll("img")].filter(
    image => !image.closest("a, button")
  );

  for (const image of images) {
    const media = image.closest("picture") ?? image;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reading-image-trigger";
    button.dataset.exhibitionOpen = "";
    button.dataset.exhibitionFrame = "";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute(
      "aria-label",
      image.alt ? `放大图片 · ${image.alt}` : "放大图片"
    );
    media.before(button);
    button.append(media);
  }
}

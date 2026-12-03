import type { Element, ElementContent, Root, Text } from "hast";
import { icons } from "../../components/icons/registry";

const text = (value: string): Text => ({ type: "text", value });
const el = (
  tagName: string,
  properties: Element["properties"],
  ...children: ElementContent[]
): Element => ({ type: "element", tagName, properties, children });

function wrapCode(pre: Element, code: Element) {
  const classes = code.properties.className;
  const hint = Array.isArray(classes)
    ? classes.find(value => typeof value === "string" && value.startsWith("language-"))
    : undefined;
  const language = String(pre.properties.dataLanguage ?? String(hint ?? "language-text").slice(9));
  const label = ["plaintext", "text", "txt"].includes(language) ? "纯文本" : language;
  pre.properties.tabIndex = 0;
  return el("div", { className: ["reading-code-frame"] },
    el("div", { className: ["reading-code-bar"] },
      el("span", { className: ["numeric"] }, text(label)),
      el("button", { type: "button", className: ["reading-code-copy"], ariaLabel: "复制代码" },
        el("svg", {
          viewBox: "0 0 24 24", ariaHidden: "true", fill: "none",
          stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round",
        }, el("path", { d: icons["copy-code"] })),
        el("span", {}, text("复制")),
      ),
      el("span", { className: ["sr-only"], role: "status" }),
    ),
    pre,
  );
}

function articleWeight(node: Root["children"][number]): number {
  if (node.type === "text") return node.value.trim().length;
  if (node.type !== "element") return 0;
  if (node.tagName === "pre" || node.tagName === "table") return 300;
  if (node.tagName === "img" || node.tagName === "picture") return 400;
  return 24 + node.children.reduce((size, child) => size + articleWeight(child), 0);
}

function deferArticleSections(tree: Root) {
  if (tree.children.filter(node => node.type === "element" && node.tagName === "h2").length < 7) return;
  let previousWeight = 0;
  let pending: ElementContent[] | undefined;
  const children: Root["children"] = [];
  for (const node of tree.children) {
    if (node.type === "element" && node.tagName === "h2") {
      pending = undefined;
      children.push(node);
      if (previousWeight > 3800) {
        const section = el("div", { className: ["reading-late-section"] });
        children.push(section);
        pending = section.children;
      }
    } else if (pending && (node.type === "element" || node.type === "text" || node.type === "comment")) {
      pending.push(node);
    } else {
      children.push(node);
    }
    previousWeight += articleWeight(node);
  }
  for (const node of children) {
    if (node.type !== "element" || !Array.isArray(node.properties.className) ||
        !node.properties.className.includes("reading-late-section")) continue;
    const size = node.children.reduce((weight, child) => weight + articleWeight(child), 0);
    node.properties.style = `--reader-placeholder:${Math.max(120, Math.round(size * 0.55))}px`;
  }
  tree.children = children;
}

export default function readingFrames() {
  return (tree: Root) => {
    function visit(parent: Root | Element, interactive = false) {
      parent.children.forEach((node, index) => {
        if (node.type !== "element") return;
        const { tagName, properties } = node;
        if (tagName === "pre") {
          const code = node.children.find(
            (child): child is Element => child.type === "element" && child.tagName === "code"
          );
          if (code && !interactive) parent.children[index] = wrapCode(node, code);
          return;
        }
        if (tagName === "table") {
          parent.children[index] = el("div", {
            className: ["reading-table-scroll"], tabIndex: 0, role: "region", ariaLabel: "表格",
          }, node);
        }
        if (Array.isArray(properties.className) && properties.className.includes("katex-display"))
          properties.tabIndex = 0;
        const image = tagName === "img" ? node : tagName === "picture"
          ? node.children.find((child): child is Element =>
              child.type === "element" && child.tagName === "img")
          : undefined;
        if (image && String(image.properties.id ?? "").startsWith("mermaid-")) {
          image.properties.loading = "lazy";
          image.properties.decoding = "async";
        }
        if (image && !interactive) {
          const alt = image.properties.alt;
          parent.children[index] = el("button", {
            type: "button", className: ["reading-image-trigger"],
            dataExhibitionOpen: "", dataExhibitionFrame: "", ariaHasPopup: "dialog",
            ariaLabel: alt ? "放大图片 · " + alt : "放大图片",
          }, node);
          return;
        }
        visit(node, interactive || tagName === "a" || tagName === "button");
      });
    }
    visit(tree);
    deferArticleSections(tree);
  };
}

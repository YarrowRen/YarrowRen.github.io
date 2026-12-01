import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import { SITE } from "./src/config";

import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeMermaid from "rehype-mermaid";
import { rm } from "node:fs/promises";


import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import vitesseLight from "@shikijs/themes/vitesse-light";
import vitesseDark from "@shikijs/themes/vitesse-dark";

function readableCodeTheme(
  theme: typeof vitesseLight,
  background: readonly number[]
) {
  function luminance(rgb: readonly number[]) {
    const [red, green, blue] = rgb.map(value => {
      const channel = value / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }
  const surface = luminance(background);
  const target = surface > 0.5 ? 0 : 255;

  return {
    ...theme,
    tokenColors: theme.tokenColors?.map(rule => {
      const ink = rule.settings.foreground;
      if (!ink || !/^#[\da-f]{6}([\da-f]{2})?$/i.test(ink)) return rule;
      const channels = ink
        .slice(1)
        .match(/../g)!
        .map(value => parseInt(value, 16));
      const alpha = (channels[3] ?? 255) / 255;
      let rgb = channels.slice(0, 3).map((value, index) =>
        Math.round(alpha * value + (1 - alpha) * background[index])
      );
      const contrast = () => {
        const tone = luminance(rgb);
        return (Math.max(tone, surface) + 0.05) / (Math.min(tone, surface) + 0.05);
      };
      if (contrast() >= 4.6) return rule;
      while (contrast() < 4.6) {
        rgb = rgb.map(value =>
          target === 255 ? Math.min(value + 5, target) : Math.max(value - 5, target)
        );
      }
      return {
        ...rule,
        settings: {
          ...rule.settings,
          foreground:
            "#" + rgb.map(value => value.toString(16).padStart(2, "0")).join(""),
        },
      };
    }),
  };
}
// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  integrations: [sitemap({
    filter: page => {
      // Extract pathname from full URL (filter receives full URLs)
      const url = new URL(page);
      const path = url.pathname;

      // Always exclude taxonomy pages
      if (path.startsWith("/tags/")) return false;
      // Always exclude search page
      if (path.startsWith("/search")) return false;
      // Always exclude gallery pages
      if (path.startsWith("/gallery")) return false;
      // Always exclude 404 page
      if (path.includes("/404")) return false;
      // Always exclude character page (not a content page)
      if (path === "/character/" || path === "/character") return false;

      // Exclude posts listing and paginated pages (/posts/, /posts/2/, /posts/3/, ...)
      if (path.startsWith("/posts/")) {
        const slug = path.slice("/posts/".length).replace(/\/$/, "");
        // Only include individual articles: /posts/some-title/
        // Exclude: "" (root listing), "2", "3", etc. (pagination)
        if (slug === "" || /^\d+$/.test(slug)) return false;
      }

      // Include archives conditionally
      if (path.endsWith("/archives")) return SITE.showArchives;

      return true;
    },
  }), react(), mdx(), {
    name: "command-intent",
    hooks: {
      "astro:config:setup": ({ addClientDirective }) =>
        addClientDirective({
          name: "command",
          entrypoint: "./src/scripts/command-intent.ts",
        }),
    },
  }, {
    name: "prune-live2d-development-assets",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const model = new URL("avatar-widget/live2d/model-gaze-static-v3/", dir);
        await Promise.all(
          ["模型预览.png", "待应用的VTS设置.json", "验证记录.json"].map(name =>
            rm(new URL(name, model), { force: true })
          )
        );
      },
    },
  }],
  markdown: {
    remarkPlugins: [remarkMath, remarkToc, [remarkCollapse, { test: "Table of contents" }]],
    rehypePlugins: [
      [
        rehypeKatex,
        {
          strict: (errorCode: string) =>
            errorCode === "unicodeTextInMathMode" || errorCode === "unknownSymbol"
              ? "ignore"
              : "warn",
        },
      ],
      [
        rehypeMermaid,
        {
          strategy: "img-svg",
          dark: true,
          mermaidConfig: {
            flowchart: {
              htmlLabels: false,
            },
          },
        },
      ],
    ],
    syntaxHighlight: {
      type: "shiki",
      excludeLangs: ["mermaid", "math"],
    },
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: {
        light: readableCodeTheme(vitesseLight, [253, 252, 250]),
        dark: readableCodeTheme(vitesseDark, [32, 37, 45]),
      },
      langAlias: {
        Bash: "bash",
        Java: "java",
        R: "r",
        jsp: "html",
        conf: "ini",
        test: "plaintext",
        factories: "plaintext",
      },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  image: {
    // Used for all Markdown images; not configurable per-image
    // Used for all `<Image />` and `<Picture />` components unless overridden with a prop
    experimentalLayout: "responsive",
  },
  experimental: {
    // svg: true,
    responsiveImages: true,
    // preserveScriptOrder: true,
  },
});

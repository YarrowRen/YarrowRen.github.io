import eslintPluginAstro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  { rules: { "no-console": "error" } },
  {
    ignores: [
      "dist/**",
      ".astro/**",
      ".cache/**",
      "artifacts/**",
      "public/pagefind/**",
      "public/avatar-widget/widget.js",
      "public/avatar-widget/chunks/**",
      "public/avatar-widget/live2d/live2dcubismcore.min.js",
      "public/lightbox2/lightbox.min.js",
      "public/slides/powerpoint-report/mermaid.min.js",
    ],
  },
];

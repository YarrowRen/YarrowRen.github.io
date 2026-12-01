import { SITE } from "@/config";
import { YARROW_MARK } from "@/components/icons/registry";

export default function siteOgImage() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#f8f7f3"/>
    <path d="M72 132h1056M72 518h1056" stroke="#e0ddd5"/>
    <g transform="translate(65 58) scale(1.38)" stroke="#2147b0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="${YARROW_MARK}"/>
      <circle cx="12" cy="20" r="1.25" fill="#c78b1e" stroke="none"/>
    </g>
    <text x="112" y="82" font-family="DejaVu Sans Mono, monospace" font-size="20" fill="#2147b0">${SITE.brand}</text>
    <text x="72" y="331" font-family="Plus Jakarta Sans, Noto Sans CJK SC, WenQuanYi Zen Hei, sans-serif" font-weight="700" font-size="72" fill="#181c22">Boyu (Yarrow) Ren</text>
    <text x="76" y="406" font-family="Noto Sans CJK SC, WenQuanYi Zen Hei, sans-serif" font-size="28" fill="#525864">大语言模型 · 模型训练 · 多智能体系统</text>
    <path d="M72 557h24" stroke="#c78b1e" stroke-width="3"/>
    <text x="113" y="565" font-family="Noto Sans CJK SC, WenQuanYi Zen Hei, sans-serif" font-size="21" fill="#525864">个人博客</text>
    <text x="1128" y="565" text-anchor="end" font-family="DejaVu Sans Mono, monospace" font-size="21" fill="#525864">${new URL(SITE.website).hostname}</text>
  </svg>`;
}

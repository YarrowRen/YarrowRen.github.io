import { worldHref } from "@/utils/world-links";

export interface Destination {
  title: string;
  href: string;
  section: "主世界" | "面板" | "相册" | "标签";
  keywords?: string;
}

export const worldDestinations: Destination[] = [
  {
    title: "像素旅途",
    href: "/",
    section: "主世界",
    keywords: "home 首页 主世界",
  },
  {
    title: "知识背包",
    href: worldHref({ panel: "bag" }),
    section: "面板",
    keywords: "articles blog 文章 写作 标签",
  },
  {
    title: "旅拍相册",
    href: worldHref({ panel: "gallery" }),
    section: "面板",
    keywords: "photos photography 摄影 相册 画廊",
  },
  {
    title: "旅人档案",
    href: worldHref({ panel: "profile" }),
    section: "面板",
    keywords: "bio contact 关于 履历",
  },
  {
    title: "世界地图",
    href: worldHref({ panel: "map" }),
    section: "面板",
    keywords: "map 地点 传送 天气",
  },
  {
    title: "御朱印帐图鉴",
    href: worldHref({ panel: "book" }),
    section: "面板",
    keywords: "book collection 收藏 偶遇",
  },
  {
    title: "归档时光",
    href: worldHref({ panel: "bag", timeline: true }),
    section: "面板",
    keywords: "timeline archives 归档 时间线",
  },
];

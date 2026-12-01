export const sections = [
  {
    title: "文章",
    href: "/posts/",
    keywords: "articles blog tags 文章 写作",
  },
  {
    title: "画廊",
    href: "/gallery/",
    keywords: "photos photography 摄影 相册",
  },
  { title: "归档", href: "/archives/", keywords: "timeline archives 归档" },
  { title: "关于", href: "/about/", keywords: "bio contact 关于" },
] as const;

export interface Destination {
  title: string;
  href: string;
  section: "页面" | "相册" | "标签";
  keywords?: string;
}

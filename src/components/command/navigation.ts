export const sections = [
  {
    title: "Writings",
    href: "/posts/",
    keywords: "articles blog tags 文章 写作",
  },
  {
    title: "Gallery",
    href: "/gallery/",
    keywords: "photos photography 摄影 相册",
  },
  { title: "Persona", href: "/character/", keywords: "character yarrow 角色" },
  { title: "Archive", href: "/archives/", keywords: "timeline archives 归档" },
  { title: "About", href: "/about/", keywords: "bio contact 关于" },
] as const;

export interface Destination {
  title: string;
  href: string;
  section: "Pages" | "Albums" | "Tags";
  keywords?: string;
}

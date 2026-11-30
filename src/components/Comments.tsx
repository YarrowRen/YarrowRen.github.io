import Giscus from "@giscus/react";
import { useEffect, useState } from "react";

interface CommentsProps {
  slug: string;
}

export default function Comments({ slug }: CommentsProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const syncTheme = () => {
      setTheme(
        document.documentElement.dataset.theme === "dark" ? "dark" : "light"
      );
    };
    syncTheme();
    document.addEventListener("yarrow:theme-change", syncTheme, { signal });
    document.addEventListener("astro:before-swap", () => controller.abort(), {
      signal,
      once: true,
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="mt-12">
      <Giscus
        repo="YarrowRen/YarrowRen.github.io"
        repoId="R_kgDOOjS8fA"
        category="Announcements"
        categoryId="DIC_kwDOOjS8fM4CzUwN"
        mapping="pathname"
        term={`/posts/${slug}`}
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="bottom"
        theme={theme === "dark" ? "dark" : "light"}
        lang="zh-CN"
        loading="lazy"
      />
    </div>
  );
}

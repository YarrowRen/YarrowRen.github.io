export const SITE = {
  website: "https://yarrow.ren/",
  author: "Boyu(Yarrow) Ren",
  profile: "https://yarrow.ren/about/",
  desc: "Boyu Ren - NLP Algorithm Engineer @ Zuoyebang - Focusing on Natural Language Processing, Retrieval-Augmented Generation (RAG), LLMs, and multi-agent systems.",
  title: "Boyu Ren's Blog",
  brand: "YARROW // ARCHIVAL LAB",
  occupation: { role: "NLP Algorithm Engineer", organization: "Zuoyebang" },
  socials: {
    github: "https://github.com/YarrowRen",
    linkedin: "https://www.linkedin.com/in/boyu-ren/",
    email: "mailto:yarrowren@gmail.com",
    bilibili: "https://space.bilibili.com/353923033",
  },
  ogImage: "logo.svg",
  lightAndDarkMode: true,
  postPerIndex: 10,
  postPerPage: 10,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true, // show back button in post detail
  editPost: {
    enabled: true,
    text: "Suggest Changes",
    url: "https://github.com/YarrowRen/YarrowRen.github.io/edit/main/",
  },
  dynamicOgImage: true,
  lang: "en", // html lang code. Set this empty and default will be "en"
  timezone: "Asia/Bangkok", // Default global timezone (IANA format) https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
} as const;

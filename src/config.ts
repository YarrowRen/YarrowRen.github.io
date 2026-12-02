export const SITE = {
  website: "https://yarrow.ren/",
  author: "Boyu(Yarrow) Ren",
  profile: "https://yarrow.ren/?panel=profile",
  desc: "Yarrow 的个人博客，记录大语言模型、模型训练与多智能体系统。",
  title: "Yarrow 的博客",
  brand: "YARROW.REN",
  occupation: { role: "NLP Algorithm Engineer", organization: "Zuoyebang" },
  xHandle: "YarrowRen",
  emailLabel: "YarrowRen@gmail.com",
  socials: {
    github: "https://github.com/YarrowRen",
    linkedin: "https://www.linkedin.com/in/boyu-ren/",
    email: "mailto:yarrowren@gmail.com",
    bilibili: "https://space.bilibili.com/353923033",
  },
  ogImage: "og.png",
  lightAndDarkMode: true,
  postPerIndex: 10,
  postPerPage: 10,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true, // show back button in post detail
  editPost: {
    enabled: true,
    text: "建议修改",
    url: "https://github.com/YarrowRen/YarrowRen.github.io/edit/main/",
  },
  dynamicOgImage: true,
  lang: "zh-CN",
  timezone: "Asia/Bangkok", // Default global timezone (IANA format) https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
} as const;

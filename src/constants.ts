import { SITE } from "@/config";

export const SOCIALS = [
  {
    name: "GitHub",
    href: SITE.socials.github,
    linkTitle: ` ${SITE.title} on Github`,
    icon: "social-github",
  },
  {
    name: "LinkedIn",
    href: SITE.socials.linkedin,
    linkTitle: `${SITE.title} on LinkedIn`,
    icon: "social-linkedin",
  },
  {
    name: "邮件",
    href: SITE.socials.email,
    linkTitle: `Send an email to ${SITE.title}`,
    icon: "social-mail",
  },
] as const;

export const SHARE_LINKS = [
  {
    name: "WhatsApp",
    href: "https://wa.me/?text=",
    linkTitle: `通过 WhatsApp 分享`,
    icon: "social-whatsapp",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/sharer.php?u=",
    linkTitle: `分享到 Facebook`,
    icon: "social-facebook",
  },
  {
    name: "X",
    href: "https://x.com/intent/post?url=",
    linkTitle: `分享到 X`,
    icon: "social-x",
  },
  {
    name: "Telegram",
    href: "https://t.me/share/url?url=",
    linkTitle: `通过 Telegram 分享`,
    icon: "social-telegram",
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com/pin/create/button/?url=",
    linkTitle: `分享到 Pinterest`,
    icon: "social-pinterest",
  },
  {
    name: "邮件",
    href: "mailto:?subject=%E5%88%86%E4%BA%AB%E6%96%87%E7%AB%A0&body=",
    linkTitle: `通过邮件分享`,
    icon: "social-mail",
  },
] as const;

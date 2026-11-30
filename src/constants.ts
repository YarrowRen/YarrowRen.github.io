import { SITE } from "@/config";

export const SOCIALS = [
  {
    name: "Github",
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
    name: "Mail",
    href: SITE.socials.email,
    linkTitle: `Send an email to ${SITE.title}`,
    icon: "social-mail",
  },
] as const;

export const SHARE_LINKS = [
  {
    name: "WhatsApp",
    href: "https://wa.me/?text=",
    linkTitle: `Share this post via WhatsApp`,
    icon: "social-whatsapp",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/sharer.php?u=",
    linkTitle: `Share this post on Facebook`,
    icon: "social-facebook",
  },
  {
    name: "X",
    href: "https://x.com/intent/post?url=",
    linkTitle: `Share this post on X`,
    icon: "social-x",
  },
  {
    name: "Telegram",
    href: "https://t.me/share/url?url=",
    linkTitle: `Share this post via Telegram`,
    icon: "social-telegram",
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com/pin/create/button/?url=",
    linkTitle: `Share this post on Pinterest`,
    icon: "social-pinterest",
  },
  {
    name: "Mail",
    href: "mailto:?subject=See%20this%20post&body=",
    linkTitle: `Share this post via email`,
    icon: "social-mail",
  },
] as const;

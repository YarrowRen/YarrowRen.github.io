export type BackpackCategory = "llm" | "training" | "mas";

export interface BackpackPost {
  title: string;
  slug: string;
  url: string;
  date: string;
  minutes: number;
  tags: string[];
  categories: BackpackCategory[];
  featured: boolean;
  summary: string;
  outline: { text: string; slug: string }[];
}

export const backpackCategories = {
  llm: { label: "AI / LLM", short: "LLM" },
  training: { label: "系统训练", short: "训练" },
  mas: { label: "多智能体", short: "MAS" },
} satisfies Record<BackpackCategory, { label: string; short: string }>;

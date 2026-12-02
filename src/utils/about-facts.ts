export interface AboutFacts {
  title: string;
  description?: string;
  chronology: {
    from: string;
    to?: string;
    title: string;
    badge: "zuoyebang" | "lightspeed" | "hougarden" | "uoa" | "swu";
    detail: string;
  }[];
  focus: { label: string; detail: string; equipment?: string }[];
}

export function monthLabel(month: string) {
  const [year, value] = month.split("-");
  return `${year} 年 ${Number(value)} 月`;
}

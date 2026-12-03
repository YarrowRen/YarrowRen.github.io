const fortunes = [
  {
    weight: 20,
    grade: "大吉",
    verse: ["星河垂夜色，", "樱雪落春风。"],
    today: "宜带着相机去散步",
  },
  {
    weight: 30,
    grade: "中吉",
    verse: ["桥影随潮远，", "灯明照归人。"],
    today: "宜把好消息告诉朋友",
  },
  {
    weight: 25,
    grade: "吉",
    verse: ["沿河一席风，", "慢行自有逢。"],
    today: "宜泡一杯抹茶读篇旧文",
  },
  {
    weight: 18,
    grade: "小吉",
    verse: ["檐雨停方听，", "疏枝也有声。"],
    today: "宜重构一段老代码",
  },
  {
    weight: 7,
    grade: "末吉",
    verse: ["暮云遮半月，", "灯下亦成诗。"],
    today: "宜暂把难题放一夜",
  },
];

const articles = [
  {
    href: "/posts/claude-code-memory/",
    label: "Claude Code Memory 系统深度解析",
  },
  { href: "/posts/jp-manga-guide/", label: "日本同人志线下购物指南" },
  {
    href: "/posts/from-chatbot-to-plannable-llm-agents/",
    label: "从 Chatbot 到可规划 Agent",
  },
  { href: "/posts/jlpt-n5/", label: "JLPT N5 知识点总结" },
];

export function drawFortune(random: () => number) {
  let chance = random() * 100;
  const fortune =
    fortunes.find(({ weight }) => (chance -= weight) < 0) ?? fortunes.at(-1)!;
  return {
    ...fortune,
    article: articles[Math.floor(random() * articles.length)],
  };
}
